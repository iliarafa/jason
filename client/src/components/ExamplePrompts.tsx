import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Lightbulb } from "lucide-react";
import { useState } from "react";

interface ExamplePromptsProps {
  onSelect: (prompt: string) => void;
}

const examples = [
  {
    title: "Weather & Car Advice",
    prompt: "Will it snow this weekend? Do I need to put on snow tyres? Don't reference the Weather Channel.",
  },
  {
    title: "Recipe Helper",
    prompt: "I have chicken, rice, and some vegetables. What can I make for dinner? Keep it healthy and under 30 minutes. Write it like a friendly cooking show host.",
  },
  {
    title: "Email Drafting",
    prompt: "Help me write an email to my boss asking for time off next week. Be professional but not too formal. I want to go to a concert.",
  },
  {
    title: "Code Review",
    prompt: "Review my Python function and suggest improvements. Focus on readability and performance. Explain like I'm a junior developer.",
  },
];

export default function ExamplePrompts({ onSelect }: ExamplePromptsProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="flex items-center gap-2 text-sm text-muted-foreground mb-3 hover-elevate active-elevate-2 rounded-md px-2 py-1 -ml-2" data-testid="button-toggle-examples">
        <Lightbulb className="w-4 h-4" />
        <span>Example prompts</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {examples.map((example, index) => (
            <Card
              key={index}
              className="p-4 cursor-pointer hover-elevate active-elevate-2"
              onClick={() => onSelect(example.prompt)}
              data-testid={`card-example-${index}`}
            >
              <p className="text-sm font-medium mb-2">{example.title}</p>
              <p className="text-xs text-muted-foreground line-clamp-2 font-mono">
                {example.prompt}
              </p>
            </Card>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
