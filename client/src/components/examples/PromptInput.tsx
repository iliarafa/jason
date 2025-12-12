import { useState } from "react";
import PromptInput from "../PromptInput";

export default function PromptInputExample() {
  const [value, setValue] = useState("I want a function that takes a user's name and age, validates the age is between 0 and 120, and returns a greeting message");
  const [isLoading, setIsLoading] = useState(false);

  const handleConvert = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  return (
    <PromptInput
      value={value}
      onChange={setValue}
      onConvert={handleConvert}
      isLoading={isLoading}
    />
  );
}
