import { NextResponse } from "next/server";
import { generateWikiPage } from "@/lib/claude";
import { upsertPage, listPages, getPageBySlug, logInput } from "@/lib/db";
import { extractContent } from "@/lib/url-fetcher";
import type { GenerateRequest, GenerateResponse } from "@/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GenerateRequest;

    if (!body.content?.trim()) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    if (body.type !== "text" && body.type !== "url") {
      return NextResponse.json(
        { error: "Type must be 'text' or 'url'" },
        { status: 400 }
      );
    }

    let inputText = body.content.trim();
    let extracted: string | undefined;

    if (body.type === "url") {
      try {
        new URL(inputText);
      } catch {
        return NextResponse.json(
          { error: "Invalid URL format" },
          { status: 400 }
        );
      }

      const article = await extractContent(inputText);
      extracted = article.content;
      inputText = `Title: ${article.title}\n\nContent:\n${article.content}`;
    }

    const existingPages = listPages(undefined, undefined, 200, 0).map((p) => ({
      slug: p.slug,
      title: p.title,
      topic: p.topic,
    }));

    const result = await generateWikiPage({
      text: inputText,
      existingPages,
    });

    if (result.action === "update") {
      const existing = getPageBySlug(result.slug);
      if (existing) {
        const updatedResult = await generateWikiPage({
          text: inputText,
          existingPages,
          existingContent: existing.content,
        });
        Object.assign(result, updatedResult);
      }
    }

    const page = upsertPage({
      slug: result.slug,
      title: result.title,
      topic: result.topic,
      content: result.content,
      summary: result.summary,
    });

    logInput({
      type: body.type,
      raw_input: body.content,
      extracted,
      page_id: page.id,
    });

    const response: GenerateResponse = {
      page,
      action: result.action === "update" ? "updated" : "created",
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
