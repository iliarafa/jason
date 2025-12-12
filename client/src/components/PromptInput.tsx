import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, X } from "lucide-react";

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onConvert: () => void;
  isLoading: boolean;
}

export default function PromptInput({ value, onChange, onConvert, isLoading }: PromptInputProps) {
  const characterCount = value.length;
  const maxCharacters = 2000;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-lg font-medium">Your Prompt</h2>
        <span className="text-sm text-muted-foreground">
          {characterCount} / {maxCharacters}
        </span>
      </div>
      <Textarea
        placeholder="Enter your natural language prompt here... For example: 'I want a function that takes a list of numbers and returns the sum of all even numbers'"
        className="min-h-64 font-mono text-sm resize-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={maxCharacters}
        data-testid="input-prompt"
      />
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
              Converting...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Convert to Dictionary
            </>
          )}
        </Button>
        {value && (
          <Button
            variant="outline"
            onClick={() => onChange("")}
            className="gap-2"
            data-testid="button-clear"
          >
            <X className="w-4 h-4" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
