import catalogData from '../data/catalog.json';
import metadataData from '../data/github-metadata.json';
import {githubRepo,categorySlug,type Entry,type RepoMeta,type Tool} from './catalog-utils';
export * from './catalog-utils';
const catalog = catalogData as { schema_version: string; count: number; entries: Entry[] };
const metadata = metadataData as {schema_version:number;generated_at:string|null;records:Record<string,RepoMeta>};
export const generatedAt = metadata.generated_at;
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
