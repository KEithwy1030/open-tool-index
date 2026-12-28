import {serializeJsonLd} from '../lib/structured-data';
/** The only intentional HTML sink in our app: serialized, escaped JSON data in a non-executable JSON-LD script. */
export default function JsonLd({data}:{data:unknown}) {
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(data)}}/>;
}
