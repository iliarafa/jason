import { Link } from "wouter";
import { ArrowLeft, Sparkles, AlertTriangle, Workflow, Layers, Braces, Database, Palette, CheckCircle, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Documentation() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-background">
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

          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold tracking-tight mb-3" data-testid="text-page-title">
              Speak JSON
            </h1>
            <p className="text-gray-600 dark:text-muted-foreground text-lg" data-testid="text-subtitle">
              The Bridge Between Human Chaos and Machine Order.
            </p>
          </div>

          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-[#7be382]" />
              <h2 className="text-xl font-semibold">Why Structure Matters</h2>
            </div>
            <div className="bg-white dark:bg-card rounded-xl shadow-sm p-6">
              <p className="text-gray-600 dark:text-muted-foreground leading-relaxed" data-testid="text-problem">
                If you are building AI apps, 'chatty' answers are bugs. A paragraph of text cannot be piped into an API, a CRM, or a database. You need zero-ambiguity data. Speak JSON forces Large Language Models to abandon the 'waffle' and output validated schemas every time.
              </p>
            </div>
          </section>

          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Workflow className="w-5 h-5 text-[#7be382]" />
              <h2 className="text-xl font-semibold">The Workflow</h2>
            </div>
            <div className="bg-white dark:bg-card rounded-xl shadow-sm p-6">
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#7be382] text-white flex items-center justify-center font-semibold text-sm">1</div>
                  <div>
                    <h3 className="font-medium mb-1">Input Chaos</h3>
                    <p className="text-gray-600 dark:text-muted-foreground">You speak natural language—messy, vague, or complex.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#7be382] text-white flex items-center justify-center font-semibold text-sm">2</div>
                  <div>
                    <h3 className="font-medium mb-1">Translation Layer</h3>
                    <p className="text-gray-600 dark:text-muted-foreground">Our engine identifies intent and forces a strict schema structure.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#7be382] text-white flex items-center justify-center font-semibold text-sm">3</div>
                  <div>
                    <h3 className="font-medium mb-1">Machine Order</h3>
                    <p className="text-gray-600 dark:text-muted-foreground">You receive a validated JSON object ready for code execution.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Layers className="w-5 h-5 text-[#7be382]" />
              <h2 className="text-xl font-semibold">Two Powerful Modes</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Database className="w-5 h-5 text-[#7be382]" />
                  <h3 className="font-semibold">Mode A: For Developers</h3>
                </div>
                <p className="text-gray-600 dark:text-muted-foreground mb-4">
                  Turn messy text into API-ready code for CRMs and automation.
                </p>
                <div className="bg-gray-100 dark:bg-muted rounded-lg p-4 font-mono text-sm overflow-x-auto">
                  <pre>{`{"ticket": "bug", "priority": "high"}`}</pre>
                </div>
              </div>
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Palette className="w-5 h-5 text-[#7be382]" />
                  <h3 className="font-semibold">Mode B: For Artists</h3>
                </div>
                <p className="text-gray-600 dark:text-muted-foreground mb-4">
                  Turn ideas into professional prompt engineering (Midjourney/DALL-E).
                </p>
                <div className="bg-gray-100 dark:bg-muted rounded-lg p-4 font-mono text-sm overflow-x-auto">
                  <pre>{`{"subject": "Cyberpunk city", "lighting": "Neon"}`}</pre>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-16">
            <div className="flex items-center gap-2 mb-4">
              <Braces className="w-5 h-5 text-[#7be382]" />
              <h2 className="text-xl font-semibold">Capabilities</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-5">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-[#7be382]" />
                  <h3 className="font-medium">Strict Schema</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-muted-foreground">
                  Ensures integers are integers, not strings.
                </p>
              </div>
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Braces className="w-4 h-4 text-[#7be382]" />
                  <h3 className="font-medium">Nested Logic</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-muted-foreground">
                  Handles complex lists and sub-objects.
                </p>
              </div>
              <div className="bg-white dark:bg-card rounded-xl shadow-sm p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="w-4 h-4 text-[#7be382]" />
                  <h3 className="font-medium">Universal Translator</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-muted-foreground">
                  Works with broken English or any language.
                </p>
              </div>
            </div>
          </section>

          <div className="text-center">
            <Link href="/">
              <Button 
                size="lg" 
                className="px-10 py-6 text-lg gap-2 bg-[#7be382] hover:bg-[#6bd372] text-white" 
                data-testid="button-start-structuring"
              >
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
