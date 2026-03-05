"use client";

import { useState } from "react";
import Link from "next/link";

type GeneratedArticle = {
  id: string;
  headline: string;
  subHeadline: string;
  byline: string;
  body: string;
  status: string;
  aiTokenUsage: number | null;
};

export default function ReporterPage() {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [keyFacts, setKeyFacts] = useState("");
  const [quotes, setQuotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [article, setArticle] = useState<GeneratedArticle | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setArticle(null);
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          location,
          eventDate,
          keyFacts,
          quotes: quotes || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || (Array.isArray(data.violations) ? data.violations.join(". ") : null) || "Generation failed";
        setError(msg);
        if (data.article) setArticle(data.article);
        return;
      }
      setArticle(data.article);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">AI News Reporter</h1>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1">
            Generate articles in Daily Star format. Fill the form and generate.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Event Title *
            </label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. City Council Approves New Park"
            />
          </div>
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Location *
            </label>
            <input
              id="location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. Dhaka"
            />
          </div>
          <div>
            <label htmlFor="eventDate" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Event Date *
            </label>
            <input
              id="eventDate"
              type="text"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. February 22, 2026"
            />
          </div>
          <div>
            <label htmlFor="keyFacts" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Key Facts *
            </label>
            <textarea
              id="keyFacts"
              required
              rows={4}
              value={keyFacts}
              onChange={(e) => setKeyFacts(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Who, what, when, where, and key details..."
            />
          </div>
          <div>
            <label htmlFor="quotes" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Quotes (optional)
            </label>
            <textarea
              id="quotes"
              rows={2}
              value={quotes}
              onChange={(e) => setQuotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-3 py-2 text-zinc-900 dark:text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder='e.g. "This is a milestone," said the mayor.'
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Generating…" : "Generate Article"}
          </button>
        </form>

        {error && (
          <div className="mt-6 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-amber-800 dark:text-amber-200">
            <strong>Error:</strong> {error}
          </div>
        )}

        {article && (
          <article className="mt-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-zinc-500 dark:text-zinc-400 mb-4">Generated Article</h2>
            <h3 className="text-xl font-bold leading-tight">{article.headline}</h3>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400 font-medium">{article.subHeadline}</p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">{article.byline}</p>
            <div className="mt-4 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">{article.body}</div>
            <footer className="mt-4 flex flex-wrap items-center gap-4 text-sm text-zinc-500 dark:text-zinc-500">
              <span>Status: {article.status}</span>
              {article.aiTokenUsage != null && <span>Tokens: {article.aiTokenUsage}</span>}
              <Link
                href={`/editor/${article.id}`}
                className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                Edit in Editor →
              </Link>
            </footer>
          </article>
        )}
      </div>
    </div>
  );
}
