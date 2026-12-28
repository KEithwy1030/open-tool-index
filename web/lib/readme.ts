/** Public README transport and link policy. GitHub README content is untrusted. */
export const MAX_MARKDOWN_BYTES = 128 * 1024;
export const MAX_JSON_BYTES = 192 * 1024;
export const README_TIMEOUT_MS = 12000;

export interface ReadmeDocument {
  markdown: string;
  repo: string;
  branch: string | null;
  path: string;
  sourceUrl: string;
}

export type ReadmeErrorCode = "invalid-repo" | "rate-limit" | "not-found" | "network" | "too-large" | "invalid-response";
export class ReadmeError extends Error {
  readonly code: ReadmeErrorCode;
  constructor(code: ReadmeErrorCode, message: string) {
    super(message);
    this.name = "ReadmeError";
    this.code = code;
  }
}

export function validRepo(repo: unknown): repo is string {
  if (typeof repo !== "string") return false;
  const parts = repo.split("/");
  if (parts.length !== 2) return false;
  const [owner, name] = parts;
  return /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(owner)
    && !owner.includes("--")
    && /^[A-Za-z0-9_.-]{1,100}$/.test(name)
    && name !== "." && name !== "..";
}

function validBranch(branch: unknown): branch is string {
  return typeof branch === "string" && /^[A-Za-z0-9][A-Za-z0-9._/-]{0,199}$/.test(branch)
    && !branch.includes("..")
    && !branch.endsWith(".")
    && branch.split("/").every(part => part.length > 0 && !part.startsWith(".") && !part.endsWith(".lock"));
}

function cleanPath(path: unknown): path is string {
  return typeof path === "string" && path.length > 0 && path.length <= 1024
    && !/[\\\u0000-\u001f\u007f]/.test(path)
    && path.split("/").every(s => s.length > 0 && s !== "." && s !== ".." && !s.includes("%"));
}

function segmentsPath(path: string): string {
  return path.split("/").map(segment => encodeURIComponent(segment)).join("/");
}

export function repoUrl(repo: string): string | null {
  return validRepo(repo) ? `https://github.com/${segmentsPath(repo)}` : null;
}

export function readmeApiUrl(repo: string): string {
  if (!validRepo(repo)) throw new ReadmeError("invalid-repo", "This is not a valid public GitHub repository.");
  return `https://api.github.com/repos/${segmentsPath(repo)}/readme`;
}

function trustedBranch(htmlUrl: unknown, repo: string, path: string, defaultBranch?: string): string | null {
  if (typeof htmlUrl !== "string" || htmlUrl.length > 4096) return null;
  try {
    const u = new URL(htmlUrl);
    if (u.origin !== "https://github.com" || u.username || u.password || u.search || u.hash) return null;
    const decoded = decodeURIComponent(u.pathname);
    const prefix = "/" + repo + "/blob/";
    if (!decoded.toLowerCase().startsWith(prefix.toLowerCase()) || !decoded.endsWith("/" + path)) return null;
    const branch = decoded.slice(prefix.length, -(path.length + 1));
    if (!validBranch(branch)) return null;
    if (defaultBranch !== undefined && (!validBranch(defaultBranch) || branch !== defaultBranch)) return null;
    return branch;
  } catch {
    return null;
  }
}

function decodeMarkdown(content: string, expectedSize: number): string {
  // GitHub splits Base64 lines. Cap it before removing whitespace.
  if (content.length > Math.ceil(MAX_MARKDOWN_BYTES / 3) * 4 + 4096) {
    throw new ReadmeError("too-large", "README is too large to preview.");
  }
  const encoded = content.replace(/[\r\n]/g, "");
  if (encoded.length > Math.ceil(MAX_MARKDOWN_BYTES / 3) * 4) {
    throw new ReadmeError("too-large", "README is too large to preview.");
  }
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) {
    throw new ReadmeError("invalid-response", "GitHub returned an invalid README encoding.");
  }
  try {
    const raw = atob(encoded);
    if (raw.length > MAX_MARKDOWN_BYTES) throw new ReadmeError("too-large", "README is too large to preview.");
    if (raw.length !== expectedSize) throw new ReadmeError("invalid-response", "GitHub returned an incomplete README.");
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(raw, c => c.charCodeAt(0)));
  } catch (error) {
    if (error instanceof ReadmeError) throw error;
    throw new ReadmeError("invalid-response", "GitHub returned a README that is not valid UTF-8 text.");
  }
}

/** Validate the Contents API response without using download_url, html_url as navigation, or any arbitrary URL. */
export function parseReadmePayload(payload: unknown, repo: string, defaultBranch?: string): ReadmeDocument {
  const source = repoUrl(repo);
  if (!source) throw new ReadmeError("invalid-repo", "This is not a valid public GitHub repository.");
  if (!payload || typeof payload !== "object") throw new ReadmeError("invalid-response", "GitHub returned an unexpected README response.");
  const p = payload as Record<string, unknown>;
  if (typeof p.size === "number" && p.size > MAX_MARKDOWN_BYTES) throw new ReadmeError("too-large", "README is too large to preview.");
  if (p.type !== "file" || p.encoding !== "base64" || typeof p.content !== "string"
      || typeof p.size !== "number" || !Number.isSafeInteger(p.size) || p.size < 0 || !cleanPath(p.path)) {
    throw new ReadmeError("invalid-response", "GitHub did not return a supported text README.");
  }
  const branch = trustedBranch(p.html_url, repo, p.path, defaultBranch);
  const sourceUrl = branch ? `${source}/blob/${segmentsPath(branch)}/${segmentsPath(p.path)}` : source;
  return { markdown: decodeMarkdown(p.content, p.size), repo, branch, path: p.path, sourceUrl };
}

/** Keep only same-repository file references on a verified GitHub branch. */
export function safeReadmeHref(raw: unknown, doc: ReadmeDocument): string | undefined {
  if (typeof raw !== "string" || raw.length > 2048 || !raw || !validRepo(doc.repo) || !validBranch(doc.branch) || !cleanPath(doc.path)) return;
  // Prevent hidden characters, ambiguous encodings, backslash or scheme-relative URL interpretation.
  if (/[\u0000-\u0020\u007f\\]/.test(raw) || /%(?:00|0a|0d|2f|5c|25)/i.test(raw) || raw.startsWith("//")) return;
  const source = repoUrl(doc.repo)!;
  const branchPrefix = `${source}/blob/${segmentsPath(doc.branch)}/`;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) {
    // An absolute URL is accepted only if it is a same-project blob URL on the verified branch.
    try {
      const u = new URL(raw);
      if (u.origin !== "https://github.com" || u.username || u.password || u.search) return;
      const decoded = decodeURIComponent(u.pathname);
      const prefix = `/${doc.repo}/blob/${doc.branch}/`;
      if (decoded.slice(0, prefix.length).toLowerCase() !== prefix.toLowerCase()) return;
      const path = decoded.slice(prefix.length);
      if (!cleanPath(path)) return;
      return branchPrefix + segmentsPath(path) + u.hash;
    } catch { return; }
  }
  if (raw.startsWith("/") || raw.includes("?")) return;
  const hashIndex = raw.indexOf("#");
  const relative = hashIndex < 0 ? raw : raw.slice(0, hashIndex);
  const hash = hashIndex < 0 ? "" : raw.slice(hashIndex);
  let path = doc.path;
  if (relative) {
    const base = doc.path.split("/").slice(0, -1);
    for (const rawSegment of relative.split("/")) {
      let segment: string;
      try { segment = decodeURIComponent(rawSegment); } catch { return; }
      if (!segment || segment === ".") continue;
      if (segment === "..") {
        if (!base.length) return;
        base.pop();
      } else {
        if (!cleanPath(segment) || segment.includes("/")) return;
        base.push(segment);
      }
    }
    path = base.join("/");
  }
  if (!cleanPath(path)) return;
  // A same-repo fragment points at GitHub, not at unrelated IDs in the directory.
  return branchPrefix + segmentsPath(path) + hash;
}

/** Read no more than the JSON bound, even if the response omits Content-Length. */
async function boundedJson(response: Response): Promise<unknown> {
  const mime = response.headers.get("content-type")?.split(";")[0].trim();
  if (mime !== "application/json" && mime !== "application/vnd.github+json") {
    await response.body?.cancel().catch(() => {});
    throw new ReadmeError("invalid-response", "GitHub returned an unexpected content type.");
  }
  const length = response.headers.get("content-length");
  if (length !== null && Number(length) > MAX_JSON_BYTES) {
    await response.body?.cancel().catch(() => {});
    throw new ReadmeError("too-large", "README response is too large to preview.");
  }
  if (!response.body) throw new ReadmeError("invalid-response", "GitHub returned an empty README response.");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_JSON_BYTES) {
        await reader.cancel().catch(() => {});
        throw new ReadmeError("too-large", "README response is too large to preview.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new ReadmeError("invalid-response", "GitHub returned a malformed README response.");
  }
}

/** Browser-only public GET. No tokens, no credentials, no redirects, no external fetch targets. */
export async function fetchPublicReadme(repo: string, defaultBranch: string | undefined, signal: AbortSignal, fetcher: typeof fetch = fetch): Promise<ReadmeDocument> {
  const url = readmeApiUrl(repo);
  const response = await fetcher(url, {
    method: "GET",
    headers: { Accept: "application/vnd.github+json" },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
    cache: "no-store",
    signal,
  });
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    if (response.status === 403 || response.status === 429) throw new ReadmeError("rate-limit", "GitHub is limiting public README requests right now.");
    if (response.status === 404) throw new ReadmeError("not-found", "A public README could not be found.");
    throw new ReadmeError("network", "GitHub could not provide this README.");
  }
  return parseReadmePayload(await boundedJson(response), repo, defaultBranch);
}
