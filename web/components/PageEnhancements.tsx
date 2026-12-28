'use client';
import {useEffect,useRef} from 'react';
import {usePathname} from 'next/navigation';

export default function PageEnhancements(){
 const progress=useRef<HTMLDivElement>(null);
 const pathname=usePathname();
 useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame:number|undefined;
  let observer:IntersectionObserver|undefined;
  const refresh=()=>{
   frame=undefined;
   const root=document.documentElement;
   const distance=root.scrollHeight-root.clientHeight;
   const ratio=distance>0?Math.max(0,Math.min(1,window.scrollY/distance)):0;
   if(progress.current)progress.current.style.transform=`scaleX(${ratio})`;
  };
  const schedule=()=>{if(frame===undefined)frame=window.requestAnimationFrame(refresh);};
  const initMotion=()=>{
   observer?.disconnect();
   if(!motion.matches&&'IntersectionObserver' in window){
    observer=new IntersectionObserver(items=>{
     for(const item of items)if(item.isIntersecting){item.target.classList.add('editorial-reveal');observer?.unobserve(item.target);}
    },{threshold:.06});
    document.querySelectorAll('.section-heading,.category-section>div:first-child,.contribute-panel').forEach(el=>observer?.observe(el));
   } else document.querySelectorAll('.editorial-reveal').forEach(el=>el.classList.remove('editorial-reveal'));
  };
  refresh();initMotion();
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  motion.addEventListener('change',initMotion);
  // Filtering or paginating can change page height without a viewport resize.
  const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(schedule):undefined;
  resize?.observe(document.body);
  return()=>{observer?.disconnect();resize?.disconnect();motion.removeEventListener('change',initMotion);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);if(frame!==undefined)window.cancelAnimationFrame(frame)};
 },[pathname]);
 return <div className="scroll-progress" aria-hidden="true" ref={progress}/>;
}
