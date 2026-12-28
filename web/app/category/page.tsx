import type {Metadata} from 'next';
import Link from 'next/link';
import CategoryCards from '../../components/CategoryCards';
import {categories,tools,SITE_URL} from '../../lib/catalog';
export const metadata:Metadata={title:'Browse categories',description:'Explore the complete community tool index by category.',alternates:{canonical:SITE_URL+'/category/'}};
export default function CategoryIndexPage() {
 return <section className="page-section">
  <nav aria-label="Breadcrumb" className="breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Categories</span></nav>
  <p className="eyebrow text-forest mb-3">The collection</p>
  <h1 className="detail-title font-display">Browse categories.</h1>
  <p className="text-muted max-w-[660px] text-lg mb-8 mt-5">Explore {tools.length} listings across {categories.length} subjects. Each category offers keyword filtering, GitHub stars and forks sorting, alphabetical browsing and pagination.</p>
  <CategoryCards categories={categories}/>
 </section>
}
