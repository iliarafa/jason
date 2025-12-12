import ExamplePrompts from "../ExamplePrompts";

export default function ExamplePromptsExample() {
  return (
    <ExamplePrompts onSelect={(prompt) => console.log("Selected:", prompt)} />
  );
}
