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

Given a user's casual prompt, extract and structure it into this exact JSON format:
{
  "identity": "who the AI should be/act as (role, persona, expertise)",
  "task": "what the AI should do (the main action)",
  "objective": "why/the goal behind the task (the purpose)",
  "specifications": "how to approach it (constraints, requirements, things to avoid)",
  "response_format": "expected output style/format"
}

Here's an example:
Input: "Will it snow this weekend? Do I need to put on snow tyres? Don't reference the Weather Channel."
Output:
{
  "identity": "an elite weatherman who is also a car enthusiast",
  "task": "check weekend weather and report",
  "objective": "we want to know if we need to change to snow tyres",
  "specifications": "avoid the Weather Channel",
  "response_format": "tv weather report"
}

Analyze the intent behind the user's words. If something isn't explicitly stated, make a reasonable inference based on context. Always return valid JSON only, no additional text.`;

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
