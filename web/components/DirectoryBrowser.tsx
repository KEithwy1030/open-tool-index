'use client';
import {useMemo,useState,useRef} from 'react';
import type {Tool,SortMode} from '../lib/catalog-utils';
import {sortTools,searchTool,hasKnownCount,paginate} from '../lib/catalog-utils';
import ToolCard from './ToolCard';
import Button from './Button';

export default function DirectoryBrowser({tools,category,initialQuery=""}:{tools:Tool[];category?:string;initialQuery?:string}) {
 const [query,setQuery]=useState(initialQuery);
 const [iface,setIface]=useState('');
 const [sort,setSort]=useState<SortMode>('stars');
 const [size,setSize]=useState(10);
 const [page,setPage]=useState(1);
 const [view,setView]=useState<'grid'|'list'>('grid');
 const queryRef=useRef<HTMLInputElement>(null);
 const statusRef=useRef<HTMLParagraphElement>(null);
 const interfaces=useMemo(()=>Array.from(new Set(tools.flatMap(t=>t.interfaces))).sort(),[tools]);
 const sorted=useMemo(()=>sortTools(tools.filter(t=>searchTool(t,query)&&(!iface || t.interfaces.includes(iface))),sort),[tools,query,iface,sort]);
 const {pages,current,start,items:actual}=paginate(sorted,page,size);
 const reset=()=>{setQuery('');setIface('');setSort('stars');setPage(1);queryRef.current?.focus();};
 const changePage=(next:number)=>{setPage(next);statusRef.current?.focus();};
 return <section className="space-y-5" aria-label={category??'Catalog'}>
  <h2 className="sr-only">Tool listings</h2>
  <form onSubmit={e=>e.preventDefault()} role="search" className="controls-panel grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end lg:p-5">
    <label className="field-label">Search listings<input ref={queryRef} className="control mt-2" type="search" value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder="Search tool, tag or task…"/></label>
    <label className="field-label">Interface<select className="control mt-2" value={iface} onChange={e=>{setIface(e.target.value);setPage(1)}}><option value="">All interfaces</option>{interfaces.map(i=><option key={i} value={i}>{i}</option>)}</select></label>
    <label className="field-label">Sort by<select className="control mt-2" value={sort} onChange={e=>{setSort(e.target.value as SortMode);setPage(1)}}><option value="stars">GitHub stars</option><option value="forks">GitHub forks</option><option value="name">Name A–Z</option></select></label>
    <Button variant="outline" onClick={reset}>Clear filters</Button>
  </form>
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4"><p ref={statusRef} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" className="text-sm text-muted">{sorted.length ? `Showing ${start+1}–${start+actual.length} of ${sorted.length}` : 'No matching tools'}{sorted.length!==tools.length && ` · ${tools.length} in category`}</p><div className="flex flex-wrap gap-3 items-center"><div className="view-switch" role="group" aria-label="Layout"><Button variant="quiet" pressed={view==='grid'} onClick={()=>setView('grid')}>Grid</Button><Button variant="quiet" pressed={view==='list'} onClick={()=>setView('list')}>List</Button></div><label className="flex items-center gap-2 text-xs text-muted">Per page<select className="per-page" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(1)}}>{[10,15,20].map(n=><option key={n} value={n}>{n}</option>)}</select></label></div></div>
  <div className={view==='grid'?'grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-3':'grid grid-cols-1'}>
    {actual.map((tool,i)=><ToolCard key={tool.id} tool={tool} rank={sort==='stars'&&hasKnownCount(tool)?start+i+1:undefined}/>)}
  </div>
  {!actual.length&&<div className="directory-empty border border-rule bg-panel p-8"><p className="eyebrow text-forest">No results</p><h2 className="font-display mt-3 text-3xl">Try another search.</h2><p className="text-muted mt-3 mb-5">Broaden your filters to discover more tools.</p><Button onClick={reset}>Reset filters</Button></div>}
  {pages>1&&<nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5"><Button variant="outline" disabled={current<=1} onClick={()=>changePage(current-1)}>← Previous</Button><span className="text-sm text-muted">Page {current} of {pages}</span><Button variant="outline" disabled={current>=pages} onClick={()=>changePage(current+1)}>Next →</Button></nav>}
 </section>;
}
