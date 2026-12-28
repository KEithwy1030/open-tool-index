import Button from '../components/Button';
export default function NotFound(){
 return <section className="page-section"><p className="eyebrow text-forest mb-4">404 / Directory</p><h1 className="detail-title font-display">Not found.</h1><p className="text-muted mt-4 mb-7">That listing or category may have moved. Explore the current index.</p><Button href="/category">Browse categories →</Button></section>;
}
