import { Code2, Sun, Moon, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import PricingModal from "./PricingModal";

export default function Header() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
  };

  return (
    <header className="h-16 border-b flex items-center justify-between gap-4 px-6">
      <Link href="/app">
        <div className="flex items-center gap-3 cursor-pointer hover-elevate active-elevate-2 rounded-md px-2 py-1 -ml-2">
          <div className="flex items-center justify-center w-9 h-9 rounded-md bg-primary text-primary-foreground">
            <Code2 className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-semibold">Speak JSON</h1>
        </div>
      </Link>
      <div className="flex items-center gap-2">
        <PricingModal />
        <Link href="/docs">
          <Button variant="ghost" className="gap-2" data-testid="link-docs">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Documentation</span>
          </Button>
        </Link>
        <Button
          size="icon"
          variant="ghost"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          data-testid="button-toggle-theme"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </Button>
      </div>
    </header>
  );
}
