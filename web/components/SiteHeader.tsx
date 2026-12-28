import Link from 'next/link';
import Button from './Button';
import {assetHref} from '../lib/catalog';
export default function SiteHeader() {
 return <header className="site-header shell flex flex-wrap items-center justify-between gap-5 py-5 sm:py-6">
   <Link href="/" className="wordmark flex items-center gap-3" aria-label="Open Tool Index home"><span className="wordmark-icon" aria-hidden="true">O<span>✳</span></span><span>Open Tool<br/>Index<span className="text-forest">.</span></span></Link>
   <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-x-5 gap-y-3 font-semibold text-sm sm:gap-x-7">
     <Link href="/#directory">Directory</Link><Link href="/category">Categories</Link><a href={assetHref('/about.html')}>About</a><a href={assetHref('/llms.txt')}>For agents</a>
     <Button href={assetHref('/contribute.html')} native>Submit a tool <span aria-hidden="true">↗</span></Button>
   </nav>
 </header>;
}
