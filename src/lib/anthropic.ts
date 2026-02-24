import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

interface GeneratedStep {
  step_number: number;
  title: string;
  description: string;
  youtube_search_query: string;
}

interface GenerateStepsResult {
  summary: string;
  steps: GeneratedStep[];
}

export async function generateSteps(
  idea: string,
  title: string
): Promise<GenerateStepsResult> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: `You are an AI learning assistant. Given a project idea, break it down into 8-12 sequential learning steps. Each step should be a specific, actionable task that builds on the previous ones. For each step, provide a YouTube search query that would find a relevant tutorial.

Respond with valid JSON only, no markdown formatting or code blocks. Use this exact structure:
{
  "summary": "A brief 1-2 sentence summary of the project and what the learner will build.",
  "steps": [
    {
      "step_number": 1,
      "title": "Step title",
      "description": "Detailed description of what to do in this step (2-3 sentences).",
      "youtube_search_query": "specific youtube search query for tutorial"
    }
  ]
}`,
    messages: [
      {
        role: "user",
        content: `Project title: ${title}\n\nProject idea: ${idea}\n\nBreak this down into 8-12 sequential learning steps with YouTube search queries for each.`,
      },
    ],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }

  const parsed = JSON.parse(textBlock.text) as GenerateStepsResult;

  if (!parsed.summary || !Array.isArray(parsed.steps) || parsed.steps.length === 0) {
    throw new Error("Invalid response structure from Claude");
  }

  return parsed;
}

export function getHelpStream(
  stepTitle: string,
  stepDescription: string,
  projectIdea: string,
  messages: { role: "user" | "assistant"; content: string }[]
) {
  return anthropic.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    system: `You are a helpful coding tutor. The student is working on a project and needs help with a specific step. Be concise, practical, and encouraging. Use code examples when helpful.

Project context: ${projectIdea}
Current step: ${stepTitle}
Step details: ${stepDescription}`,
    messages,
  });
}
