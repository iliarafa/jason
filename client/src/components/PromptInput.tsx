import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Zap, X } from "lucide-react";

type Mode = "standard" | "midjourney";

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onConvert: () => void;
  isLoading: boolean;
  mode: Mode;
}

const placeholders: Record<Mode, string> = {
  standard: `Describe your task, plan, or loose thoughts...

Example: I need to plan a kid's birthday party for Saturday. Need a clown, a cake (chocolate), invite the whole class (20 kids), and buy balloons. Budget is $200.`,
  midjourney: `Describe your artistic concept...

Example: A futuristic city made of crystal, neon lighting, cinematic style, shot on 35mm lens.`,
};

export default function PromptInput({ value, onChange, onConvert, isLoading, mode }: PromptInputProps) {
  const characterCount = value.length;
  const maxCharacters = 2000;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (!isLoading && value.trim()) {
        onConvert();
      }
    }
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          {mode === "midjourney" ? "Image Idea" : "Input"}
        </h2>
        <span className="text-xs text-muted-foreground font-mono">
          {characterCount}/{maxCharacters}
        </span>
      </div>
      <div className="relative flex-1">
        <Textarea
          placeholder={placeholders[mode]}
          className="h-full min-h-[200px] resize-none font-mono text-sm bg-card border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-200"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={maxCharacters}
          data-testid="input-prompt"
        />
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <Button
          onClick={onConvert}
          disabled={isLoading || !value.trim()}
          className="gap-2"
          data-testid="button-convert"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              {mode === "midjourney" ? "Generate Image Prompt" : "Generate Structure"}
            </>
          )}
        </Button>
        {value && !isLoading && (
          <Button
            variant="ghost"
            onClick={() => onChange("")}
            size="icon"
            data-testid="button-clear"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
        <span className="text-xs text-muted-foreground ml-auto hidden sm:block">
          Press Cmd+Enter to generate
        </span>
      </div>
    </div>
  );
}
