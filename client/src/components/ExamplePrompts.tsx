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
    title: "App Features",
    prompt: "Create a recipe app with user accounts, recipe search by ingredient, favorites list, shopping list generator, and meal planning. Use modern UI with dark mode support.",
  },
  {
    title: "Project Planning",
    prompt: "Plan a birthday party for 20 people. Need venue options (indoor/outdoor), catering with vegetarian options, entertainment for kids and adults, budget under $500, and a backup plan for rain.",
  },
  {
    title: "Learning Path",
    prompt: "I want to learn machine learning. Start with Python basics, then move to pandas and numpy, then scikit-learn, and finally deep learning with PyTorch. Include project ideas for each stage.",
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
