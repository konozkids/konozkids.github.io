const fs=require('fs'),vm=require('vm'); const ctx={console}; ctx.window=ctx; ctx.self=ctx; vm.createContext(ctx);
const files=fs.readdirSync('src/content').filter(f=>f.endsWith('.js'));
vm.runInContext(fs.readFileSync('src/content/_registry.js','utf8'),ctx);
for (const f of files) if(f!=='_registry.js'){ try{ vm.runInContext(fs.readFileSync('src/content/'+f,'utf8'),ctx);}catch(e){console.log('err',f,e.message.slice(0,80))} }
const K=ctx.K, C=K.content, L=C.lessons;
const bySec={}; let cards=0, cardE=new Set(), qpic=0, picE=new Set(), stories=0, spages=0, spE=new Set();
for(const l of L){ bySec[l.s]=(bySec[l.s]||0)+1; cards+=(l.cards||[]).length; (l.cards||[]).forEach(c=>cardE.add(c.e));
  (l.q||[]).forEach(q=>{ if(q.t==='pic'){ qpic++; (q.o||[]).forEach(o=>picE.add(o)); } });
  if(l.story){ stories++; spages+=l.story.pages.length; l.story.pages.forEach(p=>spE.add(p.e)); } }
const units=new Set(L.map(l=>l.s+'|'+l.unit));
const br=C.branchStories||[]; const brNodes=br.reduce((a,b)=>a+Object.keys(b.nodes).length,0);
const vx=C.vx||{}; const vxSteps=Object.values(vx).reduce((a,v)=>a+(v.steps||[]).length,0);
const vxScenes=new Set(); Object.values(vx).forEach(v=>(v.steps||[]).forEach(s=>vxScenes.add(s.scene)));
console.log(JSON.stringify({lessons:L.length,bySec,units:units.size,cards,uniqCardEmoji:cardE.size,qpic,uniqPicOptions:picE.size,stories,spages,uniqStoryEmoji:spE.size,branch:br.length,brNodes,vx:Object.keys(vx).length,vxSteps,vxScenes:vxScenes.size,store:(C.store||[]).length,badges:(C.badges||[]).length,confirm:(C.confirmables||[]).length},null,1));
console.log(Object.keys(vx).map(k=>k+':'+vx[k].steps.length).join(' '));
const freq={}; const add=(e)=>{ if(!e) return; for (const g of [...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(String(e))].map(x=>x.segment)) { if(/\p{Extended_Pictographic}/u.test(g)) freq[g]=(freq[g]||0)+1; } };
for(const l of L){ add(l.emoji); (l.cards||[]).forEach(c=>add(c.e)); (l.q||[]).forEach(q=>{ if(q.t==='pic') (q.o||[]).forEach(add); }); if(l.story) l.story.pages.forEach(p=>add(p.e)); }
(C.branchStories||[]).forEach(b=>Object.values(b.nodes).forEach(n=>add(n.e)));
const ks=Object.keys(freq); const multi=ks.filter(k=>freq[k]>=2).length;
console.log('uniqueEmoji',ks.length,'used>=2',multi,'used>=4',ks.filter(k=>freq[k]>=4).length);
console.log(ks.sort((a,b)=>freq[b]-freq[a]).slice(0,60).map(k=>k+freq[k]).join(' '));
const all=Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).map(k=>[k,freq[k]]);
fs.writeFileSync('/tmp/emoji_freq.json',JSON.stringify(all));
