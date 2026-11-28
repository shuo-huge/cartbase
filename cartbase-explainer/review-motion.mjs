// Local adapter for the bundled animation-map script's missing producer package.
import {chromium} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.cwd();
const data=JSON.parse(fs.readFileSync('timeline.json','utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 await page.evaluate(()=>document.fonts.ready);
 const map=await page.evaluate(()=>window.__timelines.main.getChildren().map(t=>({start:t.startTime(),end:t.endTime(),duration:t.duration(),targets:t.targets().map(e=>e.id||e.className),properties:Object.keys(t.vars).filter(k=>!['parent','duration','ease','immediateRender','overwrite','startAt','delay'].includes(k))})));
 const snapshots=[];
 for(let i=0;i<data.scenes.length;i++){
  const time=data.scenes[i].start+data.scenes[i].duration/2;
  const state=await page.evaluate(({time,i})=>{
   window.__timelines.main.seek(time);
   const scene=document.querySelector('#scene-'+i);
   const items=[...scene.querySelectorAll('[data-anim]')].map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent.trim().slice(0,40),opacity:+getComputedStyle(e).opacity,bounds:{x:r.x,y:r.y,w:r.width,h:r.height}}});
   return {sceneOpacity:+getComputedStyle(scene).opacity,items,visibleCaptions:[...document.querySelectorAll('.caption')].filter(e=>+getComputedStyle(e).opacity>.5).length};
  },{time,i});
  snapshots.push({time,chapter:data.scenes[i].chapter,...state});
 }
 const flags=snapshots.flatMap(s=>[...(s.visibleCaptions>1?[`${s.chapter}: overlapping captions`]:[]),...s.items.filter(e=>e.opacity<.99||e.bounds.x<0||e.bounds.y<0||e.bounds.x+e.bounds.w>1921||e.bounds.y+e.bounds.h>1081).map(e=>`${s.chapter}: ${e.text}`)]);
 fs.mkdirSync('.hyperframes/anim-map',{recursive:true});
 fs.writeFileSync('.hyperframes/anim-map/animation-map.json',JSON.stringify({duration:data.duration,totalTweens:map.length,tweens:map,sceneSnapshots:snapshots,flags,notes:['Scene crossfades intentionally overlap during the 0.6 second transition.','UI image zoom deliberately clips within its frame.','Narration holds are intentional. Caption timing follows Chinese speech word boundaries.']},null,2));
 await page.evaluate(()=>{window.__timelines.main.seek(3);document.querySelectorAll('.caption').forEach(e=>e.style.opacity='0')});
 await page.screenshot({path:'CartBase-封面.png'});
 console.log(JSON.stringify({tweens:map.length,scenes:snapshots.length,flags}));
}finally{await browser.close()}
