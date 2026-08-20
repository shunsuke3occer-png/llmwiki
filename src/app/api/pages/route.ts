import { NextResponse } from "next/server";
import { listPages, getPageCount, listTopics } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || undefined;
  const topic = searchParams.get("topic") || undefined;
  const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);
  const offset = parseInt(searchParams.get("offset") || "0");

  try {
    if (searchParams.get("topics") === "true") {
      return NextResponse.json({ topics: listTopics() });
    }

    const pages = listPages(q, topic, limit, offset);
    const total = getPageCount(q, topic);

    return NextResponse.json({ pages, total });
  } catch (error) {
    console.error("List pages error:", error);
    return NextResponse.json(
      { error: "Failed to fetch pages" },
      { status: 500 }
    );
  }
}
