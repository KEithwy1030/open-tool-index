import Link from 'next/link';
import JsonLd from '../components/JsonLd';
import Button from '../components/Button';
import CategoryCards from '../components/CategoryCards';
import ToolCard from '../components/ToolCard';
import GlobalSearch from '../components/GlobalSearch';
import {tools,categories,sortTools,hasKnownCount,formatDate,generatedAt,assetHref,SITE_URL} from '../lib/catalog';

export default function HomePage() {
 return <>
  <JsonLd data={{'@context':'https://schema.org','@type':'WebSite',name:'Open Tool Index',url:SITE_URL+'/',description:'Independent community software directory with official sources and public GitHub metadata.'}}/>
  <section className="editorial-hero grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]" aria-labelledby="hero-title">
   <div className="relative">
    <p className="eyebrow text-gold flex items-center gap-2"><span aria-hidden="true" className="w-7 h-px bg-gold"/> The community software index</p>
    <h1 id="hero-title" className="hero-title font-display mt-6 leading-[1.02]">The right tool.<br/><em className="text-gold">Worth finding.</em></h1>
    <p className="mt-6 max-w-[560px] text-on-dark-muted text-base md:text-lg">A living directory of useful software, APIs, agents and independent products. Find what fits your work, not what ranks first.</p>
    <div className="flex flex-wrap items-center gap-4 mt-7"><Button href="/#directory" className="hero-cta">Explore the directory ↓</Button><Button href={assetHref('/contribute.html')} native variant="outline" className="hero-secondary">Submit a tool →</Button></div>
   </div>
   <aside aria-label="Index at a glance" className="hero-stats self-end grid grid-cols-2 gap-4 lg:grid-cols-1">
    <p className="eyebrow text-gold col-span-full">Index at a glance</p>
    <div className="stat-block"><span className="font-display text-5xl md:text-6xl">{tools.length}</span><span className="text-on-dark-muted text-sm">Listed tools</span></div>
    <div className="stat-block"><span className="font-display text-5xl md:text-6xl">{categories.length}</span><span className="text-on-dark-muted text-sm">Categories</span></div>
    <p className="col-span-full text-sm text-on-dark-muted">Source-attributed listings built for people and search-capable agents.</p>
   </aside>
   <div className="hero-caption col-span-full"><span>Open catalog / Community maintained</span><span>Browse / Verify / Contribute</span></div>
  </section>

  <section id="subjects" className="section-space border-b border-rule" aria-labelledby="subjects-heading">
   <div className="section-heading"><div><p className="eyebrow text-forest mb-3">01 / Browse</p><h2 id="subjects-heading" className="section-title">Find your subject.</h2></div><p>Jump to a dedicated category page for all listings, search and sorting options.</p></div>
   <CategoryCards categories={categories}/>
   <div className="mt-6 flex justify-end"><Button href="/category" variant="outline">Browse all categories →</Button></div>
  </section>

  <section id="directory" className="section-space" aria-labelledby="directory-title">
   <div className="section-heading"><div><p className="eyebrow text-forest mb-3">02 / Discover</p><h2 id="directory-title" className="section-title">The index.</h2></div><p>Discover the most-starred eligible repositories by subject. Browse every listing on its own category page.</p></div>
   <GlobalSearch/>
   <div className="ranking-note mt-5 mb-8"><strong>About these rankings.</strong> At most three listings per category, ordered by known GitHub stars, then known forks. Listings without usable GitHub counts are unranked. Cached counts may be older than this snapshot. Catalog stars are not evidence of quality, safety or endorsement. Metadata generated {formatDate(generatedAt)}.</div>
   {categories.map((category,index)=>{
     const all=sortTools(category.tools,'stars'), ranked=all.filter(t=>hasKnownCount(t)),
       featured=[...ranked.slice(0,3),...all.filter(t=>!hasKnownCount(t)).slice(0,Math.max(0,3-ranked.length))];
     return <section key={category.slug} className="category-section mb-12" aria-labelledby={`title-${category.slug}`}>
       <div className="flex items-end justify-between gap-4 flex-wrap border-b border-ink/40 pb-4">
        <div className="flex items-baseline gap-3"><span className="eyebrow text-forest">{String(index+1).padStart(2,'0')}.</span><h3 id={`title-${category.slug}`} className="font-display text-3xl md:text-[2.2rem] leading-tight">{category.name}</h3></div>
        <Link href={`/category/${category.slug}`} className="editorial-link text-sm">Browse all {category.tools.length} →</Link>
       </div>
       <div className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">{featured.map((tool,i)=><ToolCard key={tool.id} tool={tool} rank={hasKnownCount(tool)?i+1:undefined} headingLevel={4}/>)}</div>
     </section>
   })}
  </section>
  <section className="contribute-panel grid gap-8 md:grid-cols-2 md:items-center" aria-labelledby="contribute-heading"><div><p className="eyebrow text-forest mb-3">03 / Contribute</p><h2 id="contribute-heading" className="section-title">Good tools deserve<br/><em className="text-forest">to be found.</em></h2></div><div><p className="text-muted mb-6">Building an independent product or an open-source project? Submit one useful listing with its official source. Every contribution is reviewed.</p><Button href={assetHref('/contribute.html')} native>Submit a tool →</Button></div></section>
  <section className="section-space border-t border-rule" aria-labelledby="faq-title"><p className="eyebrow text-forest mb-3">04 / Essentials</p><h2 id="faq-title" className="section-title">Good to know.</h2>
  <div className="mt-8 grid gap-5 sm:grid-cols-2">
   <div className="border border-rule bg-panel p-5"><h3 className="font-display text-xl mb-2">What is Open Tool Index?</h3><p className="text-muted">An independent directory of useful software, APIs, agents and startups, with links to official sources.</p></div>
   <div className="border border-rule bg-panel p-5"><h3 className="font-display text-xl mb-2">How are GitHub tools ranked?</h3><p className="text-muted">Known GitHub stars, then forks and alphabetical name. Counts are dated snapshots; missing counts remain unranked. Popularity is not a recommendation.</p></div>
   <div className="border border-rule bg-panel p-5"><h3 className="font-display text-xl mb-2">Can I list my own tool?</h3><p className="text-muted">Yes. Submit an official URL, useful description and affiliation. A maintainer reviews each suggestion. No paid placement or mandatory backlink.</p></div>
   <div className="border border-rule bg-panel p-5"><h3 className="font-display text-xl mb-2">Can AI agents use the directory?</h3><p className="text-muted">Yes. Read the <a href={assetHref('/catalog.json')} className="editorial-link">structured catalog</a> and <a href={assetHref('/llms.txt')} className="editorial-link">agent index</a>. Verify every source before execution or recommendation.</p></div>
  </div>
 </section><section className="trust-notice my-10 max-w-3xl"><h2 className="font-display text-2xl mb-3">A note on verification</h2><p className="text-muted text-sm">Source existence is checked on the listed date. This is not a security audit, runtime test, endorsement, pricing check or license review. Evaluate any tool and permissions directly at its official source. <a href={assetHref('/editorial-policy.html')} className="text-forest font-semibold underline">How we list tools.</a></p></section>
 </>;
}
