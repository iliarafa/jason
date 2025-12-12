import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PromptInput from "@/components/PromptInput";
import ExamplePrompts from "@/components/ExamplePrompts";
import CodeOutput from "@/components/CodeOutput";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleConvert = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setOutput(null);
    
    // todo: remove mock functionality - replace with actual API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const mockOutput = `{
    "task": "function_definition",
    "intent": "${prompt.slice(0, 50)}...",
    "components": {
        "action": "process_input",
        "subject": "user_data",
        "constraints": [
            "validate_input",
            "handle_errors"
        ]
    },
    "parameters": {
        "input_1": {
            "type": "string",
            "required": True,
            "description": "Primary input parameter"
        },
        "input_2": {
            "type": "int",
            "required": False,
            "default": 0,
            "description": "Optional numeric parameter"
        }
    },
    "expected_output": {
        "type": "dict",
        "structure": {
            "success": "bool",
            "data": "any",
            "message": "string"
        }
    },
    "validation_rules": [
        "input_1 must not be empty",
        "input_2 must be non-negative"
    ],
    "error_handling": {
        "strategy": "return_error_dict",
        "include_traceback": False
    }
}`;
    
    setOutput(mockOutput);
    setIsLoading(false);
  };

  const handleSelectExample = (examplePrompt: string) => {
    setPrompt(examplePrompt);
    setOutput(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-8">
            <p className="text-muted-foreground">
              Transform your natural language prompts into structured Python dictionaries for clarity and consistency.
            </p>
          </div>
          
          <div className="mb-6">
            <ExamplePrompts onSelect={handleSelectExample} />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <PromptInput
              value={prompt}
              onChange={setPrompt}
              onConvert={handleConvert}
              isLoading={isLoading}
            />
            <CodeOutput code={output} isLoading={isLoading} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
