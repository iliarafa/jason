import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PromptInput from "@/components/PromptInput";
import CodeOutput from "@/components/CodeOutput";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface DebugInfo {
  total_attempts: number;
  is_satisfactory: boolean;
  attempts: Array<{ attempt: number; output: string; feedback: string }>;
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<DebugInfo | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleConvert = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setOutput(null);
    setDebugInfo(null);
    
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
      setDebugInfo(data.debug);
    } catch (error) {
      console.error("Conversion error:", error);
      setOutput("Error: Failed to convert prompt. Please try again.");
      setDebugInfo(null);
    }
    setIsLoading(false);
  };


  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
            <p className="text-muted-foreground flex-1">
              Transform casual prompts into structured dictionaries with nested objects, lists, and any keys needed to capture your intent clearly and consistently.
            </p>
            <div className="flex items-center gap-2">
              <Switch
                id="debug-mode"
                checked={debugMode}
                onCheckedChange={setDebugMode}
                data-testid="switch-debug-mode"
              />
              <Label htmlFor="debug-mode" className="text-sm cursor-pointer">
                Debug Mode
              </Label>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <PromptInput
              value={prompt}
              onChange={setPrompt}
              onConvert={handleConvert}
              isLoading={isLoading}
            />
            <CodeOutput 
              code={output} 
              isLoading={isLoading} 
              debugMode={debugMode}
              debugInfo={debugInfo}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
