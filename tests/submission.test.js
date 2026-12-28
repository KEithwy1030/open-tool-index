'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function control(value=''){
  return {value,hidden:true,textContent:'',href:'',events:{},focus(){this.focused=true},select(){this.selected=true},
    addEventListener(event,fn){this.events[event]=fn}};
}
const controls={
  'submit-form':control(),'draft-panel':control(),'draft-text':control(),'submission-status':control(),'copy-status':control(),
  'continue-github':control(),'tool-name':control('Sample test'), 'tool-url':control('https://example.org'), 'tool-source':control('https://example.org/docs'),
  'tool-category':control('Education & Learning'),'tool-summary':control('A sample.'),'tool-affiliation':control('User'),'copy-draft':control()
};
let copied='';
vm.runInNewContext(fs.readFileSync('docs/submission.js','utf8'),{
  document:{getElementById(id){assert.ok(controls[id],id);return controls[id]}},URL,
  navigator:{clipboard:{async writeText(value){copied=value}}}
});
assert.equal(controls['submit-form'].hidden,false);
const submit=()=>controls['submit-form'].events.submit({preventDefault(){}});
for(const bad of ['https://127.0.0.1','https://127.1','https://0x7f.1','https://0177.0.0.1','https://foo.internal.','https://example.com/#','https://@example.com/','https://foo.localdomain','https://example.com/?utm_source=bad','https://example.com/?%66bclid=bad','https://example.com/\u202e']) {
 controls['tool-url'].value=bad;submit();assert.match(controls['submission-status'].textContent,/HTTPS/);assert.equal(controls['draft-panel'].hidden,true);
}
controls['tool-url'].value='https://example.org';submit();assert.equal(controls['draft-panel'].hidden,false);
assert.match(controls['draft-text'].value,/Sample test/);
let u=new URL(controls['continue-github'].href);assert.equal(u.hostname,'github.com');assert.equal(u.searchParams.get('title'),'Add: Sample test');assert.equal(u.searchParams.get('body'),controls['draft-text'].value);
controls['draft-text'].value='Edited review draft';controls['draft-text'].events.input();
u=new URL(controls['continue-github'].href);assert.equal(u.searchParams.get('body'),'Edited review draft');
controls['draft-text'].value='a'.repeat(7000);controls['draft-text'].events.input();assert.equal(controls['continue-github'].href,'https://github.com/Zer-0ne/open-tool-index/issues/new');assert.match(controls['copy-status'].textContent,/too long/);
controls['draft-text'].value='Edited review draft';controls['draft-text'].events.input();
(async()=>{await controls['copy-draft'].events.click();assert.equal(copied,'Edited review draft');assert.equal(controls['copy-status'].textContent,'Draft copied.');console.log('Submission draft interaction tests passed.')})().catch(err=>{console.error(err);process.exitCode=1});
