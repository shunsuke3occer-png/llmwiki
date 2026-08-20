"use client";

import { useEffect, useState, useCallback } from "react";
import { SearchBar } from "./search-bar";
import { PageCard } from "./page-card";
import { LoadingSpinner } from "./loading-spinner";
import type { Page } from "@/types";

export function PageList() {
  const [pages, setPages] = useState<Page[]>([]);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (topic) params.set("topic", topic);
      const res = await fetch(`/api/pages?${params}`);
      const data = await res.json();
      setPages(data.pages);
      setTotal(data.total);
    } catch {
      console.error("Failed to fetch pages");
    } finally {
      setLoading(false);
    }
  }, [query, topic]);

  const fetchTopics = useCallback(async () => {
    try {
      const res = await fetch("/api/pages?topics=true");
      const data = await res.json();
      setTopics(data.topics || []);
    } catch {
      console.error("Failed to fetch topics");
    }
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  return (
    <div className="space-y-4">
      <SearchBar value={query} onChange={setQuery} />

      {topics.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          <button
            onClick={() => setTopic("")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              !topic
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
            }`}
          >
            All
          </button>
          {topics.map((t) => (
            <button
              key={t}
              onClick={() => setTopic(topic === t ? "" : t)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                topic === t
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : pages.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          {query || topic ? (
            <p>No pages found. Try a different search.</p>
          ) : (
            <p>
              No wiki pages yet.
              <br />
              Go to Generate to create your first page.
            </p>
          )}
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {total} page{total !== 1 ? "s" : ""}
          </p>
          <div className="grid gap-3">
            {pages.map((page) => (
              <PageCard key={page.id} page={page} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
