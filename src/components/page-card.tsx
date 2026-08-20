import Link from "next/link";
import type { Page } from "@/types";

export function PageCard({ page }: { page: Page }) {
  return (
    <Link
      href={`/wiki/${page.slug}`}
      className="block p-4 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 bg-white dark:bg-gray-900 transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2">
          {page.title}
        </h3>
      </div>
      <span className="inline-block mt-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
        {page.topic}
      </span>
      {page.summary && (
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
          {page.summary}
        </p>
      )}
      <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
        {new Date(page.updated_at + "Z").toLocaleDateString()}
      </p>
    </Link>
  );
}
