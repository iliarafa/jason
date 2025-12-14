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
  standard: `Describe what you want to structure...

Example: I need a user profile with name, email, preferences for theme and notifications, and a list of recent orders with product name, quantity, and price.`,
  midjourney: `Describe an image idea...

Example: A futuristic city made of crystal, with flying vehicles and holographic advertisements floating between buildings.`,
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
