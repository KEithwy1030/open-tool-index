import type {Metadata} from 'next';
import Link from 'next/link';
import {Suspense} from 'react';
import SearchDirectory from '../../components/SearchDirectory';
import {tools,SITE_URL} from '../../lib/catalog';
export const metadata:Metadata={title:'Search the index',description:'Browse, filter and sort every tool in the Open Tool Index.',alternates:{canonical:SITE_URL+'/search/'}};
export default function SearchPage(){
 return <section className="page-section">
  <nav aria-label="Breadcrumb" className="breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Search</span></nav>
  <p className="eyebrow text-forest mb-3">The collection</p><h1 className="detail-title font-display">Search the index.</h1>
  <p className="text-muted mt-5 mb-8 max-w-xl">Filter every listing by task or interface, compare GitHub stats, and select the number of results per page.</p>
  <Suspense fallback={<p role="status">Loading the search directory…</p>}><SearchDirectory tools={tools}/></Suspense>
 </section>;
}
