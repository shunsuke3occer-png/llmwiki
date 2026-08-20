import { InputForm } from "@/components/input-form";

export default function Home() {
  return (
    <main className="px-4 pt-6 pb-24">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
          LLM Wiki
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Paste text or a URL to generate a wiki page
        </p>
        <InputForm />
      </div>
    </main>
  );
}
