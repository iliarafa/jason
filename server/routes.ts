import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { ChatAnthropic } from "@langchain/anthropic";

const model = new ChatAnthropic({
  model: "claude-sonnet-4-5",
  maxTokens: 1024,
  anthropicApiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  anthropicApiUrl: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

const AgentState = Annotation.Root({
  input_text: Annotation<string>(),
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

const generatorSystemPrompt = `You are an expert at analyzing natural language prompts and converting them into structured dictionaries for AI systems.

Transform the user's casual prompt into a well-organized JSON dictionary that captures all the information, intent, and structure implied by their words.

Rules:
1. Use snake_case keys derived from concepts in the prompt
2. Create nested dictionaries when there are hierarchical relationships
3. Use arrays/lists when multiple items of the same type exist
4. Infer structure from bullets, numbering, or logical groupings
5. Include keys like "identity", "task", "objective", "specifications", "constraints", "output_format" when relevant - but ONLY when the prompt implies them
6. Add any other keys that meaningfully capture the prompt's intent
7. Nest dictionaries as deeply as needed to preserve meaning
8. Return ONLY valid JSON with double-quoted strings, no trailing commas, no markdown fences

Example 1 - Simple prompt:
Input: "Will it snow this weekend? Do I need to put on snow tyres? Don't reference the Weather Channel."
Output:
{
  "identity": "an elite weatherman who is also a car enthusiast",
  "task": "check weekend weather and report",
  "objective": "determine if snow tyres are needed",
  "constraints": {
    "sources_to_avoid": ["Weather Channel"]
  },
  "response_format": "tv weather report"
}

Example 2 - Complex prompt with lists:
Input: "Create a recipe app. It should have user accounts, a search feature for recipes by ingredient, and the ability to save favorites. Use a modern design."
Output:
{
  "project_type": "recipe application",
  "features": {
    "authentication": {
      "type": "user accounts",
      "capabilities": ["signup", "login", "profile"]
    },
    "search": {
      "method": "by ingredient",
      "target": "recipes"
    },
    "favorites": {
      "action": "save",
      "user_specific": true
    }
  },
  "design": {
    "style": "modern"
  }
}

Analyze the prompt deeply. Extract all explicit and implicit information into a logical, hierarchical structure.`;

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

Be constructive but not overly critical. A dictionary is satisfactory if it reasonably captures the prompt's intent, even if not perfect.`;

async function generatorNode(state: typeof AgentState.State): Promise<Partial<typeof AgentState.State>> {
  const attemptCount = state.attempt_count + 1;
  
  let userMessage = `Convert this prompt into a structured dictionary:\n\n"${state.input_text}"`;
  
  if (state.critique_feedback && state.current_structure) {
    userMessage = `Convert this prompt into a structured dictionary:\n\n"${state.input_text}"\n\nPrevious attempt:\n${state.current_structure}\n\nFeedback to address:\n${state.critique_feedback}\n\nPlease improve the dictionary based on this feedback.`;
  }
  
  const response = await model.invoke([
    { role: "system", content: generatorSystemPrompt },
    { role: "user", content: userMessage },
  ]);
  
  let jsonText = String(response.content).trim();
  
  const jsonStart = jsonText.indexOf("{");
  const jsonEnd = jsonText.lastIndexOf("}");
  
  if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd >= jsonStart) {
    jsonText = jsonText.slice(jsonStart, jsonEnd + 1);
  }
  
  return {
    current_structure: jsonText,
    attempt_count: attemptCount,
  };
}

async function criticNode(state: typeof AgentState.State): Promise<Partial<typeof AgentState.State>> {
  const userMessage = `Original prompt: "${state.input_text}"\n\nGenerated dictionary:\n${state.current_structure}\n\nEvaluate this dictionary and provide your assessment.`;
  
  const response = await model.invoke([
    { role: "system", content: criticSystemPrompt },
    { role: "user", content: userMessage },
  ]);
  
  let responseText = String(response.content).trim();
  
  const jsonStart = responseText.indexOf("{");
  const jsonEnd = responseText.lastIndexOf("}");
  
  let isSatisfactory = true;
  let feedback = "Satisfactory";
  
  if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd >= jsonStart) {
    try {
      const critique = JSON.parse(responseText.slice(jsonStart, jsonEnd + 1));
      isSatisfactory = critique.is_satisfactory === true;
      feedback = critique.feedback || "No feedback provided";
    } catch {
      isSatisfactory = true;
      feedback = "Could not parse critique, accepting result";
    }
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
      const { prompt } = req.body;
      
      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const result = await compiledGraph.invoke({
        input_text: prompt,
      });

      let structured: Record<string, unknown>;
      try {
        structured = JSON.parse(result.current_structure || "{}");
      } catch {
        console.error("Failed to parse final structure:", result.current_structure);
        throw new Error("Invalid JSON output");
      }

      res.json({
        structured,
        debug: {
          total_attempts: result.attempt_count,
          is_satisfactory: result.is_satisfactory,
          attempts: result.attempts_history,
        },
      });
    } catch (error) {
      console.error("Convert error:", error);
      res.status(500).json({ error: "Failed to convert prompt" });
    }
  });

  return httpServer;
}
