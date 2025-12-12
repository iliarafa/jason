import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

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

      const systemPrompt = `You are an expert at analyzing natural language prompts and converting them into structured dictionaries for AI systems.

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

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-5",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: `Convert this prompt into a structured dictionary:\n\n"${prompt}"`,
          },
        ],
        system: systemPrompt,
      });

      const content = message.content[0];
      if (content.type !== "text") {
        throw new Error("Unexpected response type");
      }

      let jsonText = content.text.trim();
      
      // Extract JSON from response - handle markdown fences and extra text
      const jsonStart = jsonText.indexOf("{");
      const jsonEnd = jsonText.lastIndexOf("}");
      
      if (jsonStart === -1 || jsonEnd === -1 || jsonEnd < jsonStart) {
        console.error("Could not find JSON in response:", jsonText);
        throw new Error("Invalid response format");
      }
      
      jsonText = jsonText.slice(jsonStart, jsonEnd + 1);

      const structured = JSON.parse(jsonText);
      res.json({ structured });
    } catch (error) {
      console.error("Convert error:", error);
      res.status(500).json({ error: "Failed to convert prompt" });
    }
  });

  return httpServer;
}
