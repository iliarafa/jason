import { Link } from "wouter";
import { ArrowLeft, Sparkles, Database, Palette, CheckCircle, Globe, Braces } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Documentation() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-12">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-6">
            <Link href="/">
              <Button variant="ghost" className="gap-2" data-testid="link-back-home">
                <ArrowLeft className="w-4 h-4" />
                Back to Converter
              </Button>
            </Link>
          </div>

          <div className="text-center mb-24">
            <h1 className="text-5xl font-bold tracking-tight mb-4" data-testid="text-page-title">
              Speak JSON
            </h1>
            <p className="text-xl font-medium text-foreground/80 mb-6" data-testid="text-subtitle">
              The Bridge Between Human Chaos and Machine Order.
            </p>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto" data-testid="text-intro">
              Human language is ambiguous. Software is deterministic. Speak JSON acts as the translation layer between the two. We don't just translate languages; we translate <em>formats</em>—turning vague natural language into strict, executable JSON payloads for developers and creators.
            </p>
          </div>

          <section className="mb-24">
            <h2 className="text-2xl font-semibold mb-8 text-center">
              Why Structure Matters
            </h2>
            <div className="max-w-2xl mx-auto">
              <p className="text-lg text-muted-foreground text-center leading-relaxed" data-testid="text-problem">
                If you are building AI apps, 'chatty' answers are bugs. A paragraph of text cannot be piped into an API, a CRM, or a database. You need zero-ambiguity data. Speak JSON forces Large Language Models to abandon the 'waffle' and output validated schemas every time.
              </p>
            </div>
          </section>

          <section className="mb-24">
            <h2 className="text-2xl font-semibold mb-8 text-center">
              How It Works
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 h-full border-border/50 shadow-lg shadow-foreground/5">
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Database className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">Mode A: Data (For Developers)</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <span className="font-medium">Goal:</span>
                    <span className="text-muted-foreground ml-2">Turn messy text into API-ready code.</span>
                  </div>
                  <div>
                    <span className="font-medium">Use Case:</span>
                    <span className="text-muted-foreground ml-2">Cleaning form data, automating CRM entries, parsing emails.</span>
                  </div>
                  <div className="pt-3">
                    <p className="text-sm font-medium mb-2">Example Input:</p>
                    <div className="bg-muted p-3 rounded-md">
                      <p className="italic text-sm">"Ticket for a crash in auth, high priority, assign to Sarah."</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Example Output:</p>
                    <div className="bg-muted p-3 rounded-md font-mono text-sm overflow-x-auto">
                      <pre>{`{"module": "auth", "priority": "high", "assignee": "Sarah"}`}</pre>
                    </div>
                  </div>
                </div>
              </Card>
              <Card className="p-6 h-full border-border/50 shadow-lg shadow-foreground/5">
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Palette className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">Mode B: Creative (For Artists)</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <span className="font-medium">Goal:</span>
                    <span className="text-muted-foreground ml-2">Turn simple ideas into professional prompt engineering.</span>
                  </div>
                  <div>
                    <span className="font-medium">Use Case:</span>
                    <span className="text-muted-foreground ml-2">Midjourney, Stable Diffusion, DALL-E 3.</span>
                  </div>
                  <div className="pt-3">
                    <p className="text-sm font-medium mb-2">Example Input:</p>
                    <div className="bg-muted p-3 rounded-md">
                      <p className="italic text-sm">"Cyberpunk city made of crystal."</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Example Output:</p>
                    <div className="bg-muted p-3 rounded-md font-mono text-sm overflow-x-auto">
                      <pre>{`{"subject": "Futuristic metropolis", "lighting": "Neon", "style": ["Cyberpunk", "Isometric"]}`}</pre>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          <section className="mb-24">
            <h2 className="text-2xl font-semibold mb-8 text-center">
              Capabilities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6 text-center border-border/50 shadow-lg shadow-foreground/5">
                <div className="flex justify-center mb-4">
                  <div className="p-3 rounded-full bg-primary/10">
                    <CheckCircle className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold mb-2">Strict Schema Validation</h3>
                <p className="text-sm text-muted-foreground">
                  Ensures integers are integers, not strings.
                </p>
              </Card>
              <Card className="p-6 text-center border-border/50 shadow-lg shadow-foreground/5">
                <div className="flex justify-center mb-4">
                  <div className="p-3 rounded-full bg-primary/10">
                    <Braces className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold mb-2">Nested Logic</h3>
                <p className="text-sm text-muted-foreground">
                  Handles complex lists and sub-objects (e.g., "A list of orders, each with a list of items").
                </p>
              </Card>
              <Card className="p-6 text-center border-border/50 shadow-lg shadow-foreground/5">
                <div className="flex justify-center mb-4">
                  <div className="p-3 rounded-full bg-primary/10">
                    <Globe className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold mb-2">Universal Translator</h3>
                <p className="text-sm text-muted-foreground">
                  Speak in English, French, or Broken Text - Get Standardized JSON.
                </p>
              </Card>
            </div>
          </section>

          <div className="text-center mt-20">
            <Link href="/">
              <Button size="lg" className="px-8 py-6 text-lg gap-2" data-testid="button-start-structuring">
                <Sparkles className="w-5 h-5" />
                Start Structuring Now
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
