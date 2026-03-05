import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-zinc-950">
      <main className="flex max-w-2xl flex-col items-center gap-8 px-6 py-16 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          AI News Reporter
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          Generate news articles in The Daily Star editorial format.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/reporter"
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
          >
            Go to Article Generator
          </Link>
          <Link
            href="/editor"
            className="rounded-lg border border-zinc-300 dark:border-zinc-600 px-6 py-3 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Editor
          </Link>
        </div>
      </main>
    </div>
  );
}
