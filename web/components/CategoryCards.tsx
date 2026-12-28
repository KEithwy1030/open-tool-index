import Link from 'next/link';
import type {Tool} from '../lib/catalog-utils';
import {hasKnownCount} from '../lib/catalog-utils';
export default function CategoryCards({categories}:{categories:{name:string;slug:string;tools:Tool[]}[]}) {
 return <ol className="category-grid grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5">
  {categories.map((category,index)=><li key={category.slug} className="min-w-0">
   <Link href={`/category/${category.slug}`} className="category-card group flex flex-col min-h-[132px] h-full gap-3 py-4 px-4 sm:p-5">
     <span className="eyebrow text-forest">{String(index+1).padStart(2,'0')} / Subject</span>
     <strong className="font-display font-normal text-xl leading-tight">{category.name}</strong>
     <span className="flex justify-between items-end gap-2 mt-auto text-xs text-muted">{category.tools.length} {category.tools.length===1?'listing':'listings'}<span className="text-forest" aria-hidden="true">→</span></span>
     <span className="sr-only">{category.tools.filter(t=>hasKnownCount(t)).length} with known GitHub stars</span>
   </Link>
  </li>)}
 </ol>;
}
