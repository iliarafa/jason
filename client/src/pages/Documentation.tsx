import { Link } from "wouter";
import { ArrowLeft, Code2, Sparkles, Layers, List, Braces } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Documentation() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-8">
            <Link href="/">
              <Button variant="ghost" className="gap-2 mb-4" data-testid="link-back-home">
                <ArrowLeft className="w-4 h-4" />
                Back to Converter
              </Button>
            </Link>
            <h1 className="text-3xl font-bold mb-4">Documentation</h1>
            <p className="text-muted-foreground text-lg">
              Learn how Prompt to Dict transforms your casual prompts into structured, actionable dictionaries.
            </p>
          </div>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              Purpose
            </h2>
            <Card className="p-6">
              <p className="mb-4">
                When working with AI systems, the quality of your output depends heavily on how you structure your input. 
                Vague or unstructured prompts often lead to inconsistent or off-target responses.
              </p>
              <p className="mb-4">
                <strong>Prompt to Dict</strong> solves this by transforming your natural language requests into 
                well-organized dictionaries that capture:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>The role or identity the AI should assume</li>
                <li>The specific task to accomplish</li>
                <li>The underlying objective or goal</li>
                <li>Constraints, specifications, and requirements</li>
                <li>Expected output format</li>
                <li>Any nested relationships and lists of items</li>
              </ul>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Code2 className="w-6 h-6 text-primary" />
              How It Works
            </h2>
            <Card className="p-6">
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">1</div>
                  <div>
                    <h3 className="font-medium">Enter Your Prompt</h3>
                    <p className="text-muted-foreground">Type or paste any natural language request - the way you would normally ask someone for help.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">2</div>
                  <div>
                    <h3 className="font-medium">AI Analysis</h3>
                    <p className="text-muted-foreground">Our AI (powered by Anthropic Claude) analyzes your prompt to identify intent, components, constraints, and structure.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">3</div>
                  <div>
                    <h3 className="font-medium">Structured Output</h3>
                    <p className="text-muted-foreground">You receive a clean, hierarchical dictionary that organizes all the information from your prompt into logical keys and values.</p>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Layers className="w-6 h-6 text-primary" />
              Dictionary Structure
            </h2>
            <Card className="p-6">
              <p className="mb-4">
                The output dictionary is flexible and adapts to your prompt. It can include:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-md">
                  <div className="flex items-center gap-2 mb-2">
                    <Braces className="w-4 h-4" />
                    <span className="font-medium">Nested Objects</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Hierarchical data with sub-dictionaries for complex relationships</p>
                </div>
                <div className="p-4 bg-muted rounded-md">
                  <div className="flex items-center gap-2 mb-2">
                    <List className="w-4 h-4" />
                    <span className="font-medium">Arrays/Lists</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Multiple items of the same type grouped together</p>
                </div>
              </div>
              <div className="mt-6">
                <h3 className="font-medium mb-2">Common Keys (when applicable):</h3>
                <div className="bg-muted p-4 rounded-md font-mono text-sm overflow-x-auto">
                  <pre>{`{
    "identity": "who the AI should be",
    "task": "what to do",
    "objective": "why/the goal",
    "specifications": "how to do it",
    "constraints": { ... },
    "response_format": "expected output style",
    "features": { ... },
    "timeline": [ ... ]
}`}</pre>
                </div>
              </div>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Example Transformation</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-medium mb-3 text-muted-foreground">Input (Natural Language)</h3>
                <div className="bg-muted p-4 rounded-md">
                  <p className="italic">"Will it snow this weekend? Do I need to put on snow tyres? Don't reference the Weather Channel."</p>
                </div>
              </Card>
              <Card className="p-6">
                <h3 className="font-medium mb-3 text-muted-foreground">Output (Structured Dictionary)</h3>
                <div className="bg-muted p-4 rounded-md font-mono text-sm overflow-x-auto">
                  <pre>{`{
    "identity": "elite weatherman and car enthusiast",
    "task": "check weekend weather",
    "objective": "determine if snow tyres needed",
    "constraints": {
        "sources_to_avoid": ["Weather Channel"]
    },
    "response_format": "tv weather report"
}`}</pre>
                </div>
              </Card>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-4">Use Cases</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4">
                <h3 className="font-medium mb-2">AI Prompt Engineering</h3>
                <p className="text-sm text-muted-foreground">Structure prompts for ChatGPT, Claude, or other AI assistants</p>
              </Card>
              <Card className="p-4">
                <h3 className="font-medium mb-2">API Design</h3>
                <p className="text-sm text-muted-foreground">Convert requirements into structured request/response schemas</p>
              </Card>
              <Card className="p-4">
                <h3 className="font-medium mb-2">Project Planning</h3>
                <p className="text-sm text-muted-foreground">Break down complex projects into organized task hierarchies</p>
              </Card>
            </div>
          </section>

          <div className="text-center">
            <Link href="/">
              <Button size="lg" className="gap-2" data-testid="button-try-now">
                <Sparkles className="w-4 h-4" />
                Try It Now
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
