import CodeOutput from "../CodeOutput";

const sampleOutput = `{
    "task": "create_function",
    "function_name": "validate_user",
    "description": "Validates user email and password with specific requirements",
    "parameters": {
        "email": {
            "type": "string",
            "required": True,
            "validation": "email_format"
        },
        "password": {
            "type": "string",
            "required": True,
            "min_length": 8,
            "validation": ["contains_number"]
        }
    },
    "returns": {
        "type": "dict",
        "fields": {
            "valid": "bool",
            "errors": "list[str]"
        }
    },
    "error_handling": {
        "invalid_email": "Return validation error message",
        "weak_password": "Return specific requirement failures"
    }
}`;

export default function CodeOutputExample() {
  return <CodeOutput code={sampleOutput} />;
}
