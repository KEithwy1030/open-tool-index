'use client';
import {useState,useMemo,useEffect,useRef} from 'react';
import Link from 'next/link';
import Button from './Button';
import {searchTool,sortTools,categorySlug,assetHref,type Entry,type Tool} from '../lib/catalog-utils';

const MAX_CATALOG_BYTES=8*1024*1024;
const limits={id:100,name:80,category:80,url:500,source:500,summary:180,kind:32,pricing:80,license:80,checked:10,verification:64} as const;
const stringFields=Object.keys(limits) as (keyof typeof limits)[];
const listFields=['tags','interfaces'] as const;
const safeText=(v:unknown,max:number):v is string=>typeof v==='string'&&v.length>0&&v.length<=max&&!/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(v);

export function parseSearchCatalog(value:unknown):Tool[]{
 if(!value||typeof value!=='object')throw Error('invalid catalog');
 const data=value as Record<string,unknown>;
 if(data.schema_version!=='1.0'||!Array.isArray(data.entries)||!Number.isSafeInteger(data.count)||data.count!==data.entries.length)throw Error('invalid catalog');
 const ids=new Set<string>();
 return data.entries.map(raw=>{
  if(!raw||typeof raw!=='object')throw Error('invalid catalog entry');
  const record=raw as Record<string,unknown>;
  if(!stringFields.every(k=>safeText(record[k],limits[k]))||!listFields.every(k=>Array.isArray(record[k])&&(record[k] as unknown[]).length>0&&(record[k] as unknown[]).length<=8&&(record[k] as unknown[]).every(v=>safeText(v,40))))throw Error('invalid catalog entry');
  const entry=record as unknown as Entry;
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)||ids.has(entry.id)||!categorySlug(entry.category))throw Error('invalid catalog ID');
  for(const rawUrl of [entry.url,entry.source]){
   const u=new URL(rawUrl);
   if(u.protocol!=='https:'||u.username||u.password||u.hash)throw Error('invalid catalog URL');
  }
  ids.add(entry.id);
  return {...Object.fromEntries(stringFields.map(k=>[k,entry[k]])),tags:entry.tags,interfaces:entry.interfaces,github:null} as Tool;
 });
}

export async function readSearchCatalog(response:Response):Promise<Tool[]>{
 const length=Number(response.headers.get('content-length')??0);
 const mime=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
 if(!response.ok||mime!=='application/json'||length>MAX_CATALOG_BYTES||!response.body){
  await response.body?.cancel().catch(()=>{});
  throw Error('catalog unavailable or invalid');
 }
 const reader=response.body.getReader();
 const chunks:Uint8Array[]=[];
 let total=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   total+=value.byteLength;
   if(total>MAX_CATALOG_BYTES){await reader.cancel().catch(()=>{});throw Error('catalog too large')}
   chunks.push(value);
  }
 }finally{reader.releaseLock()}
 const bytes=new Uint8Array(total);
 let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
 return parseSearchCatalog(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
}

/** Load the full catalog only when the visitor searches, not in the home payload. */
export default function GlobalSearch() {
 const [query,setQuery]=useState('');
 const [catalog,setCatalog]=useState<Tool[]|null>(null);
 const [loadError,setLoadError]=useState(false);
 const input=useRef<HTMLInputElement>(null);
 const active=query.trim().length>0;
 useEffect(()=>{
  if(!active||catalog||loadError)return;
  const ctrl=new AbortController();
  let disposed=false;
  const timer=window.setTimeout(()=>ctrl.abort(),12000);
  fetch(assetHref('/catalog.json'),{credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer',redirect:'error',signal:ctrl.signal,cache:'force-cache',headers:{Accept:'application/json'}})
    .then(readSearchCatalog)
    .then(entries=>{if(!disposed)setCatalog(entries)})
    .catch(()=>{if(!disposed)setLoadError(true)}).finally(()=>window.clearTimeout(timer));
  return()=>{disposed=true;ctrl.abort();window.clearTimeout(timer)};
 },[active,catalog,loadError]);
 const matching=useMemo(()=>active&&catalog?sortTools(catalog.filter(t=>searchTool(t,query)),'name'):[],[catalog,query,active]);
 return <div className="global-search p-4 sm:p-6 border border-rule bg-panel">
  <label className="field-label" htmlFor="global-search">Search every listing</label>
  <div className="flex gap-3 items-center mt-2"><input id="global-search" ref={input} type="search" value={query} maxLength={180} onChange={e=>setQuery(e.target.value.slice(0,180))} className="control" placeholder="Try MCP, PDF, local LLMs, API testing…"/>{query&&<Button variant="quiet" onClick={()=>{setQuery('');setLoadError(false);input.current?.focus()}} className="clear-search">Clear</Button>}</div>
  <p role="status" aria-live="polite" className="text-sm text-muted mt-3">{active?(loadError?'Catalog could not be loaded locally.':!catalog?'Loading searchable catalog…':matching.length+` matching tools${matching.length>8?' · showing first 8':''}`):'Search all tools by name, tag or task.'}</p>
  {active&&catalog&&<div className="pt-2"><ul className="mt-2 divide-y divide-rule">{matching.slice(0,8).map(t=><li key={t.id} className="flex items-baseline gap-2 flex-wrap py-3"><Link href={`/tool/${t.id}`} className="editorial-link font-semibold text-forest">{t.name} →</Link><Link href={`/category/${categorySlug(t.category)}`} className="editorial-link text-xs text-muted">{t.category}</Link><p className="basis-full text-sm text-muted">{t.summary}</p></li>)}</ul>{matching.length>8&&<div className="mt-4"><Button href={'/search/?q='+encodeURIComponent(query)} variant="outline">See all {matching.length} results →</Button></div>}{!matching.length&&<p className="mt-2 text-sm">Try another keyword or browse categories.</p>}</div>}
  {active&&loadError&&<div className="mt-4 flex flex-wrap gap-3"><Button variant="quiet" onClick={()=>setLoadError(false)}>Retry catalog</Button><Button href={'/search/?q='+encodeURIComponent(query)} variant="outline">Open the full search directory →</Button></div>}
 </div>;
}
