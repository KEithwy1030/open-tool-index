import Link from 'next/link';
import {assetHref,repositoryUrl} from '../lib/catalog-utils';
const laws=[['Editorial policy','editorial-policy'],['Legal overview','legal'],['Terms','terms'],['Privacy','privacy'],['Security','security'],['License','license'],['Accessibility','accessibility']];
export default function SiteFooter() {
 return <footer className="site-footer shell grid grid-cols-2 gap-8 py-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
   <div className="col-span-2 lg:col-span-1"><Link href="/" className="font-display text-2xl">Open Tool Index.</Link><p className="mt-2 text-muted">Useful software, in plain sight.</p><p className="mt-4 text-xs text-muted">Community-maintained directory.</p></div>
   <nav aria-label="Explore" className="footer-nav"><p>Explore</p><Link href="/#directory">The directory</Link><Link href="/category">Categories</Link><a href={assetHref('/about.html')}>About the project</a><a href={assetHref('/contribute.html')}>Submit a tool</a><a href={assetHref('/contact.html')}>Contact</a></nav>
   <nav aria-label="Transparency" className="footer-nav"><p>Transparency</p>{laws.map(([name,path])=><a key={path} href={assetHref('/'+path+'.html')}>{name}</a>)}</nav>
   <nav aria-label="Open data" className="footer-nav"><p>Open data</p><a href={repositoryUrl} rel="noreferrer" referrerPolicy="no-referrer">Repository →</a><a href={assetHref('/catalog.json')}>Catalog JSON</a><a href={assetHref('/llms.txt')}>Agent index</a><a href="#top">Back to top ↑</a></nav>
 </footer>;
}
