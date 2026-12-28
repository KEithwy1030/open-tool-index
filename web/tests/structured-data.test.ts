import test from 'node:test';
import assert from 'node:assert/strict';
import {serializeJsonLd,breadcrumbSchema} from '../lib/structured-data';
test('JSON-LD is valid data and escapes script-closing characters',()=>{
 const input={'@type':'Thing',name:'</script><script>alert(1)</script>&\u2028'};
 const output=serializeJsonLd(input);
 assert.ok(!/[<>&\u2028\u2029]/.test(output));
 assert.deepEqual(JSON.parse(output),input);
});
test('breadcrumb schema contains canonical breadcrumb items in order',()=>{
 const x=breadcrumbSchema([{name:'Home',url:'https://example.com/'},{name:'Tools',url:'https://example.com/tools/'}]);
 assert.deepEqual(x.itemListElement.map(i=>i.position),[1,2]);
});
