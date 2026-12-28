'use client';
import {useState,useMemo} from 'react';
import Link from 'next/link';
import Button from './Button';
import {searchTool,sortTools,categorySlug} from '../lib/catalog';
import type {Tool} from '../lib/catalog';
export default function GlobalSearch({tools}:{tools:Tool[]}) {
 const [query,setQuery]=useState('');
 const matching=useMemo(()=>query.trim()?sortTools(tools.filter(t=>searchTool(t,query)),'name'):[],[tools,query]);
 return <div className="global-search p-4 sm:p-6 border border-rule bg-panel">
  <label className="field-label" htmlFor="global-search">Search every listing</label>
  <div className="flex gap-3 items-center mt-2"><input id="global-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} className="control" placeholder="Try MCP, PDF, local LLMs, API testing…"/>{query&&<Button variant="quiet" onClick={()=>setQuery('')} className="clear-search">Clear</Button>}</div>
  {query.trim()&&<div className="pt-4"><p role="status" className="text-sm text-muted">{matching.length} matching tools{matching.length>8?' · showing first 8':''}</p><ul className="mt-2 divide-y divide-rule">{matching.slice(0,8).map(t=><li key={t.id} className="flex items-baseline gap-2 flex-wrap py-3"><Link href={`/tool/${t.id}`} className="font-semibold text-forest">{t.name} ↗</Link><Link href={`/category/${categorySlug(t.category)}`} className="text-xs text-muted">{t.category}</Link><p className="basis-full text-sm text-muted">{t.summary}</p></li>)}</ul>{matching.length>8&&<div className="mt-4"><Button href={'/search/?q='+encodeURIComponent(query)} variant="outline">See all {matching.length} results →</Button></div>}{!matching.length&&<p className="mt-2 text-sm">Try another keyword or browse categories.</p>}</div>}
 </div>;
}
