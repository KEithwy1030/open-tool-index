/** JSON-LD only: escape HTML delimiter characters and Unicode script separators. */
export function serializeJsonLd(value:unknown):string {
 return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,c=>({
  '<':'\\u003c','>':'\\u003e','&':'\\u0026','\u2028':'\\u2028','\u2029':'\\u2029'
 }[c]??c));
}
export function breadcrumbSchema(items:{name:string;url:string}[]){
 return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,item:item.url}))};
}
