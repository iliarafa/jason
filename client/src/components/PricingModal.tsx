import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Zap, Crown, Loader2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PricingModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  message?: string;
  showTrigger?: boolean;
}

export default function PricingModal({ 
  open, 
  onOpenChange, 
  message,
  showTrigger = true 
}: PricingModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const { toast } = useToast();

  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;

  useEffect(() => {
    if (isOpen && isAvailable === null) {
      fetch("/api/founders-pass")
        .then(res => res.json())
        .then(data => {
          setIsAvailable(data.available);
        })
        .catch(() => {
          setIsAvailable(false);
        });
    }
  }, [isOpen, isAvailable]);

  const handleSubscribe = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create checkout session");
      }

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to start checkout. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const features = [
    { icon: Zap, text: "Unlimited Conversions" },
    { icon: Sparkles, text: "Midjourney Mode" },
    { icon: Crown, text: "Priority Processing" },
    { icon: Check, text: "Founder Status Badge" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {showTrigger && (
        <DialogTrigger asChild>
          <Button variant="default" className="gap-2" data-testid="button-upgrade">
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">Upgrade</span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md" aria-describedby="pricing-description">
        <DialogHeader>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">
              Limited Time
            </Badge>
          </div>
          <DialogTitle className="text-center text-2xl">
            Founder's Pass
          </DialogTitle>
        </DialogHeader>
        
        <p id="pricing-description" className="sr-only">
          Subscribe to Founder's Pass for unlimited conversions and exclusive features
        </p>
        
        {message && (
          <div className="flex items-center gap-2 p-3 bg-muted rounded-md text-sm" data-testid="text-usage-limit-message">
            <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span>{message}</span>
          </div>
        )}
        
        <div className="text-center py-4">
          <div className="flex items-baseline justify-center gap-2">
            <span className="text-4xl font-bold">$4.99</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          <div className="mt-1">
            <span className="text-sm text-muted-foreground line-through">$15/month</span>
            <Badge variant="outline" className="ml-2 text-xs">
              67% off
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-3">
            Lock in this price forever as a founding member
          </p>
        </div>

        <div className="space-y-3 py-4">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                <feature.icon className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm">{feature.text}</span>
            </div>
          ))}
        </div>

        <Button 
          className="w-full gap-2" 
          size="lg"
          onClick={handleSubscribe}
          disabled={isLoading || isAvailable === false}
          data-testid="button-subscribe"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Crown className="w-4 h-4" />
          )}
          {isLoading ? "Loading..." : isAvailable === false ? "Coming Soon" : "Become a Founder"}
        </Button>

        <p className="text-xs text-center text-muted-foreground mt-2">
          Secure payment powered by Stripe. Cancel anytime.
        </p>
      </DialogContent>
    </Dialog>
  );
}
