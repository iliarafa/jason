import { Button } from "@/components/ui/button";
import { Check, Copy, Code2, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";

interface DebugInfo {
  total_attempts: number;
  is_satisfactory: boolean;
  attempts: Array<{ attempt: number; output: string; feedback: string }>;
}

interface CodeOutputProps {
  code: string | null;
  isLoading?: boolean;
  debugMode?: boolean;
  debugInfo?: DebugInfo | null;
}

export default function CodeOutput({ code, isLoading, debugMode, debugInfo }: CodeOutputProps) {
  const [copied, setCopied] = useState(false);
  const [expandedAttempts, setExpandedAttempts] = useState<Set<number>>(new Set());

  const handleCopy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleAttempt = (attempt: number) => {
    setExpandedAttempts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(attempt)) {
        newSet.delete(attempt);
      } else {
        newSet.add(attempt);
      }
      return newSet;
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Structured Dictionary</h2>
        <div className="bg-muted rounded-md p-6 min-h-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <div className="w-8 h-8 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
            <p className="text-sm">Converting your prompt...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!code) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Structured Dictionary</h2>
        <div className="bg-muted rounded-md p-6 min-h-64 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Code2 className="w-12 h-12 opacity-50" />
            <p className="text-sm text-center">Your structured Python dictionary will appear here</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-lg font-medium">Structured Dictionary</h2>
        <Button
          size="sm"
          variant="outline"
          onClick={handleCopy}
          className="gap-2"
          data-testid="button-copy"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy
            </>
          )}
        </Button>
      </div>
      <div className="bg-muted rounded-md p-4 min-h-64 overflow-auto">
        <pre className="text-sm font-mono whitespace-pre-wrap" data-testid="text-output">
          {code}
        </pre>
      </div>

      {debugMode && debugInfo && (
        <div className="flex flex-col gap-4 mt-4">
          <h3 className="text-md font-medium text-muted-foreground">Self-Correction Process</h3>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span data-testid="text-total-attempts">
              Total attempts: {debugInfo.total_attempts}
            </span>
            <span data-testid="text-satisfactory-status">
              Status: {debugInfo.is_satisfactory ? "Satisfactory" : "Max retries reached"}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {debugInfo.attempts.map((attempt) => (
              <Card key={attempt.attempt} className="p-3">
                <button
                  onClick={() => toggleAttempt(attempt.attempt)}
                  className="w-full flex items-center gap-2 text-left hover-elevate active-elevate-2 rounded-md p-1 -m-1"
                  data-testid={`button-toggle-attempt-${attempt.attempt}`}
                >
                  {expandedAttempts.has(attempt.attempt) ? (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  )}
                  <span className="font-medium text-sm">Attempt {attempt.attempt}</span>
                </button>
                
                {expandedAttempts.has(attempt.attempt) && (
                  <div className="mt-3 flex flex-col gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Critic Feedback:</p>
                      <p className="text-sm bg-muted rounded-md p-2" data-testid={`text-feedback-${attempt.attempt}`}>
                        {attempt.feedback}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Generated Output:</p>
                      <pre className="text-xs font-mono bg-muted rounded-md p-2 overflow-auto max-h-48" data-testid={`text-attempt-output-${attempt.attempt}`}>
                        {attempt.output}
                      </pre>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
