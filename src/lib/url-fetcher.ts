import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";

export async function extractContent(url: string): Promise<{
  title: string;
  content: string;
  excerpt: string;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; LLMWiki/1.0; +https://github.com/llmwiki)",
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch URL: ${res.status} ${res.statusText}`);
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("text/plain")) {
      throw new Error(`Unsupported content type: ${contentType}`);
    }

    const html = await res.text();
    const dom = new JSDOM(html, { url });
    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    if (article) {
      return {
        title: article.title || "Untitled",
        content: (article.textContent || "").trim(),
        excerpt: article.excerpt || (article.textContent || "").slice(0, 200).trim(),
      };
    }

    const body = dom.window.document.body;
    const text = body ? body.textContent?.trim() || "" : "";
    const docTitle = dom.window.document.title || url;

    return {
      title: docTitle,
      content: text,
      excerpt: text.slice(0, 200),
    };
  } finally {
    clearTimeout(timeout);
  }
}
