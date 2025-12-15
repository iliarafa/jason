import { Link } from "wouter";
import logoUrl from "@assets/Gemini_Generated_Image_2xk6nm2xk6nm2xk6_1765747550807.png";
import "./Landing.css";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfcfc]">
      <div className="flex flex-col items-center gap-8">
        <img 
          src={logoUrl} 
          alt="SpeakJSON Logo" 
          className="w-32 h-32 sm:w-48 sm:h-48 object-contain"
          data-testid="img-logo"
        />
        <div className="flex items-baseline gap-3">
          <Link href="/app">
            <span 
              className="text-2xl sm:text-4xl font-bold tracking-tight cursor-pointer text-gray-900 green-shuffle"
              data-testid="link-speakjson"
            >JASON</span>
          </Link>
          <span className="text-sm sm:text-base text-gray-500" data-testid="text-tagline">
            your assistant director
          </span>
        </div>
      </div>
    </div>
  );
}
