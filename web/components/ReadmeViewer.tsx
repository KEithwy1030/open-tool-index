"use client";

import { useEffect, useState } from "react";
import Button from "./Button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import {
  fetchPublicReadme, ReadmeError, README_TIMEOUT_MS, repoUrl, safeReadmeHref,
  type ReadmeDocument,
} from "../lib/readme";

type ReadmeState =
  | { key: string; status: "loading" }
  | { key: string; status: "ready"; document: ReadmeDocument }
  | { key: string; status: "error"; message: string };

/** Shared sanitized Markdown renderer; kept separate for regression tests. */
export function ReadmeMarkdown({ document }: { document: ReadmeDocument }) {
  return (
    <ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}
      urlTransform={(url, key) => key === "href" ? safeReadmeHref(url, document) ?? "" : ""}
      components={{
        h1: ({ children }) => <h3>{children}</h3>,
        h2: ({ children }) => <h4>{children}</h4>,
        h3: ({ children }) => <h5>{children}</h5>,
        h4: ({ children }) => <h6>{children}</h6>,
        h5: ({ children }) => <h6>{children}</h6>,
        h6: ({ children }) => <h6>{children}</h6>,
        a: ({ href, children }) => href
          ? <a href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="underline underline-offset-4 focus-visible:outline focus-visible:outline-2">{children}</a>
          : <span>{children}</span>,
        img: ({ alt }) => <span className="text-sm italic opacity-70">[Image omitted{alt ? `: ${alt}` : ""}]</span>,
        input: ({ checked }) => <input type="checkbox" disabled checked={Boolean(checked)} aria-label="README task item" />,
      }}>
      {document.markdown}
    </ReactMarkdown>
  );
}

/** The source is third-party text, never an instruction or runnable content. */
export default function ReadmeViewer({ repo, defaultBranch }: { repo: string; defaultBranch?: string }) {
  const key = repo + "\n" + (defaultBranch ?? "");
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<ReadmeState>({ key, status: "loading" });
  const active: ReadmeState = state.key === key ? state : { key, status: "loading" };
  const fallback = repoUrl(repo);
  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, README_TIMEOUT_MS);
    setState({ key, status: "loading" });
    fetchPublicReadme(repo, defaultBranch, controller.signal)
      .then(document => {
        if (!disposed) setState({ key, status: "ready", document });
      })
      .catch((error: unknown) => {
        if (disposed) return;
        const message = timedOut
          ? "The GitHub README request timed out."
          : error instanceof ReadmeError ? error.message : "GitHub is unavailable or this request was blocked.";
        setState({ key, status: "error", message });
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [repo, defaultBranch, key, retry]);

  const sourceLink = active.status === "ready" ? active.document.sourceUrl : fallback;
  return (
    <section aria-labelledby="readme-heading" className="mt-12 border-t border-current/20 pt-8">
      <p className="mb-2 text-xs font-medium uppercase tracking-widest opacity-70">From the source</p>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="readme-heading" className="font-serif text-3xl leading-tight">Repository README</h2>
        {sourceLink && (
          <a href={sourceLink} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"
             className="text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
            Open official GitHub source →
          </a>
        )}
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed opacity-80">
        Fetched directly from the public GitHub API when this page opens. GitHub may log the request.
        This is untrusted third-party content; external images and non-repository links are disabled.
        Commands and instructions are displayed as text only.
      </p>
      <div className="mt-6 rounded-sm border border-current/20 p-5 sm:p-8" aria-busy={active.status === "loading"}>
        {active.status === "loading" && (
          <p role="status" className="text-sm opacity-80">Loading public README from GitHub…</p>
        )}
        {active.status === "error" && (
          <div role="status" className="space-y-3">
            <p className="font-medium">{active.message}</p>
            {sourceLink && <p className="text-sm opacity-80">Use the official source link above to check the repository directly.</p>}
            {fallback && <Button variant="outline" onClick={() => setRetry(attempt => attempt + 1)}>Retry README</Button>}
          </div>
        )}
        {active.status === "ready" && (
          <div className="min-w-0 break-words text-sm leading-relaxed sm:text-base
            [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:font-serif [&_h1]:text-3xl
            [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:font-serif [&_h2]:text-2xl
            [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-serif [&_h3]:text-xl
            [&_h4]:my-4 [&_h4]:font-semibold [&_h5]:my-3 [&_h5]:font-medium [&_h6]:my-3 [&_h6]:font-medium [&_p]:my-4
            [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6
            [&_blockquote]:my-5 [&_blockquote]:border-l-2 [&_blockquote]:border-current/30 [&_blockquote]:pl-4
            [&_pre]:my-4 [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:whitespace-pre-wrap [&_pre]:rounded-sm [&_pre]:bg-current/5 [&_pre]:p-4
            [&_code]:font-mono [&_code]:text-sm [&_hr]:my-6 [&_hr]:border-current/20
            [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_table]:border-collapse
            [&_th]:border [&_th]:border-current/20 [&_th]:p-2 [&_td]:border [&_td]:border-current/20 [&_td]:p-2">
            {active.document.markdown ? (
              <ReadmeMarkdown document={active.document} />
            ) : <p className="text-sm opacity-80">The public README is empty.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
