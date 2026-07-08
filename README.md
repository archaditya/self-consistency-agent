# AI Engineering CLI Agent

This project contains a Node.js command-line script that sends a user question to multiple AI models and then asks a validator model to synthesize the results into a final answer.

## What the script does

- Prompts the user for a question in the terminal.
- Sends the conversation to:
  - OpenAI GPT-4 Turbo
  - Anthropic Claude Opus
  - OpenAI GPT-5.5
- Combines the outputs using a validator prompt and prints the final response.

## Requirements

Install the dependencies:

```bash
npm install openai @anthropic-ai/sdk
```

Set the required environment variables before running the script:

```bash
export OPENAI_API_KEY=your_openai_api_key
export ANTHROPIC_API_KEY=your_anthropic_api_key
```

On Windows PowerShell:

```powershell
$env:OPENAI_API_KEY="your_openai_api_key"
$env:ANTHROPIC_API_KEY="your_anthropic_api_key"
```

## Run the script

```bash
node agent.js
```

## Notes

- The script is intentionally designed for coding and engineering-related questions.
- The validator step is meant to compare multiple model outputs and return a more reliable final answer.
- If API credentials are missing, the script exits with a clear error message.
