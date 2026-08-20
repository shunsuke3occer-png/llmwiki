import { PageList } from "@/components/page-list";

export default function WikiPage() {
  return (
    <main className="px-4 pt-6 pb-24">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Wiki Pages
        </h1>
        <PageList />
      </div>
    </main>
  );
}
