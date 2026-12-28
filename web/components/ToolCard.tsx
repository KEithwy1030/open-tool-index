import Link from 'next/link';
import type {Tool} from '../lib/catalog';
import {hasKnownCount,formatCount,formatDate,label} from '../lib/catalog';
export function RepoStats({tool}:{tool:Tool}) {
  const knownStars=hasKnownCount(tool,'stars'), knownForks=hasKnownCount(tool,'forks');
  return <div className="flex flex-wrap items-center gap-2 text-xs">
    {knownStars ? <span className="metric" aria-label={`${formatCount(tool.github!.stars!)} GitHub stars`}>☆ {formatCount(tool.github!.stars!)} stars</span> : <span className="metric">Unranked</span>}
    {knownForks && <span className="metric" aria-label={`${formatCount(tool.github!.forks!)} GitHub forks`}>⑂ {formatCount(tool.github!.forks!)} forks</span>}
    {tool.github?.status==='stale' && <span className="text-muted">Cached</span>}
  </div>;
}
export default function ToolCard({tool,rank,headingLevel=3}:{tool:Tool;rank?:number;headingLevel?:3|4}) {
 const Heading=headingLevel===4?'h4':'h3';
 return <article className="tool-card group flex min-w-0 flex-col gap-3 border-b border-rule py-6">
   <div className="flex items-start justify-between gap-3"><div className="min-w-0">{rank!==undefined&&hasKnownCount(tool)&&<span className="eyebrow text-forest">Rank {String(rank).padStart(2,'0')}</span>}<Heading className="font-display text-[1.65rem] leading-[1.12] mt-1"><Link href={`/tool/${tool.id}`} className="hover:underline underline-offset-4">{tool.name}</Link></Heading></div><Link href={`/tool/${tool.id}`} aria-label={`View details for ${tool.name}`} className="arrow-link shrink-0">↗</Link></div>
   <p className="text-[.94rem] text-muted flex-1">{tool.summary}</p>
   <RepoStats tool={tool}/>
   <ul aria-label="Tags" className="flex flex-wrap gap-1.5">{tool.tags.map(tag=><li className="chip" key={tag}>{tag}</li>)}</ul>
   <p className="text-xs text-muted">{label(tool.kind)} · {tool.interfaces.join(', ')}</p>
   <p className="text-xs text-muted">Source checked {formatDate(tool.checked)}{tool.github?.checked_at && ` · GitHub snapshot ${formatDate(tool.github.checked_at)}`}</p>
   <div className="flex items-center gap-4 flex-wrap text-sm font-semibold"><Link href={`/tool/${tool.id}`} className="text-forest">Read details →</Link><a className="text-forest" href={tool.url}>Visit tool ↗</a><a className="text-muted text-xs" href={tool.source}>Source ↗</a></div>
 </article>;
}
