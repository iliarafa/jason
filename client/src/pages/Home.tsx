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
    
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to convert prompt");
      }
      
      const data = await response.json();
      setOutput(JSON.stringify(data.structured, null, 4));
    } catch (error) {
      console.error("Conversion error:", error);
      setOutput("Error: Failed to convert prompt. Please try again.");
    }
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
              Transform casual AI prompts into structured dictionaries with identity, task, objective, specifications, and response format for clearer, more consistent results.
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
