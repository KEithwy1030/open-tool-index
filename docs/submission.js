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
  const TRACKING_KEYS=new Set(['gclid','dclid','fbclid','msclkid','mc_cid','mc_eid','affiliate','aff','ref','referrer']);
  const urlOK=value=>{
    try{
      if(value.length>500||value.includes('#')||/[\s<>()"'\\\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(value)||!/^https:\/\/[A-Za-z0-9.-]+(?::443)?(?:[/?#]|$)/i.test(value))return false;
      const u=new URL(value);
      const hostname=u.hostname.toLowerCase();
      const labels=hostname.split('.');
      return u.protocol==='https:' && !u.username && !u.password && !u.hash && (!u.port||u.port==='443') &&
        hostname.length<=253 && labels.length>1 && labels.every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) &&
        !/\.(local|internal|localhost|test|invalid|example|lan|home|onion|localdomain|intranet|corp)$/i.test(hostname) &&
        !/^(?:[0-9]+|0x[0-9a-f]+)$/i.test(labels.at(-1)) &&
        ![...u.searchParams.keys()].some(k=>TRACKING_KEYS.has(k.toLowerCase())||k.toLowerCase().startsWith('utm_'));
    }catch{return false}
  };
  function updateLink(){
    const u=new URL('https://github.com/Zer-0ne/open-tool-index/issues/new');
    u.searchParams.set('title','Add: '+title);
    u.searchParams.set('body',text.value);
    // Avoid a huge URL with edited text. Keep the user's draft locally and
    // link to the blank issue screen for a deliberate copy/paste instead.
    if(u.toString().length>6000){
      next.href='https://github.com/Zer-0ne/open-tool-index/issues/new';
      copyStatus.textContent='Draft too long to prefill safely; copy it before opening the blank issue form.';
      return;
    }
    copyStatus.textContent='';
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
