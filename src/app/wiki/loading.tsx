import { LoadingSpinner } from "@/components/loading-spinner";

export default function Loading() {
  return (
    <main className="px-4 pt-6 pb-24">
      <div className="max-w-lg mx-auto flex justify-center py-12">
        <LoadingSpinner />
      </div>
    </main>
  );
}
