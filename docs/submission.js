'use strict';
(() => {
  const form=document.getElementById('submit-form');
  const panel=document.getElementById('draft-panel');
  const text=document.getElementById('draft-text');
  const status=document.getElementById('submission-status');
  const copyStatus=document.getElementById('copy-status');
  const next=document.getElementById('continue-github');
  const value=id=>document.getElementById(id).value.trim();
  let title='';
  const urlOK=value=>{
    try{
      const u=new URL(value);
      return u.protocol==='https:' && !u.username && !u.password && !u.hash && (!u.port||u.port==='443') && /[a-z]/i.test(u.hostname) && u.hostname.includes('.') &&
        !/\.(local|internal|localhost|test)$/i.test(u.hostname) && !/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname);
    }catch{return false}
  };
  function updateLink(){
    const u=new URL('https://github.com/Zer-0ne/open-tool-index/issues/new');
    u.searchParams.set('title','Add: '+title);
    u.searchParams.set('body',text.value);
    next.href=u.toString();
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const name=value('tool-name'),url=value('tool-url'),source=value('tool-source'),summary=value('tool-summary');
    if(!urlOK(url)||!urlOK(source)){status.textContent='Use public HTTPS URLs without credentials or fragments.';return}
    if(/[<>]/.test(name+summary)){status.textContent='Use plain factual text; do not include HTML.';return}
    title=name;
    text.value='Tool name: '+name+'\nOfficial URL: '+url+'\nOfficial source: '+source+'\nCategory: '+value('tool-category')+'\nSummary: '+summary+'\nAffiliation: '+value('tool-affiliation')+'\n\nI checked the official source and did not include private information or tracking links.';
    updateLink();panel.hidden=false;status.textContent='Draft prepared locally. Nothing was submitted.';
    text.focus();
  });
  text.addEventListener('input',updateLink);
  document.getElementById('copy-draft').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(text.value);copyStatus.textContent='Draft copied.'}
    catch{text.select();copyStatus.textContent='Select and copy the draft manually.'}
  });
  form.hidden=false;
})();
