import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import JsonLd from '../../../components/JsonLd';
import {breadcrumbSchema} from '../../../lib/structured-data';
import DirectoryBrowser from '../../../components/DirectoryBrowser';
import {categories,formatDate,generatedAt,SITE_URL,hasKnownCount} from '../../../lib/catalog';
export const dynamicParams=false;
export function generateStaticParams(){return categories.map(c=>({slug:c.slug}))}
type Params = {params:Promise<{slug:string}>};
export async function generateMetadata({params}:Params):Promise<Metadata>{
 const {slug}=await params, category=categories.find(c=>c.slug===slug);
 if(!category) return {title:'Category not found'};
 return {title:category.name,description:`Explore ${category.tools.length} tools in ${category.name}; search, filter and compare available GitHub counts.`,alternates:{canonical:SITE_URL+`/category/${slug}/`}};
}
export default async function CategoryPage({params}:Params){
 const {slug}=await params, category=categories.find(c=>c.slug===slug);
 if(!category) notFound();
 return <section className="page-section">
  <JsonLd data={breadcrumbSchema([{name:'Home',url:SITE_URL+'/'},{name:'Categories',url:SITE_URL+'/category/'},{name:category.name,url:SITE_URL+`/category/${slug}/`}])}/>
  <nav aria-label="Breadcrumb" className="breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/category">Categories</Link><span aria-hidden="true">/</span><span aria-current="page">{category.name}</span></nav>
  <header className="section-heading !items-start"><div><p className="eyebrow text-forest mb-3">Subject / {String(categories.findIndex(c=>c.slug===slug)+1).padStart(2,'0')}</p><h1 className="detail-title font-display">{category.name}<span aria-hidden="true">.</span></h1><p className="text-muted text-base mt-4">{category.tools.length} {category.tools.length===1?'listing':'listings'} · {category.tools.filter(t=>hasKnownCount(t)).length} with known GitHub star counts</p></div><Link href="/category" className="editorial-link text-sm">← All categories</Link></header>
  <p className="ranking-note mb-7">Sort by GitHub stars or forks, or name. Missing counts stay unranked and are placed after known counts for count sorting. Snapshot generated {formatDate(generatedAt)}. Popularity is not an endorsement.</p>
  <DirectoryBrowser tools={category.tools} category={category.name}/>
  {category.tools.length>10&&<details className="mt-8 border border-rule bg-panel p-5"><summary className="editorial-link cursor-pointer">Complete alphabetical link index ({category.tools.length} tools)</summary><ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[...category.tools].sort((a,b)=>a.name.localeCompare(b.name)).map(tool=><li key={tool.id}><Link className="editorial-link" href={`/tool/${tool.id}`}>{tool.name}</Link></li>)}</ul></details>}
  <div className="mt-12 py-6 border-t border-rule">
   <p className="eyebrow text-forest mb-3">More categories</p>
   <nav aria-label="Other categories" className="flex flex-wrap gap-2">
    {categories.filter(c=>c.slug!==slug).map(c=><Link key={c.slug} href={`/category/${c.slug}`} className="pill-link">{c.name} ({c.tools.length})</Link>)}
   </nav>
  </div>
 </section>;
}
