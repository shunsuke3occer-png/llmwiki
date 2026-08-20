import Link from "next/link";

export default function NotFound() {
  return (
    <main className="px-4 pt-6 pb-24">
      <div className="max-w-lg mx-auto text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          404
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Page not found
        </p>
        <Link
          href="/wiki"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          Back to Wiki
        </Link>
      </div>
    </main>
  );
}
