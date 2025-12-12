import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Lightbulb } from "lucide-react";
import { useState } from "react";

interface ExamplePromptsProps {
  onSelect: (prompt: string) => void;
}

const examples = [
  {
    title: "Function with validation",
    prompt: "Create a function that takes a user's email and password, validates the email format and ensures the password is at least 8 characters with one number",
  },
  {
    title: "API request handler",
    prompt: "Build an API endpoint that accepts a product ID, fetches product details, applies a discount if available, and returns the final price with tax",
  },
  {
    title: "Data processing",
    prompt: "Write a function that takes a list of transactions, filters out refunds, groups by category, and calculates total spending per category",
  },
  {
    title: "User authentication",
    prompt: "Create a login handler that accepts username and password, checks against stored credentials, generates a session token, and returns user profile data",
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
