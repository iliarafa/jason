import { useState, useEffect } from "react";
import Header from "@/components/Header";
import PromptInput from "@/components/PromptInput";
import CodeOutput from "@/components/CodeOutput";
import PricingModal from "@/components/PricingModal";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Terminal, ClipboardList, Image } from "lucide-react";

interface DebugInfo {
  total_attempts: number;
  is_satisfactory: boolean;
  attempts: Array<{ attempt: number; output: string; feedback: string }>;
}

type LoadingPhase = "idle" | "drafting" | "critiquing" | "refining" | "complete";
type Mode = "standard" | "midjourney";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<DebugInfo | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState<LoadingPhase>("idle");
  const [mode, setMode] = useState<Mode>("standard");
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [usageLimitMessage, setUsageLimitMessage] = useState<string | undefined>();

  useEffect(() => {
    if (!isLoading) {
      setLoadingPhase("idle");
      return;
    }

    setLoadingPhase("drafting");
    const timer1 = setTimeout(() => setLoadingPhase("critiquing"), 1500);
    const timer2 = setTimeout(() => setLoadingPhase("refining"), 3000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [isLoading]);

  const handleConvert = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setOutput(null);
    setDebugInfo(null);
    
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, mode }),
      });
      
      if (response.status === 402) {
        const data = await response.json();
        setUsageLimitMessage(data.message || "You've used your 2 free generations. Upgrade to continue.");
        setShowPricingModal(true);
        setIsLoading(false);
        return;
      }
      
      if (!response.ok) {
        throw new Error("Failed to convert prompt");
      }
      
      const data = await response.json();
      setOutput(JSON.stringify(data.structured, null, 2));
      setDebugInfo(data.debug);
      setLoadingPhase("complete");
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
      <main className="flex-1 flex flex-col">
        <div className="border-b border-border/50 bg-card/30">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                <Button
                  variant={mode === "standard" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setMode("standard")}
                  className="gap-2"
                  data-testid="button-mode-standard"
                >
                  <ClipboardList className="w-4 h-4" />
                  Productivity Mode
                </Button>
                <Button
                  variant={mode === "midjourney" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setMode("midjourney")}
                  className="gap-2"
                  data-testid="button-mode-midjourney"
                >
                  <Image className="w-4 h-4" />
                  Creative Mode
                </Button>
              </div>
              <div className="flex items-center gap-3 bg-muted/50 rounded-full px-4 py-2">
                <Terminal className="w-4 h-4 text-muted-foreground" />
                <Label htmlFor="debug-mode" className="text-sm cursor-pointer text-muted-foreground">
                  Show Internals
                </Label>
                <Switch
                  id="debug-mode"
                  checked={debugMode}
                  onCheckedChange={setDebugMode}
                  data-testid="switch-debug-mode"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
            <div className="flex flex-col min-h-[500px] lg:min-h-0 lg:h-[calc(100vh-220px)]">
              <PromptInput
                value={prompt}
                onChange={setPrompt}
                onConvert={handleConvert}
                isLoading={isLoading}
                mode={mode}
              />
            </div>
            <div className="flex flex-col min-h-[500px] lg:min-h-0 lg:h-[calc(100vh-220px)]">
              <CodeOutput 
                code={output} 
                isLoading={isLoading}
                loadingPhase={loadingPhase}
                debugMode={debugMode}
                debugInfo={debugInfo}
              />
            </div>
          </div>
        </div>
      </main>
      
      <PricingModal 
        open={showPricingModal} 
        onOpenChange={setShowPricingModal}
        message={usageLimitMessage}
        showTrigger={false}
      />
    </div>
  );
}
