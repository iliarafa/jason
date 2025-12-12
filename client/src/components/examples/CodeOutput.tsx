import CodeOutput from "../CodeOutput";

const sampleOutput = `{
    "identity": "an elite weatherman who is also a car enthusiast",
    "task": "check weekend weather and report",
    "objective": "we want to know if we need to change to snow tyres",
    "specifications": "avoid the Weather Channel",
    "response_format": "tv weather report"
}`;

export default function CodeOutputExample() {
  return <CodeOutput code={sampleOutput} />;
}
