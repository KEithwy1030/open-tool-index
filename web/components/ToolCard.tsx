import Link from 'next/link';
import type {Tool} from '../lib/catalog-utils';
import {hasKnownCount,formatCount,formatDate,label} from '../lib/catalog-utils';
export function RepoStats({tool}:{tool:Tool}) {
  const knownStars=hasKnownCount(tool,'stars'), knownForks=hasKnownCount(tool,'forks');
  return <div className="flex flex-wrap items-center gap-2 text-xs">
    {knownStars ? <span className="metric" aria-label={`${formatCount(tool.github!.stars!)} GitHub stars`}>{formatCount(tool.github!.stars!)} stars</span> : <span className="metric">Unranked</span>}
    {knownForks && <span className="metric" aria-label={`${formatCount(tool.github!.forks!)} GitHub forks`}>{formatCount(tool.github!.forks!)} forks</span>}
    {tool.github?.status==='stale' && <span className="text-muted">Cached</span>}
  </div>;
}
export default function ToolCard({tool,rank,headingLevel=3}:{tool:Tool;rank?:number;headingLevel?:3|4}) {
 const Heading=headingLevel===4?'h4':'h3';
 return <article className="tool-card group flex min-w-0 flex-col gap-3 border-b border-rule py-6">
   <div className="min-w-0">{rank!==undefined&&hasKnownCount(tool)&&<span className="eyebrow text-forest">Rank {String(rank).padStart(2,'0')}</span>}<Heading className="font-display text-[1.65rem] leading-[1.12] mt-1"><Link href={`/tool/${tool.id}`} className="tool-title-link hover:underline underline-offset-4"><span className="min-w-0">{tool.name}</span><span aria-hidden="true" className="arrow-link">→</span></Link></Heading></div>
   <p className="text-[.94rem] text-muted flex-1">{tool.summary}</p>
   <RepoStats tool={tool}/>
   <ul aria-label="Tags" className="flex flex-wrap gap-1.5">{tool.tags.map(tag=><li className="chip" key={tag}>{tag}</li>)}</ul>
   <p className="text-xs text-muted">{label(tool.kind)} · {tool.interfaces.join(', ')}</p>
   <p className="text-xs text-muted">Source checked {formatDate(tool.checked)}{tool.github?.checked_at && ` · GitHub snapshot ${formatDate(tool.github.checked_at)}`}</p>
   <div className="tool-actions flex items-center gap-x-4 gap-y-2 flex-wrap text-sm font-semibold"><Link href={`/tool/${tool.id}`} className="text-forest" aria-label={`Read details for ${tool.name}`}>Read details <span aria-hidden="true">→</span></Link><a className="text-forest" href={tool.url} aria-label={`Visit tool: ${tool.name}`}>Visit tool <span aria-hidden="true">→</span></a><a className="text-muted text-xs" href={tool.source} aria-label={`Source for ${tool.name}`}>Source <span aria-hidden="true">→</span></a></div>
 </article>;
}
