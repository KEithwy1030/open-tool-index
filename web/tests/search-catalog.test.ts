import assert from 'node:assert/strict';
import test from 'node:test';
import {parseSearchCatalog,readSearchCatalog} from '../components/GlobalSearch';
import data from '../data/catalog.json';

test('search reads only allowlisted catalog fields and rejects malformed records', async()=>{
 const parsed=await readSearchCatalog(Response.json(data));
 assert.equal(parsed.length,data.entries.length);
 const entry=data.entries[0];
 const single=(raw:unknown)=>({schema_version:'1.0',count:1,entries:[raw]});
 assert.equal((parseSearchCatalog(single({...entry,secret:'sentinel'}))[0] as unknown as Record<string,unknown>).secret,undefined);
 for (const bad of [{...entry,id:'../evil'},{...entry,name:null},{...entry,tags:['x',null]},{...entry,url:'javascript:alert(1)'},{...entry,source:'https://user@example.org/'}]){
  assert.throws(()=>parseSearchCatalog(single(bad)));
 }
 assert.throws(()=>parseSearchCatalog({schema_version:'1.0',count:2,entries:[entry,entry]}));
 assert.throws(()=>parseSearchCatalog({schema_version:'1.0',count:0,entries:[entry]}));
});

test('search rejects incorrect MIME and cancels oversized streamed bodies',async()=>{
 await assert.rejects(()=>readSearchCatalog(new Response('[]',{headers:{'content-type':'text/html'}})));
 let cancelled=false;
 const stream=new ReadableStream({start(controller){controller.enqueue(new Uint8Array(8*1024*1024+1))},cancel(){cancelled=true}});
 await assert.rejects(()=>readSearchCatalog(new Response(stream,{headers:{'content-type':'application/json'}})),/too large/);
 assert.equal(cancelled,true);
});
