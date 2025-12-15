import { Button } from "@/components/ui/button";
import { Check, Copy, Code2, ChevronDown, ChevronRight, Terminal, AlertCircle, CheckCircle2, Braces } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface DebugInfo {
  total_attempts: number;
  is_satisfactory: boolean;
  attempts: Array<{ attempt: number; output: string; feedback: string }>;
}

type LoadingPhase = "idle" | "drafting" | "critiquing" | "refining" | "complete";
type ModelType = "sdxl" | "midjourney" | "dalle3" | "comfyui";
type ViewMode = "command" | "json";

interface CodeOutputProps {
  code: string | null;
  isLoading?: boolean;
  loadingPhase?: LoadingPhase;
  debugMode?: boolean;
  debugInfo?: DebugInfo | null;
  model?: ModelType;
}

const phaseMessages: Record<LoadingPhase, string> = {
  idle: "",
  drafting: "Drafting prompt...",
  critiquing: "Critiquing output...",
  refining: "Refining result...",
  complete: "Complete",
};

const customStyle = {
  ...vscDarkPlus,
  'pre[class*="language-"]': {
    ...vscDarkPlus['pre[class*="language-"]'],
    background: "transparent",
    margin: 0,
    padding: 0,
    fontSize: "13px",
    lineHeight: "1.6",
  },
  'code[class*="language-"]': {
    ...vscDarkPlus['code[class*="language-"]'],
    background: "transparent",
  },
};

function formatMidjourneyCommand(jsonStr: string): string {
  try {
    const data = JSON.parse(jsonStr);
    const { prompt, parameters } = data;
    
    if (!prompt || !parameters) return jsonStr;
    
    let command = prompt;
    
    if (parameters.ar) command += ` --ar ${parameters.ar}`;
    if (parameters.v) command += ` --v ${parameters.v}`;
    if (parameters.q) command += ` --q ${parameters.q}`;
    if (parameters.s) command += ` --s ${parameters.s}`;
    if (parameters.c) command += ` --c ${parameters.c}`;
    
    return command;
  } catch {
    return jsonStr;
  }
}

export default function CodeOutput({ code, isLoading, loadingPhase = "idle", debugMode, debugInfo, model = "sdxl" }: CodeOutputProps) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(model === "midjourney" ? "command" : "json");
  const [expandedAttempts, setExpandedAttempts] = useState<Set<number>>(new Set());
  const [editedJson, setEditedJson] = useState<string>("");
  const [editedCommand, setEditedCommand] = useState<string>("");

  useEffect(() => {
    setViewMode(model === "midjourney" ? "command" : "json");
  }, [model]);

  useEffect(() => {
    if (code) {
      setEditedJson(code);
      setEditedCommand(formatMidjourneyCommand(code));
    }
  }, [code]);

  const handleCopy = async () => {
    const textToCopy = viewMode === "command" ? editedCommand : editedJson;
    if (!textToCopy) return;
    await navigator.clipboard.writeText(textToCopy);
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

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Output</h2>
        {code && !isLoading && (
          <div className="flex items-center gap-2">
            {model === "midjourney" && (
              <div className="flex items-center rounded-md border border-border/50 p-0.5">
                <Button
                  size="sm"
                  variant={viewMode === "command" ? "secondary" : "ghost"}
                  onClick={() => setViewMode("command")}
                  className="gap-1.5 h-6 text-xs px-2"
                  data-testid="button-view-command"
                >
                  <Terminal className="w-3 h-3" />
                  Command
                </Button>
                <Button
                  size="sm"
                  variant={viewMode === "json" ? "secondary" : "ghost"}
                  onClick={() => setViewMode("json")}
                  className="gap-1.5 h-6 text-xs px-2"
                  data-testid="button-view-json"
                >
                  <Braces className="w-3 h-3" />
                  JSON
                </Button>
              </div>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopy}
              className="gap-2 h-7 text-xs"
              data-testid="button-copy"
            >
              {copied ? (
                <><Check className="w-3 h-3" />Copied</>
              ) : (
                <><Copy className="w-3 h-3" />Copy</>
              )}
            </Button>
          </div>
        )}
      </div>

      <div className="flex-1 bg-card rounded-md border border-border/50 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
              </div>
              <motion.p
                key={loadingPhase}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-muted-foreground font-mono"
              >
                {phaseMessages[loadingPhase]}
              </motion.p>
            </motion.div>
          </div>
        ) : !code ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <Code2 className="w-10 h-10 opacity-30" />
              <p className="text-sm text-center opacity-60">
                Your AI prompt payload will appear here
              </p>
            </div>
          </div>
        ) : viewMode === "command" ? (
          <div className="flex-1 flex flex-col">
            <textarea
              value={editedCommand}
              onChange={(e) => setEditedCommand(e.target.value)}
              className="flex-1 w-full bg-transparent text-sm font-mono text-foreground resize-none p-4 focus:outline-none leading-relaxed"
              spellCheck={false}
              data-testid="textarea-output-command"
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            <textarea
              value={editedJson}
              onChange={(e) => setEditedJson(e.target.value)}
              className="flex-1 w-full bg-transparent text-sm font-mono text-foreground resize-none p-4 focus:outline-none leading-relaxed"
              spellCheck={false}
              data-testid="textarea-output-json"
            />
          </div>
        )}
      </div>

      <AnimatePresence>
        {debugMode && debugInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-card rounded-md border border-border/50 overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50 bg-muted/30">
                <Terminal className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Self-Correction Log
                </span>
                <div className="ml-auto flex items-center gap-3 text-xs">
                  <span className="text-muted-foreground font-mono" data-testid="text-total-attempts">
                    Attempts: {debugInfo.total_attempts}
                  </span>
                  <span
                    className={`flex items-center gap-1 ${debugInfo.is_satisfactory ? "text-primary" : "text-yellow-500"}`}
                    data-testid="text-satisfactory-status"
                  >
                    {debugInfo.is_satisfactory ? (
                      <><CheckCircle2 className="w-3 h-3" /> Satisfactory</>
                    ) : (
                      <><AlertCircle className="w-3 h-3" /> Max retries</>
                    )}
                  </span>
                </div>
              </div>

              <div className="max-h-64 overflow-auto">
                {debugInfo.attempts.map((attempt, index) => (
                  <motion.div
                    key={attempt.attempt}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="border-b border-border/30 last:border-0"
                  >
                    <button
                      onClick={() => toggleAttempt(attempt.attempt)}
                      className="w-full flex items-center gap-2 px-4 py-2 text-left hover-elevate active-elevate-2"
                      data-testid={`button-toggle-attempt-${attempt.attempt}`}
                    >
                      {expandedAttempts.has(attempt.attempt) ? (
                        <ChevronDown className="w-3 h-3 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-3 h-3 text-muted-foreground" />
                      )}
                      <span className="text-xs font-mono text-primary">
                        [{String(attempt.attempt).padStart(2, "0")}]
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        {attempt.feedback.slice(0, 60)}...
                      </span>
                    </button>

                    <AnimatePresence>
                      {expandedAttempts.has(attempt.attempt) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-3 space-y-3">
                            <div>
                              <p className="text-xs text-primary/70 mb-1 font-mono">// Critic Feedback</p>
                              <p
                                className="text-xs text-foreground/80 font-mono leading-relaxed bg-muted/50 rounded p-2"
                                data-testid={`text-feedback-${attempt.attempt}`}
                              >
                                {attempt.feedback}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-primary/70 mb-1 font-mono">// Generated Output</p>
                              <div className="bg-muted/50 rounded p-2 overflow-auto max-h-32">
                                <SyntaxHighlighter
                                  language="json"
                                  style={customStyle}
                                  customStyle={{ background: "transparent", margin: 0, padding: 0, fontSize: "11px" }}
                                  data-testid={`text-attempt-output-${attempt.attempt}`}
                                >
                                  {attempt.output}
                                </SyntaxHighlighter>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
