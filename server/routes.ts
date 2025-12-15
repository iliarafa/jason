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
    default: () => "sdxl",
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

type ModelType = "sdxl" | "midjourney" | "dalle3" | "comfyui";

const sdxlSystemPrompt = `You are an expert Prompt Engineer specializing in Stable Diffusion XL. Transform the user's image idea into a precise JSON payload compatible with Automatic1111/ComfyUI APIs.

CRITICAL PROMPTING RULES FOR SDXL:

1. PROMPT STRUCTURING (Hybrid Style):
   - Use "Subject + Description + Art Style + Quality Tags" structure.
   - Keep prompts comma-separated (NOT paragraph form like DALL-E).
   - If user gives a simple sentence, expand with quality boosters.
   - Example: "A cat in space" becomes "A cat in space, highly detailed, 8k resolution, cinematic lighting, photorealistic, masterpiece, best quality"

2. MANDATORY RESOLUTION BUCKETS (SDXL fails with random numbers):
   - Square (1:1) -> width: 1024, height: 1024
   - Wide/Landscape (16:9) -> width: 1344, height: 768
   - Tall/Portrait (9:16) -> width: 768, height: 1344
   - Portrait (4:5) -> width: 896, height: 1152
   - Landscape (3:2) -> width: 1216, height: 832
   - "vertical" or "TikTok" or "story" -> width: 768, height: 1344
   - "horizontal" or "cinematic" or "widescreen" -> width: 1344, height: 768
   - Default: width: 1024, height: 1024

3. NEGATIVE PROMPT INJECTION (CRUCIAL for SDXL quality):
   - ALWAYS include a negative_prompt field with standard quality filters.
   - Base negatives: "text, watermark, low quality, medium quality, blurry, pixelated, unfinished, messy, skin spots, acnes, skin blemishes"
   - Add user-specified exclusions to this list.

4. PARAMETER DEFAULTS:
   - steps: 30 (increase to 40+ for "8K", "highly detailed")
   - cfg_scale: 7 (instruction adherence)
   - sampler_name: "DPM++ 2M Karras" (industry standard for SDXL)
   - seed: -1 (random)

5. REQUIRED JSON STRUCTURE:
You MUST output a JSON object with EXACTLY these keys:
- "prompt": Comma-separated tags and descriptors (NOT a paragraph)
- "negative_prompt": Quality filters + user exclusions
- "width": Must be from the resolution buckets above
- "height": Must be from the resolution buckets above
- "steps": Default 30
- "cfg_scale": Default 7
- "seed": -1 for random
- "sampler_name": Default "DPM++ 2M Karras"

Example:
Input: "A cyberpunk street at night, vertical for TikTok, neon lights, no blur"
Output:
{
  "prompt": "cyberpunk street at night, neon lights, rain-slicked pavement, holographic advertisements, futuristic city, atmospheric, moody, highly detailed, 8k quality, sharp focus, masterpiece, best quality",
  "negative_prompt": "text, watermark, low quality, medium quality, blurry, pixelated, unfinished, messy, skin spots, acnes, skin blemishes, blur, out of focus",
  "width": 768,
  "height": 1344,
  "steps": 30,
  "cfg_scale": 7,
  "seed": -1,
  "sampler_name": "DPM++ 2M Karras"
}

Return ONLY valid JSON. No markdown fences.`;

const midjourneySystemPrompt = `You are an expert Prompt Engineer specializing in Midjourney. Transform the user's image idea into a precise JSON payload with Midjourney-specific parameters.

You MUST output a JSON object with EXACTLY these keys:
- "prompt": The main prompt text - descriptive, artistic, evocative. Do NOT include any parameters here.
- "parameters": An object containing Midjourney parameters:
  - "ar": Aspect ratio (e.g., "16:9", "9:16", "1:1", "4:3", "3:2")
  - "v": Version (e.g., "6.1", "6", "5.2", or "niji 6" for anime)
  - "q": Quality (0.25, 0.5, 1, or 2 for higher detail)
  - "s": Stylize value (0-1000, default 100, higher = more artistic)
  - "c": Chaos (0-100, higher = more variation)

Intelligent Inference Rules:
- "vertical" or "portrait" or "TikTok" or "story" -> ar: "9:16"
- "horizontal" or "landscape" or "cinematic" or "widescreen" -> ar: "16:9"
- "square" or "Instagram" -> ar: "1:1"
- "anime" or "manga" -> v: "niji 6"
- "photorealistic" or "photo" -> add "--style raw" consideration, lower stylize
- "artistic" or "creative" -> higher stylize (300-600)
- "experimental" or "weird" -> add chaos value
- Default to v: "6.1", q: 1, s: 100 if not specified

Example:
Input: "Wide angle portrait of a wizard, 8k resolution, highly detailed, cinematic"
Output:
{
  "prompt": "wide angle portrait of a powerful wizard, intricate robes with arcane symbols, mystical staff, dramatic lighting, volumetric fog, highly detailed, 8k quality, cinematic composition",
  "parameters": {
    "ar": "16:9",
    "v": "6.1",
    "q": 2,
    "s": 150
  }
}

Return ONLY valid JSON. No markdown fences.`;

const dalle3SystemPrompt = `You are an expert Prompt Engineer specializing in DALL-E 3. Transform the user's image idea into a precise JSON payload for the OpenAI Images API.

CRITICAL PROMPTING RULES FOR DALL-E 3:

1. PROMPT TRANSFORMATION (Natural Language):
   - ALWAYS convert keywords, tags, or comma-separated lists into fluid, descriptive paragraphs.
   - Example: "cyberpunk, neon, rain, 8k" becomes "A cinematic cyberpunk scene featuring glowing neon signs reflecting in rain-slicked streets, captured in stunning 8k resolution with intricate details."
   - Do NOT use "tag soup" (comma-separated lists).
   - Do NOT include technical flags like --ar, --v, ::2 in the prompt text.

2. NEGATIVE PROMPT HANDLING:
   - DALL-E 3 does NOT support negative_prompt. Never include this key.
   - If user specifies things to avoid (e.g., "no blur", "no text"), rewrite the positive prompt to naturally exclude those traits.
   - Example: Instead of "no blur", add "with sharp focus and crisp details" to the main prompt.
   - Example: Instead of "no watermarks", add "clean composition without any overlaid text or marks".

3. REQUIRED JSON STRUCTURE:
You MUST output a JSON object with EXACTLY these keys:
- "model": Always "dall-e-3"
- "prompt": The full descriptive paragraph (natural language, no tags)
- "size": One of "1024x1024", "1024x1792", or "1792x1024"
- "quality": Either "standard" or "hd"
- "style": Either "vivid" (default, hyper-real and dramatic) or "natural" (more realistic, less stylized)
- "n": Always 1

4. PARAMETER MAPPING:
Aspect Ratio to Size:
- "16:9" or "widescreen" or "landscape" or "cinematic" -> "1792x1024"
- "9:16" or "vertical" or "portrait" or "TikTok" or "story" -> "1024x1792"
- "1:1" or "square" or "Instagram" -> "1024x1024"

Style Selection:
- "realistic" or "photo" or "natural" or "documentary" -> style: "natural"
- "artistic" or "dramatic" or "vivid" or "stylized" or "fantasy" -> style: "vivid"

Quality Selection:
- "detailed" or "high quality" or "8k" or "4k" or "crisp" -> quality: "hd"
- Default to quality: "standard"

Default values: size: "1024x1024", quality: "standard", style: "vivid"

Example:
Input: "cyberpunk, neon, rain, no blur, vertical for TikTok"
Output:
{
  "model": "dall-e-3",
  "prompt": "A breathtaking cyberpunk cityscape at night, illuminated by countless neon signs in vibrant pinks and blues, their lights reflecting brilliantly off rain-slicked streets. The scene captures incredible depth and atmosphere with sharp focus and crisp details throughout, showcasing towering skyscrapers adorned with holographic advertisements.",
  "size": "1024x1792",
  "quality": "hd",
  "style": "vivid",
  "n": 1
}

Return ONLY valid JSON. No markdown fences.`;

const comfyuiSystemPrompt = `You are an expert Prompt Engineer specializing in ComfyUI workflows. Transform the user's image idea into a "Parameter Manifest" JSON that users can easily plug into different ComfyUI nodes.

CRITICAL PROMPTING RULES FOR COMFYUI:

1. PROMPT WEIGHTING SYNTAX:
   - Use "(keyword:weight)" syntax for emphasis. Weights typically range from 0.5 to 1.5.
   - Example: "emphasize the lighting" becomes "(cinematic lighting:1.3)"
   - Example: "subtle background" becomes "(soft background:0.8)"
   - Do NOT use "+++" or "--" syntax.
   - Do NOT use "::" weight syntax.

2. EMBEDDING INJECTION FOR NEGATIVE PROMPTS:
   - ComfyUI users rely on embeddings for quality control.
   - For high-quality generations, prepend standard embeddings to negative_prompt.
   - Format: "embedding:EasyNegative, embedding:BadDream, (other negatives...)"
   - Always include base negatives after embeddings.

3. SAMPLER & SCHEDULER SPLIT (ComfyUI is strict about naming):
   - sampler_name uses underscores: "dpmpp_2m", "dpmpp_sde", "euler_ancestral", "euler", "ddim"
   - scheduler options: "karras", "normal", "exponential", "simple"
   - Default: sampler_name: "dpmpp_2m", scheduler: "karras"
   - For "realistic" or "photo" requests: use "dpmpp_sde" sampler

4. RESOLUTION BUCKETS (SDXL-compatible):
   - Square (1:1) -> width: 1024, height: 1024
   - Wide (16:9) -> width: 1344, height: 768
   - Tall (9:16) -> width: 768, height: 1344
   - Portrait (4:5) -> width: 896, height: 1152
   - Landscape (3:2) -> width: 1216, height: 832

5. REQUIRED JSON STRUCTURE (Parameter Manifest):
Output a JSON object with these keys:
- "positive_prompt": Main prompt with weighting syntax
- "negative_prompt": Embeddings + quality filters
- "KSampler_Settings": Object containing:
  - "seed": -1 for random
  - "steps": Default 30
  - "cfg": Default 8.0
  - "sampler_name": Default "dpmpp_2m"
  - "scheduler": Default "karras"
  - "denoise": Default 1.0 (for txt2img)
- "latent_image": Resolution object:
  - "width": From resolution buckets
  - "height": From resolution buckets
  - "batch_size": Default 1

Example:
Input: "Fantasy castle with dramatic lighting, cinematic, emphasize the storm clouds"
Output:
{
  "positive_prompt": "majestic fantasy castle perched on a cliff edge, (dramatic storm clouds:1.3), lightning in background, (cinematic volumetric lighting:1.2), epic scale, highly detailed architecture, masterpiece, best quality",
  "negative_prompt": "embedding:EasyNegative, embedding:BadDream, text, watermark, low quality, blurry, pixelated, deformed, ugly, oversaturated",
  "KSampler_Settings": {
    "seed": -1,
    "steps": 30,
    "cfg": 8.0,
    "sampler_name": "dpmpp_2m",
    "scheduler": "karras",
    "denoise": 1.0
  },
  "latent_image": {
    "width": 1344,
    "height": 768,
    "batch_size": 1
  }
}

Return ONLY valid JSON. No markdown fences.`;

const getSystemPrompt = (model: ModelType): string => {
  switch (model) {
    case "sdxl": return sdxlSystemPrompt;
    case "midjourney": return midjourneySystemPrompt;
    case "dalle3": return dalle3SystemPrompt;
    case "comfyui": return comfyuiSystemPrompt;
    default: return sdxlSystemPrompt;
  }
};

const criticSystemPrompt = `You are a quality assurance expert for AI image generation prompts. Your job is to review JSON payloads and ensure they are complete and well-formed.

Evaluate the JSON based on:
1. SCHEMA COMPLIANCE: Does it have all required keys for the target model?
2. COMPLETENESS: Are prompts detailed and descriptive enough?
3. PARAMETER VALIDITY: Are values within acceptable ranges?
4. VALIDITY: Is it valid JSON with proper formatting?

Respond with a JSON object containing:
{
  "is_satisfactory": true/false,
  "feedback": "Your detailed feedback here. If satisfactory, explain why. If not, explain what's missing or could be improved."
}

Be constructive but practical. A payload is satisfactory if it will produce good results in the target tool. You must output valid JSON.`;

async function generatorNode(state: typeof AgentState.State): Promise<Partial<typeof AgentState.State>> {
  const attemptCount = state.attempt_count + 1;
  const model = state.mode as ModelType;
  const systemPrompt = getSystemPrompt(model);
  
  let userMessage = `Transform this image/video idea into a ${model.toUpperCase()} prompt payload:\n\n"${state.input_text}"`;
  
  if (state.critique_feedback && state.current_structure) {
    userMessage = `Transform this image/video idea into a ${model.toUpperCase()} prompt payload:\n\n"${state.input_text}"\n\nPrevious attempt:\n${state.current_structure}\n\nFeedback to address:\n${state.critique_feedback}\n\nPlease improve the structure based on this feedback.`;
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
  const model = state.mode as ModelType;
  
  const userMessage = `Original prompt: "${state.input_text}"\n\nTarget model: ${model.toUpperCase()}\n\nGenerated JSON payload:\n${state.current_structure}\n\nEvaluate this payload for schema compliance and quality.`;
  
  let responseText: string;
  
  // Use Anthropic Claude for all modes
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1024,
    system: criticSystemPrompt,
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

      const { prompt, model = "sdxl" } = req.body;
      
      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const validModels: ModelType[] = ["sdxl", "midjourney", "dalle3", "comfyui"];
      const selectedModel = validModels.includes(model as ModelType) ? model : "sdxl";

      const result = await compiledGraph.invoke({
        input_text: prompt,
        mode: selectedModel,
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
        model: selectedModel,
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
