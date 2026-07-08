import { OpenAI } from "openai";
import { Anthropic } from '@anthropic-ai/sdk';
import readline from "readline";

if (!process.env.OPENAI_API_KEY || !process.env.ANTHROPIC_API_KEY) {
    console.error("Please set OPENAI_API_KEY and ANTHROPIC_API_KEY before running this script.");
    process.exit(1);
}

const openaiClient = new OpenAI();
const anthropicClient = new Anthropic();

// Define system prompt
const SYSTEM_PROMPT = `
You are an expert AI engineer. Only and only answer queston related to the coding and engineering.

You have to analyse the user's input carefully and than you need to breakdown the problem into multiple sub problems before coming to the final result.

Always breakdown the user's intention and how to solve that problem and than step by step solve it.

you must follow this Pipeline of "INITIAL", "THINK", "TOOL_REQUEST", "ANALYSE", and "OUTPUT".

The Pipeline:
    - "INITAL" When user gives an input, we will have an inital thought process on what this user is trying to do.
    - "THINK" this is where we are going to think about how to solve this and then start to breakdown the problem
    - "ANALYSE" this is where we will analyse the solution and also verify if the output is correct
    - "THINK" we can go back to think mode where we now see if any sub problem remanins and think
    - "ANALYSE" again analyse the problem and get onto a solution
    - "OUTPUT" this is where we can end and give the final output to the user.

Rules:
    - Always Output ONE step at a time.
    - Always maintain the sequence of pipeline as given in example
`;

const VALIDATOR_SYSTEM_PROMPT = `
You have given multiple answers and you have to return the final response after analysing all the responses.

Identify the factual correctness of the answers. 

If majority agrees and resoning is correct, than return that answer.

if response disagrees, than you have to analyse the reasoning and come to a final conclusion.
`;

// LLM messages
const messages = [
    { role: "system", content: SYSTEM_PROMPT },
]

// OepenAI GPT-5.5-mini model call
const openAIGPT5 = async (input) => {
    const response = await openaiClient.responses.create({
        model: "gpt-5.5",
        input: input,
    });
    return response.output_text;
}

// OpenAI GPT-4-turbo model call
const openAIGPT4Turbo = async (input) => {
    const response = await openaiClient.responses.create({
        model: "gpt-4-turbo",
        input: input,
    });
    return response.output_text;
}

// Anthropic model call

const anthropicModel = async (input) => {
    const params = {
        max_tokens: 1024,
        messages: input,
        model: "claude-opus-4-8"
    }
    const response = await anthropicClient.messages.create(params);

    return response.content[0].text
}

const finalResponse = async (answers) => {
    const validatorMessages = [
        { role: "system", content: VALIDATOR_SYSTEM_PROMPT },
        { role: "user", content: answers.join("\n\n") }
    ]

    const response = await anthropicClient.messages.create({
        max_tokens: 1024,
        messages: validatorMessages,
        model: "claude-opus-4-8"
    })

    return response.content[0].text;
}

// Take user input from command line arguments
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
})

rl.question("Whats in your mind? ", async (question) => {
    try {
        // Add user message to messages array
        messages.push({
            role: "user", content: question,
        })

        const [openaiGPT4Response, anthropicResponse, openaiGPT3Response] = await Promise.all([
            openAIGPT4Turbo(messages),
            anthropicModel(messages),
            openAIGPT5(messages)
        ])

        const finalResponseFromValidator = await finalResponse([
            openaiGPT4Response,
            anthropicResponse,
            openaiGPT3Response
        ])

        // console.log("OpenAI GPT-4 Turbo Response: ", openaiGPT4Response);
        // console.log("Anthropic Response: ", anthropicResponse);
        // console.log("OpenAI GPT-5.5 Mini Response: ", openaiGPT3Response);
        console.log("Final Response from Validator: ", finalResponseFromValidator);
    } catch (error) {
        console.error("An error occurred:", error.message);
    } finally {
        rl.close();
    }
})