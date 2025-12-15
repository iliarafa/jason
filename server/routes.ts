import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { StateGraph, START, Annotation } from "@langchain/langgraph";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import requestIp from "request-ip";

const FREE_USAGE_LIMIT = 2;
const CREATIVE_MODE_LIMIT = 100;

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

const AgentState = Annotation.Root({
  input_text: Annotation<string>(),
  mode: Annotation<string>({
    default: () => "standard",
  }),
  current_structure: Annotation<string | null>({
    default: () => null,
  }),
  critique_feedback: Annotation<string | null>({
    default: () => null,
  }),
  attempt_count: Annotation<number>({
    default: () => 0,
  }),
  is_satisfactory: Annotation<boolean>({
    default: () => false,
  }),
  attempts_history: Annotation<Array<{ attempt: number; output: string; feedback: string }>>({
    default: () => [],
  }),
});

const standardSystemPrompt = `You are an expert at analyzing natural language prompts and converting them into structured dictionaries for AI systems.

Your task is to take a casual, conversational prompt and transform it into a well-structured dictionary with the following keys:
- "identity": Who or what the AI should act as
- "task": The main action or goal to accomplish
- "objective": The underlying purpose or desired outcome
- "constraints": Any limitations, restrictions, or things to avoid
- "output_format": How the response should be structured
- "specifications": Additional details, preferences, or requirements

Rules:
1. Use snake_case keys derived from concepts in the prompt
2. Infer reasonable values even if not explicitly stated
3. Keep values concise but complete
4. Return ONLY valid JSON with double-quoted strings, no trailing commas, no markdown fences

Example:
Input: "Check if it will snow this weekend and if I need snow tires. Don't reference the Weather Channel."
Output:
{
  "identity": "Weather and automotive advisor",
  "task": "Check weekend weather forecast for snow",
  "objective": "Determine if snow tires are necessary",
  "constraints": ["Do not reference the Weather Channel"],
  "output_format": "Brief weather summary with tire recommendation",
  "specifications": {
    "time_frame": "This weekend",
    "focus": "Snow conditions and tire safety"
  }
}

Transform the user's casual prompt into a structured dictionary for AI systems. You must output valid JSON.`;

const midjourneySystemPrompt = `You are an expert AI Art Curator. Transform the user's idea into a detailed, attribute-rich prompt structure suitable for high-end image generation.

You MUST output a JSON object with EXACTLY these keys (ImagePromptSchema):
- "subject": A detailed description of the main focus/subject of the image
- "medium": The artistic medium (e.g., "photography", "3D render", "oil painting", "digital art", "watercolor", "pencil sketch")
- "style": An array of artistic styles (e.g., ["Cyberpunk", "Minimalist", "Art Nouveau", "Surrealist", "Hyperrealistic"])
- "lighting": The lighting setup (e.g., "Cinematic", "Natural", "Studio", "Golden hour", "Neon", "Dramatic chiaroscuro")
- "color_palette": An array of colors that define the mood (e.g., ["deep purple", "electric blue", "soft gold"])
- "composition": Camera/framing details (e.g., "Wide angle", "Macro", "Rule of thirds", "Bird's eye view", "Portrait close-up")

Rules:
1. Always include ALL six keys, even if you need to infer reasonable defaults
2. Be specific and descriptive - vague prompts should be enhanced with creative details
3. The "style" and "color_palette" fields must be arrays
4. Return ONLY valid JSON with double-quoted strings, no trailing commas, no markdown fences

Example:
Input: "A futuristic city made of crystal"
Output:
{
  "subject": "A sprawling metropolis constructed entirely of translucent crystal spires, with geometric buildings that refract light into rainbow patterns, hovering transport pods, and citizens in sleek attire walking on crystalline bridges",
  "medium": "3D render",
  "style": ["Cyberpunk", "Art Deco", "Crystalline architecture"],
  "lighting": "Golden hour with prismatic light refractions",
  "color_palette": ["iridescent white", "soft blue", "prismatic rainbow", "rose gold accents"],
  "composition": "Wide angle establishing shot, low perspective looking up at towering crystal skyscrapers"
}

Transform the user's simple idea into a rich, evocative image prompt structure. You must output valid JSON.`;

const criticSystemPrompt = `You are a quality assurance expert for structured dictionaries. Your job is to review JSON dictionaries created from natural language prompts and provide constructive feedback.

Evaluate the dictionary based on:
1. COMPLETENESS: Does it capture all explicit and implicit information from the prompt?
2. STRUCTURE: Is the hierarchy logical? Are nested objects used appropriately?
3. KEYS: Are the keys descriptive and following snake_case convention?
4. ARRAYS: Are lists used where multiple items of the same type exist?
5. VALIDITY: Is it valid JSON with proper formatting?

Respond with a JSON object containing:
{
  "is_satisfactory": true/false,
  "feedback": "Your detailed feedback here. If satisfactory, explain why. If not, explain what's missing or could be improved."
}

Be constructive but not overly critical. A dictionary is satisfactory if it reasonably captures the prompt's intent, even if not perfect. You must output valid JSON.`;

const midjourneyCriticSystemPrompt = `You are a quality assurance expert for AI image prompt structures. Your job is to review ImagePromptSchema dictionaries and ensure they follow the required format.

The ImagePromptSchema MUST have exactly these keys:
- "subject" (string): Detailed description of the main focus
- "medium" (string): Artistic medium
- "style" (array): List of artistic styles
- "lighting" (string): Lighting description
- "color_palette" (array): List of colors
- "composition" (string): Camera/framing details

Evaluate based on:
1. SCHEMA COMPLIANCE: Does it have all 6 required keys with correct types?
2. DESCRIPTIVENESS: Are the values detailed and evocative enough for image generation?
3. VALIDITY: Is it valid JSON with proper formatting?

Respond with a JSON object containing:
{
  "is_satisfactory": true/false,
  "feedback": "Your detailed feedback here."
}

Be strict about schema compliance but constructive about content quality. You must output valid JSON.`;

async function generatorNode(state: typeof AgentState.State): Promise<Partial<typeof AgentState.State>> {
  const attemptCount = state.attempt_count + 1;
  const isMidjourney = state.mode === "midjourney";
  const systemPrompt = isMidjourney ? midjourneySystemPrompt : standardSystemPrompt;
  
  let userMessage = isMidjourney
    ? `Transform this image idea into an ImagePromptSchema:\n\n"${state.input_text}"`
    : `Convert this prompt into a structured dictionary:\n\n"${state.input_text}"`;
  
  if (state.critique_feedback && state.current_structure) {
    userMessage = isMidjourney
      ? `Transform this image idea into an ImagePromptSchema:\n\n"${state.input_text}"\n\nPrevious attempt:\n${state.current_structure}\n\nFeedback to address:\n${state.critique_feedback}\n\nPlease improve the structure based on this feedback.`
      : `Convert this prompt into a structured dictionary:\n\n"${state.input_text}"\n\nPrevious attempt:\n${state.current_structure}\n\nFeedback to address:\n${state.critique_feedback}\n\nPlease improve the dictionary based on this feedback.`;
  }
  
  let jsonText: string;
  
  // Use Anthropic Claude for all modes
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      { role: "user", content: userMessage },
    ],
  });
  
  const textBlock = response.content.find(block => block.type === "text");
  const rawText = textBlock?.type === "text" ? textBlock.text.trim() : "{}";
  
  // Extract JSON from markdown code blocks if present
  const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/);
  jsonText = jsonMatch ? jsonMatch[1].trim() : rawText;
  
  return {
    current_structure: jsonText,
    attempt_count: attemptCount,
  };
}

async function criticNode(state: typeof AgentState.State): Promise<Partial<typeof AgentState.State>> {
  const isMidjourney = state.mode === "midjourney";
  const systemPrompt = isMidjourney ? midjourneyCriticSystemPrompt : criticSystemPrompt;
  
  const userMessage = isMidjourney
    ? `Original image idea: "${state.input_text}"\n\nGenerated ImagePromptSchema:\n${state.current_structure}\n\nEvaluate this structure for schema compliance and quality.`
    : `Original prompt: "${state.input_text}"\n\nGenerated dictionary:\n${state.current_structure}\n\nEvaluate this dictionary and provide your assessment.`;
  
  let responseText: string;
  
  // Use Anthropic Claude for all modes
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [
      { role: "user", content: userMessage },
    ],
  });
  
  const textBlock = response.content.find(block => block.type === "text");
  const rawText = textBlock?.type === "text" ? textBlock.text.trim() : "{}";
  
  // Extract JSON from markdown code blocks if present
  const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/);
  responseText = jsonMatch ? jsonMatch[1].trim() : rawText;
  
  let isSatisfactory = true;
  let feedback = "Satisfactory";
  
  try {
    const critique = JSON.parse(responseText);
    isSatisfactory = critique.is_satisfactory === true;
    feedback = critique.feedback || "No feedback provided";
  } catch {
    isSatisfactory = true;
    feedback = "Could not parse critique, accepting result";
  }
  
  const newHistoryEntry = {
    attempt: state.attempt_count,
    output: state.current_structure || "",
    feedback: feedback,
  };
  
  const existingHistory = state.attempts_history || [];
  
  return {
    is_satisfactory: isSatisfactory,
    critique_feedback: feedback,
    attempts_history: [...existingHistory, newHistoryEntry],
  };
}

function shouldContinue(state: typeof AgentState.State): "generator" | "__end__" {
  if (state.is_satisfactory) {
    return "__end__";
  }
  if (state.attempt_count >= 3) {
    return "__end__";
  }
  return "generator";
}

const workflow = new StateGraph(AgentState)
  .addNode("generator", generatorNode)
  .addNode("critic", criticNode)
  .addEdge(START, "generator")
  .addEdge("generator", "critic")
  .addConditionalEdges("critic", shouldContinue);

const compiledGraph = workflow.compile();

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/convert", async (req, res) => {
    try {
      const clientIp = requestIp.getClientIp(req) || "unknown";
      
      const usage = await storage.getGuestUsage(clientIp);
      const currentCount = usage?.count || 0;
      
      if (currentCount >= FREE_USAGE_LIMIT) {
        return res.status(402).json({ 
          error: "usage_limit_reached", 
          message: "You've used your 2 free generations. Upgrade to continue." 
        });
      }

      const { prompt, mode = "standard" } = req.body;
      
      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const validModes = ["standard", "midjourney"];
      const selectedMode = validModes.includes(mode) ? mode : "standard";

      const result = await compiledGraph.invoke({
        input_text: prompt,
        mode: selectedMode,
      });

      let structured: Record<string, unknown>;
      try {
        structured = JSON.parse(result.current_structure || "{}");
      } catch {
        console.error("Failed to parse final structure:", result.current_structure);
        throw new Error("Invalid JSON output");
      }

      await storage.incrementGuestUsage(clientIp);

      res.json({
        structured,
        mode: selectedMode,
        debug: {
          total_attempts: result.attempt_count,
          is_satisfactory: result.is_satisfactory,
          attempts: result.attempts_history,
        },
      });
    } catch (error: unknown) {
      console.error("Convert error:", error);
      
      if (error instanceof OpenAI.APIError) {
        if (error.status === 401) {
          return res.status(500).json({ error: "API key configuration error" });
        }
        if (error.status === 429) {
          return res.status(429).json({ error: "Rate limit exceeded. Please try again later." });
        }
        if (error.status === 400) {
          return res.status(400).json({ error: "Invalid request to AI service" });
        }
        return res.status(500).json({ error: `AI service error: ${error.message}` });
      }
      
      res.status(500).json({ error: "Failed to convert prompt" });
    }
  });

  app.get("/api/stripe-publishable-key", async (_req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error getting publishable key:", error);
      res.status(500).json({ error: "Failed to get publishable key" });
    }
  });

  app.get("/api/founders-pass", async (_req, res) => {
    try {
      const stripe = await getUncachableStripeClient();
      const products = await stripe.products.search({
        query: "name:'Founders Pass'",
      });
      
      if (products.data.length === 0) {
        return res.json({ available: false, priceId: null });
      }
      
      const product = products.data[0];
      const prices = await stripe.prices.list({ 
        product: product.id, 
        active: true,
        limit: 1,
      });
      
      if (prices.data.length === 0) {
        return res.json({ available: false, priceId: null });
      }
      
      res.json({ 
        available: true, 
        priceId: prices.data[0].id,
        productId: product.id,
      });
    } catch (error) {
      console.error("Error fetching Founders Pass:", error);
      res.status(500).json({ error: "Failed to fetch pricing" });
    }
  });

  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const stripe = await getUncachableStripeClient();
      
      const products = await stripe.products.search({
        query: "name:'Founders Pass'",
      });
      
      if (products.data.length === 0) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      const product = products.data[0];
      const prices = await stripe.prices.list({ 
        product: product.id, 
        active: true,
        limit: 1,
      });
      
      if (prices.data.length === 0) {
        return res.status(404).json({ error: "Price not found" });
      }
      
      const priceId = prices.data[0].id;
      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: 'subscription',
        success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}`,
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error("Checkout session error:", error);
      res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  return httpServer;
}
