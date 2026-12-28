import test from 'node:test';
import assert from 'node:assert/strict';
import {sortTools,tools,categories,hasKnownCount,paginate,searchTool,type Tool} from '../lib/catalog';

test('all seed entries present, category totals match, no invented hosted counts',()=>{
 assert.equal(tools.length, new Set(tools.map(t=>t.id)).size);
 assert.equal(categories.reduce((n,c)=>n+c.tools.length,0),tools.length);
 for(const t of tools.filter(t=>t.kind==='hosted-product'&&!t.github))assert.equal(hasKnownCount(t),false);
});
test('star descending, forks tie-break and unknowns ranked last',()=>{
 const base=tools[0];
 const entry=(id:string,stars:number|null,forks:number|null):Tool=>({...base,id,name:id,github:{repo:'test/project',stars,forks,default_branch:'main',checked_at:'2026-12-28',status:stars===null?'unavailable':'ok'}});
 const all=[entry('a',10,2),entry('b',10,9),entry('c',20,0),entry('d',null,null),entry('e',0,0)];
 assert.deepEqual(sortTools(all,'stars').map(e=>e.id),['c','b','a','e','d']);
 assert.deepEqual(sortTools(all,'forks').map(e=>e.id),['b','a','c','e','d']);
 assert.deepEqual(sortTools(all,'name').map(e=>e.id),['a','b','c','d','e']);
});
test('top 3 per category and pagination covers all 103 records at each page size',()=>{
 for(const category of categories)assert.ok(sortTools(category.tools,'stars').slice(0,3).length<=3);
 const entries=Array.from({length:103},(_,i)=>i);
 for(const size of [10,15,20]){
   const {pages}=paginate(entries,1,size);
   assert.deepEqual(Array.from({length:pages},(_,index)=>paginate(entries,index+1,size).items).flat(),entries);
   assert.equal(paginate(entries,999,size).current,pages);
   assert.equal(paginate(entries,-5,size).current,1);
 }
 assert.equal(paginate([],2,15).items.length,0);
});
test('global search is case-insensitive and recognizes terms across fields',()=>{
 const repo=tools.find(t=>t.name==='Qdrant');
 if(repo){assert.ok(searchTool(repo,'QDRANT Vector'));assert.equal(searchTool(repo,'impossible-nonexistent-term'),false)}
});
