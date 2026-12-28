import catalogData from '../data/catalog.json';
import metadataData from '../data/github-metadata.json';

export type Entry = {
  id: string; name: string; category: string; url: string; source: string;
  summary: string; tags: string[]; interfaces: string[]; kind: string;
  pricing: string; license: string; checked: string; verification: string;
};
export type RepoMeta = {
  repo: string; stars: number | null; forks: number | null; default_branch: string | null;
  checked_at: string | null; status: 'ok' | 'stale' | 'unavailable';
};
export type Tool = Entry & { github: RepoMeta | null };
export type SortMode = 'stars' | 'forks' | 'name';
const catalog = catalogData as { schema_version: string; count: number; entries: Entry[] };
const metadata = metadataData as {schema_version:number;generated_at:string|null;records:Record<string,RepoMeta>};
export const generatedAt = metadata.generated_at;
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/open-tool-index';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zer-0ne.github.io') + basePath;
export const repositoryUrl = 'https://github.com/Zer-0ne/open-tool-index';
export const assetHref = (path:string) => `${basePath}${path.startsWith('/') ? path : '/'+path}`;
export const categorySlug = (category:string):string =>
  category.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const githubRepo = (url:string):string|null => {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || u.hostname !== 'github.com') return null;
    const parts = u.pathname.replace(/\/$/,'').replace(/\.git$/i,'').split('/').filter(Boolean);
    if (parts.length !== 2 || !parts.every(x => /^[a-zA-Z0-9_.-]+$/.test(x))) return null;
    return parts.join('/');
  } catch { return null; }
};
const isCount = (v:unknown):v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const matchingMeta = (entry:Entry):RepoMeta|null => {
  const expected = githubRepo(entry.url) || githubRepo(entry.source);
  const record = metadata.records[entry.id];
  if (!expected || !record || record.repo.toLowerCase() !== expected.toLowerCase()) return null;
  return record;
};
export const tools:Tool[] = catalog.entries.map(entry => ({...entry,github:matchingMeta(entry)}));
export const categories = Array.from(new Set(tools.map(t=>t.category))).map(name => ({
  name, slug:categorySlug(name), tools:tools.filter(t=>t.category===name)
}));
export const hasKnownCount = (tool:Tool, field:'stars'|'forks'='stars'):boolean =>
  (tool.github?.status === 'ok' || tool.github?.status === 'stale') && isCount(tool.github?.[field]);
export const canReadRepo = (tool:Tool):boolean =>
  Boolean(tool.github?.status === 'ok' && tool.github.default_branch &&
    [githubRepo(tool.url), githubRepo(tool.source)]
      .some(repo=>repo?.toLowerCase() === tool.github!.repo.toLowerCase()));
export function sortTools(entries:Tool[], sort:SortMode):Tool[] {
  const alpha = (a:Tool,b:Tool) => a.name.localeCompare(b.name,'en',{sensitivity:'base'}) || a.id.localeCompare(b.id,'en');
  if (sort==='name') return [...entries].sort(alpha);
  const other = sort==='stars' ? 'forks' : 'stars';
  const count = (t:Tool,field:'stars'|'forks') => hasKnownCount(t,field) ? t.github![field]! : -1;
  return [...entries].sort((a,b)=>count(b,sort)-count(a,sort) || count(b,other)-count(a,other) || alpha(a,b));
}
export function paginate<T>(items:T[], requested:number, pageSize:number) {
  const size = [10,15,20].includes(pageSize) ? pageSize : 10;
  const pages=Math.max(1,Math.ceil(items.length/size));
  const current=Math.max(1,Math.min(pages,Number.isFinite(requested) ? Math.floor(requested) : 1));
  const start=(current-1)*size;
  return {pages,current,start,items:items.slice(start,start+size)};
}
export const searchTool = (tool:Tool, query:string):boolean => {
  const normalize = (s:string) => s.normalize('NFKC').toLocaleLowerCase('en-US');
  const tokens = normalize(query).trim().split(/\s+/).filter(Boolean);
  const haystack = normalize([tool.name,tool.category,tool.summary,...tool.tags,...tool.interfaces,tool.kind,tool.pricing,tool.license,tool.github?.repo??'',tool.url,tool.source].join(' '));
  return tokens.every(t=>haystack.includes(t));
};
export const label = (text:string):string => ({
 'public-source':'Public source','hosted-product':'Hosted product','check-provider':'Check provider','check-repository':'Check repository',
 'unknown':'Not specified','public-nonarchived-repository':'Public, non-archived repository','official-product-site':'Official product site',
 'maintainer-reviewed':'Maintainer-reviewed source'
} as Record<string,string>)[text] ?? text;
export const formatCount = (n:number) => n.toLocaleString('en-US');
export function formatDate(value:string|null|undefined):string {
 if (!value) return 'Not available'; const date = new Date(value);
 return Number.isNaN(date.getTime()) ? 'Not available' : new Intl.DateTimeFormat('en',{dateStyle:'medium',timeZone:'UTC'}).format(date);
}
