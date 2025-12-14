import { Link } from "wouter";
import logoUrl from "@assets/Gemini_Generated_Image_2xk6nm2xk6nm2xk6_1765747550807.png";

import Gemini_Generated_Image_2xk6nm2xk6nm2xk6 from "@assets/Gemini_Generated_Image_2xk6nm2xk6nm2xk6.png";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-8">
        <img 
          src={Gemini_Generated_Image_2xk6nm2xk6nm2xk6} 
          alt="SpeakJSON Logo" 
          className="w-48 h-48 object-contain"
          data-testid="img-logo"
        />
        <Link href="/app">
          <span 
            className="text-4xl font-bold tracking-tight cursor-pointer hover-elevate active-elevate-2 px-6 py-3 rounded-lg transition-colors"
            data-testid="link-speakjson"
          >
            SpeakJSON
          </span>
        </Link>
      </div>
    </div>
  );
}
