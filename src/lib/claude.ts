import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

interface WikiToolResult {
  action: "create" | "update";
  slug: string;
  title: string;
  topic: string;
  content: string;
  summary: string;
}

interface ExistingPageInfo {
  slug: string;
  title: string;
  topic: string;
}

const wikiTool: Anthropic.Tool = {
  name: "save_wiki_page",
  description: "Save or update a wiki page with the generated content",
  input_schema: {
    type: "object" as const,
    properties: {
      action: {
        type: "string",
        enum: ["create", "update"],
        description:
          "Whether to create a new page or update an existing one",
      },
      slug: {
        type: "string",
        description:
          "URL-friendly slug (lowercase, hyphens, no spaces). For updates, use the existing slug.",
      },
      title: {
        type: "string",
        description: "Human-readable page title",
      },
      topic: {
        type: "string",
        description: "Category/topic this page belongs to",
      },
      content: {
        type: "string",
        description: "Full wiki page content in Markdown format",
      },
      summary: {
        type: "string",
        description: "1-2 sentence summary of the page",
      },
    },
    required: ["action", "slug", "title", "topic", "content", "summary"],
  },
};

function buildSystemPrompt(
  existingPages: ExistingPageInfo[],
  existingContent?: string
): string {
  let prompt = `You are a wiki content generator. Given user input (text notes or article content from URLs), generate well-structured Markdown wiki pages organized by topic.

Guidelines:
- Write in a clear, encyclopedic tone
- Use proper Markdown: headings (##, ###), lists, bold, code blocks where appropriate
- If the input relates to an existing page, choose "update" and use that page's slug
- For updates, merge the new information into the existing content naturally
- Choose clear, descriptive titles
- Assign a topic category (e.g., "Programming", "Science", "History", "Technology")
- Generate a concise 1-2 sentence summary
- Write content in the same language as the input

Existing pages:
${JSON.stringify(existingPages, null, 2)}`;

  if (existingContent) {
    prompt += `\n\nExisting page content to update:\n${existingContent}`;
  }

  prompt += "\n\nUse the save_wiki_page tool to return your result.";

  return prompt;
}

export async function generateWikiPage(input: {
  text: string;
  existingPages: ExistingPageInfo[];
  existingContent?: string;
}): Promise<WikiToolResult> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: buildSystemPrompt(input.existingPages, input.existingContent),
    tools: [wikiTool],
    messages: [
      {
        role: "user",
        content: input.text,
      },
    ],
  });

  const toolBlock = response.content.find(
    (block) => block.type === "tool_use" && block.name === "save_wiki_page"
  );

  if (!toolBlock || toolBlock.type !== "tool_use") {
    throw new Error("Claude did not return a wiki page result");
  }

  return toolBlock.input as WikiToolResult;
}
