"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ARTICLE_STATUS_LABELS, ARTICLE_STATUSES } from "@/lib/constants";
import type { ArticleStatus } from "@prisma/client";

type ArticleVersion = {
  id: string;
  contentSnapshot: string;
  editedBy: string | null;
  editedAt: string;
};

type Article = {
  id: string;
  headline: string;
  subHeadline: string;
  byline: string;
  content: string;
  status: ArticleStatus;
  aiTokenUsage: number | null;
  createdAt: string;
  updatedAt: string;
  versions: ArticleVersion[];
};

function contentToBody(content: string): string {
  const lines = content.split("\n");
  // content = headline\nsubHeadline\nbyline\n\nbody
  if (lines.length <= 4) return "";
  return lines.slice(4).join("\n");
}

function bodyToContent(headline: string, subHeadline: string, byline: string, body: string): string {
  return [headline, subHeadline, byline, "", body].join("\n");
}

export default function EditorArticlePage() {
  const params = useParams();
  const id = params?.id as string | undefined;
  const [article, setArticle] = useState<Article | null>(null);
  const [headline, setHeadline] = useState("");
  const [subHeadline, setSubHeadline] = useState("");
  const [byline, setByline] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<ArticleStatus>("Draft");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [expandedVersionId, setExpandedVersionId] = useState<string | null>(null);

  const loadArticle = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/articles/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load article");
      const a: Article = data.article;
      setArticle(a);
      const parts = a.content.split("\n");
      setHeadline(parts[0] ?? "");
      setSubHeadline(parts[1] ?? "");
      setByline(parts[2] ?? "");
      setBody(contentToBody(a.content));
      setStatus(a.status);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!id || !article) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const content = bodyToContent(headline, subHeadline, byline, body);
      const res = await fetch(`/api/articles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline,
          subHeadline,
          byline,
          content,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setArticle({
        ...article,
        headline: data.article.headline,
        subHeadline: data.article.subHeadline,
        byline: data.article.byline,
        content: data.article.content,
        status: data.article.status,
        updatedAt: data.article.updatedAt,
        versions: article.versions,
      });
      setSaved(true);
      // Refetch article so version history shows the new snapshot (Phase 3).
      const refetch = await fetch(`/api/articles/${id}`);
      const refetchData = await refetch.json();
      if (refetch.ok && refetchData.article?.versions) {
        setArticle((prev) => (prev ? { ...prev, versions: refetchData.article.versions } : prev));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-500">Loading…</p>
      </div>
    );
  }

  if (error && !article) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 px-4 py-10">
        <div className="mx-auto max-w-2xl">
          <p className="text-amber-600 dark:text-amber-400">{error}</p>
          <Link href="/editor" className="mt-4 inline-block text-blue-600 dark:text-blue-400 hover:underline">
            ← Back to Editor
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/editor" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
              ← Editor
            </Link>
            <h1 className="text-2xl font-bold tracking-tight mt-1">Edit Article</h1>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-amber-800 dark:text-amber-200">
            {error}
          </div>
        )}
        {saved && (
          <div className="mb-6 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 p-4 text-green-800 dark:text-green-200">
            Article saved. Version snapshot stored if content changed.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100"
              >
                {ARTICLE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {ARTICLE_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Headline
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Sub-headline
              </label>
              <input
                type="text"
                value={subHeadline}
                onChange={(e) => setSubHeadline(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Byline
              </label>
              <input
                type="text"
                value={byline}
                onChange={(e) => setByline(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Body
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={12}
                className="w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>

        {article && article.versions.length > 0 && (
          <section className="mt-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300 mb-4">
              Version history
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
              Each entry is the full article content as it was before the next edit. Expand to see the full snapshot.
            </p>
            <ul className="space-y-4">
              {article.versions.map((v) => {
                const isExpanded = expandedVersionId === v.id;
                const isLong = v.contentSnapshot.length > 500;
                return (
                  <li key={v.id} className="border-l-2 border-zinc-200 dark:border-zinc-700 pl-4">
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {new Date(v.editedAt).toLocaleString()}
                      {v.editedBy ? ` · ${v.editedBy}` : ""}
                    </p>
                    <pre className={`mt-1 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300 overflow-y-auto rounded bg-zinc-100 dark:bg-zinc-800/50 p-3 ${isExpanded ? "max-h-none" : "max-h-40"}`}>
                      {isExpanded ? v.contentSnapshot : v.contentSnapshot.slice(0, 500)}
                      {!isExpanded && isLong ? "…" : ""}
                    </pre>
                    {isLong && (
                      <button
                        type="button"
                        onClick={() => setExpandedVersionId(isExpanded ? null : v.id)}
                        className="mt-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {isExpanded ? "Show less" : "Show full snapshot"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
