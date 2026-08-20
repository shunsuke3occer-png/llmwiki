import { notFound } from "next/navigation";
import Link from "next/link";
import { getPageBySlug } from "@/lib/db";
import { MarkdownView } from "@/components/markdown-view";

export default function WikiDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const page = getPageBySlug(params.slug);

  if (!page) {
    notFound();
  }

  return (
    <main className="px-4 pt-6 pb-24">
      <div className="max-w-lg mx-auto">
        <Link
          href="/wiki"
          className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:underline mb-4"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </Link>

        <article>
          <header className="mb-6">
            <span className="inline-block px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 mb-2">
              {page.topic}
            </span>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {page.title}
            </h1>
            {page.summary && (
              <p className="mt-2 text-gray-600 dark:text-gray-400 text-sm">
                {page.summary}
              </p>
            )}
            <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
              Updated:{" "}
              {new Date(page.updated_at + "Z").toLocaleDateString()}
            </p>
          </header>

          <MarkdownView content={page.content} />
        </article>
      </div>
    </main>
  );
}
