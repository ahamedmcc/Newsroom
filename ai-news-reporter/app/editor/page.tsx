"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ARTICLE_STATUS_LABELS } from "@/lib/constants";
import type { ArticleStatus } from "@prisma/client";

type ArticleListItem = {
  id: string;
  headline: string;
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
};

export default function EditorListPage() {
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchArticles() {
      try {
        const res = await fetch("/api/articles");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load articles");
        if (!cancelled) setArticles(data.articles ?? []);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchArticles();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Editor</h1>
            <p className="text-zinc-600 dark:text-zinc-400 mt-1">
              Manage articles and workflow status.
            </p>
          </div>
          <Link
            href="/reporter"
            className="rounded-lg border border-zinc-300 dark:border-zinc-600 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            New Article
          </Link>
        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-amber-800 dark:text-amber-200">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-zinc-500 dark:text-zinc-400">Loading articles…</p>
        ) : articles.length === 0 ? (
          <p className="text-zinc-500 dark:text-zinc-400">No articles yet. Create one from the Reporter.</p>
        ) : (
          <ul className="space-y-3">
            {articles.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/editor/${a.id}`}
                  className="block rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm hover:border-blue-400 dark:hover:border-blue-600"
                >
                  <h2 className="font-semibold leading-tight">{a.headline}</h2>
                  <div className="mt-2 flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
                    <span className="rounded bg-zinc-200 dark:bg-zinc-700 px-2 py-0.5">
                      {ARTICLE_STATUS_LABELS[a.status]}
                    </span>
                    <span>Updated {new Date(a.updatedAt).toLocaleDateString()}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8">
          <Link href="/" className="text-blue-600 dark:text-blue-400 hover:underline">
            ← Home
          </Link>
        </p>
      </div>
    </div>
  );
}
