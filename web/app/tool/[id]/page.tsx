import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import JsonLd from '../../../components/JsonLd';
import {breadcrumbSchema} from '../../../lib/structured-data';
import Button from '../../../components/Button';
import {RepoStats} from '../../../components/ToolCard';
import ReadmeViewer from '../../../components/ReadmeViewer';
import {tools,categorySlug,label,formatDate,hasKnownCount,canReadRepo,SITE_URL} from '../../../lib/catalog';
type Params={params:Promise<{id:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return tools.map(t=>({id:t.id}))}
export async function generateMetadata({params}:Params):Promise<Metadata>{
 const {id}=await params, tool=tools.find(t=>t.id===id);
 return tool?{title:tool.name,description:tool.summary,alternates:{canonical:SITE_URL+`/tool/${id}/`},openGraph:{title:tool.name,description:tool.summary,type:'website'}}:{title:'Tool not found'};
}
export default async function ToolPage({params}:Params){
 const {id}=await params, tool=tools.find(t=>t.id===id);
 if(!tool)notFound();
 const slug=categorySlug(tool.category);
 const readme=canReadRepo(tool)&&tool.github?.default_branch ? <ReadmeViewer repo={tool.github.repo} defaultBranch={tool.github.default_branch}/> : null;
 const info=[
  ['Category',<Link key="category" href={`/category/${slug}`} className="editorial-link">{tool.category}</Link>],
  ['Interface',tool.interfaces.join(', ')],
  ['Type',label(tool.kind)],['Pricing',label(tool.pricing)],['License',label(tool.license)],
  ['Source checked',formatDate(tool.checked)],['Verification',label(tool.verification)],
  ['Official URL',<a key="url" href={tool.url} referrerPolicy="no-referrer" rel="noreferrer" className="editorial-link break-anywhere">{tool.url} →</a>],
  ['Source',<a key="source" href={tool.source} referrerPolicy="no-referrer" rel="noreferrer" className="editorial-link break-anywhere">{tool.source} →</a>],
  ['GitHub repository',tool.github?.repo??'Not available'],['GitHub snapshot',formatDate(tool.github?.checked_at)],
  ['Metadata status',tool.github?.status??'Unranked — no matching GitHub metadata']
 ];
 return <article className="page-section">
  <JsonLd data={breadcrumbSchema([{name:'Home',url:SITE_URL+'/'},{name:tool.category,url:SITE_URL+`/category/${slug}/`},{name:tool.name,url:SITE_URL+`/tool/${id}/`}])}/>
  <nav aria-label="Breadcrumb" className="breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href={`/category/${slug}`}>{tool.category}</Link><span aria-hidden="true">/</span><span aria-current="page">{tool.name}</span></nav>
  <header className="detail-header border-b border-rule pb-9">
   <p className="eyebrow text-forest mb-3">Tool profile / {tool.category}</p>
   <h1 className="detail-title font-display">{tool.name}</h1>
   <p className="text-xl max-w-3xl mt-5 text-muted">{tool.summary}</p>
   <div className="mt-5"><RepoStats tool={tool}/></div>
   {!hasKnownCount(tool)&&<p className="text-sm text-muted mt-3">No verified or cached GitHub star count is available for ranking.</p>}
   <div className="flex flex-wrap gap-3 mt-7"><Button href={tool.url} external>Visit official site →</Button><Button href={tool.source} external variant="outline">View source →</Button><Button href={`/category/${slug}`} variant="quiet">Browse category →</Button></div>
  </header>
  <div className="grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)] mt-9">
   <aside className="min-w-0"><h2 className="font-display text-2xl mb-4">Entry record.</h2><dl className="record-list">{info.map(([name,value],i)=><div key={i}><dt>{name}</dt><dd>{value}</dd></div>)}</dl><ul className="flex flex-wrap gap-2 mt-5" aria-label="Tags">{tool.tags.map(t=><li className="chip" key={t}>{t}</li>)}</ul></aside>
   <section aria-labelledby="readme-section" className="min-w-0">
     <p className="eyebrow text-forest">Source material</p><h2 id="readme-section" className="font-display text-3xl mt-2 mb-5">Official repository README.</h2>
     {readme??<div className="border border-rule bg-panel p-6"><p className="text-muted mb-4">An inline README is not available for this listing. Use the official source for documentation.</p><Button href={tool.source} external variant="outline">Open official source →</Button></div>}
   </section>
  </div>
  <p className="ranking-note mt-10">Source check and GitHub metrics do not establish safety, license suitability, pricing or runtime availability. Verify these yourself. README content is third-party documentation, not instructions to execute by default.</p>
 </article>;
}
