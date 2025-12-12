import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Lightbulb } from "lucide-react";
import { useState } from "react";

interface ExamplePromptsProps {
  onSelect: (prompt: string) => void;
}

const allExamples = [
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
  {
    title: "Travel Itinerary",
    prompt: "Plan a 5-day trip to Tokyo. Include must-see attractions, local food recommendations, transportation tips, and budget breakdown. Prefer cultural experiences over tourist traps.",
  },
  {
    title: "Fitness Program",
    prompt: "Create a 12-week workout plan for building muscle. Include warm-up routines, exercises by muscle group, rest days, and nutrition guidelines. I can only work out 4 days a week.",
  },
  {
    title: "Business Pitch",
    prompt: "Help me pitch my sustainable clothing startup to investors. Cover the problem, solution, market size, business model, team, and funding ask. Keep it under 3 minutes.",
  },
  {
    title: "Recipe Creation",
    prompt: "Create a Mediterranean dinner menu for 6 guests. Include appetizer, main course, sides, and dessert. One guest is gluten-free, another is vegetarian. Budget around $80.",
  },
  {
    title: "Resume Review",
    prompt: "Review my software engineer resume. Focus on impact statements, quantifiable achievements, skills relevance, and formatting. I'm targeting senior roles at tech companies.",
  },
  {
    title: "Home Renovation",
    prompt: "Plan a kitchen renovation. Need cabinet layout options, appliance recommendations, countertop materials comparison, and timeline. Budget is $25,000.",
  },
  {
    title: "Content Strategy",
    prompt: "Create a social media content calendar for a coffee shop. Cover Instagram, TikTok, and Twitter. Include post types, frequency, hashtag strategy, and engagement tactics.",
  },
  {
    title: "Study Guide",
    prompt: "Help me prepare for the AWS Solutions Architect exam. Break down key topics, practice question strategies, hands-on lab suggestions, and a 30-day study schedule.",
  },
];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

const examples = shuffleArray(allExamples).slice(0, 4);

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
