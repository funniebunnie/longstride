function sparkle(q,txt,ms){
 let e=document.createElement('span');e.className='spark';e.textContent=txt
 e.style.left=Math.min(86,Math.max(14,(q.reduce((s,i)=>s+X(i),0)/q.length+.5)*100/6))+'%'
 e.style.top=(q.reduce((s,i)=>s+Y(i),0)/q.length+.5)*100/5+'%'
 grid.append(e)
 e.animate([{transform:'translate(-50%,-20%) scale(.75)'},{transform:'translate(-50%,-65%) scale(1.15)',offset:.35},{transform:'translate(-50%,-115%)',opacity:0}],{duration:ms,fill:'both'}).finished.then(()=>e.remove())
}
function center(i){
 let r=$('party').children[i].getBoundingClientRect(),s=$('scene').getBoundingClientRect()
 return {x:r.left+r.width/2-s.left,w:r.width}
}
function popup(i,t,c,label=''){
 if(t[0]==='+')pose(i,'cast',800)
 let tag=document.createElement('span')
 tag.className='number';tag.innerHTML=(label?'<small>'+label+'</small>':'')+'<b></b>'
 let value=tag.querySelector('b')
 value.textContent=t
 tag.style.color=c;tag.style.left=center(i).x+'px';$('scene').append(tag)
 if(!reduced)tag.animate([{top:'53%',opacity:0,scale:'.6'},{top:'40%',opacity:1,scale:'1.08',offset:.45},{top:'43%',scale:'1',boxShadow:'0 0 20px '+c,offset:.7},{top:'43%',scale:'1'}],fast?120:590)
}
function drawHit(i,type){
 if(type<2)pose(i,'hurt',460)
 let {x,w}=center(i),art=document.createElementNS('http://www.w3.org/2000/svg','svg')
 art.setAttribute('class','effect');art.setAttribute('viewBox','0 0 120 150');art.setAttribute('preserveAspectRatio','none')
 art.style.left=x-w/2+'px';art.style.width=w+'px';art.style.color=combatColors[type]
 let d=['M109 23 Q90 74 7 122 Q78 63 109 23Z M95 60 Q66 109 18 125Z','M71 0 L28 62 L54 58 L28 137 L92 42 L67 48 L88 0Z M44 63 L17 91 L33 88 L9 121 L47 84 L30 87Z','M63 12 L50 40 L64 42 L49 73 L69 49 L61 44 L77 15Z M58 46 L32 35 L9 48 L33 39Z M65 44 L98 34 L108 14 L94 30Z'][type]
 if(!reduced&&!fast){
   const flash=document.createElement('span')
   flash.className='shock'
   flash.style.color=combatColors[type]
   flash.style.left=x+'px'
   $('scene').append(flash)
   setTimeout(()=>flash.remove(),450)
   const sprite=$('party').children[i].querySelector('.mon')
   sprite.classList.add('struck')
   setTimeout(()=>sprite.classList.remove('struck'),300)
 }
 art.innerHTML='<path d="'+d+'" fill="white" stroke="currentColor" stroke-width="2"/>'
 $('scene').append(art)
 let start=type===0?'inset(0 0 100% 100%)':'inset(0 0 100% 0)'
 art.animate(reduced?[{opacity:.6},{opacity:0}]:[{clipPath:start},{clipPath:'inset(0)',offset:.32},{opacity:1,offset:.65},{opacity:0}],fast?195:680).finished.then(()=>art.remove())
}
function shieldCard(head,text,guarded){
 let tag=document.createElement('aside');tag.className='impactCard'
 tag.style.color=guarded?'#8edcff':'#ff958a'
 tag.innerHTML='<strong>'+head+'</strong>'+(guarded?'<svg viewBox="0 0 70 76"><path d="M35 4L63 14V33Q61 57 35 71Q9 57 7 33V14Z" fill="#2864af" stroke="#bcefff" stroke-width="4"/><path d="M35 12L55 20V34Q54 49 35 61Z" fill="#82d2ff"/></svg>':'')+text
 grid.append(tag)
 if(!reduced)tag.animate([{scale:'.87',opacity:.3},{scale:'1.04'},{scale:'1'}],290)
}
function launch(i,d){
 if(d)pose(i,'attack',640)
 if(!d||reduced)return
 let r=$('party').children[i].getBoundingClientRect(),dest=grid.getBoundingClientRect()
 let dot=document.createElement('span'),x=r.left+r.width/2,y=r.top+r.height*.55
 dot.className='shot';dot.textContent=d;dot.style.left=x-23+'px';dot.style.top=y-23+'px';mainEl.append(dot)
 dot.animate([{transform:'scale(.1)',opacity:0},{opacity:1,offset:.12},{transform:'translate('+(dest.left+dest.width*.5-x)+'px,'+(dest.top+dest.height*.52-y)+'px) scale(1.15)'}],{duration:fast?100:300,delay:fast?20:265,fill:'backwards',easing:'ease-in'}).finished.then(()=>dot.remove())
}

function countTo(node,from,to,suffix,ms,prefix=''){
 cancelAnimationFrame(node.countFrame)
 function set(x){node.textContent=prefix+x+suffix}
 if(!ms||fast||reduced||from===to){set(to);return}
 const start=performance.now()
 function tick(now){
   let p=Math.min(1,Math.max(0,(now-start)/ms))
   set(Math.round(from+(to-from)*(1-(1-p)**2)))
   if(p<1)node.countFrame=requestAnimationFrame(tick)
 }
 tick(start)
}
async function dissolve(i){
 const btn=$('party').children[i],scene=$('scene')
 if(!reduced){
   const {x,w}=center(i),time=fast?700:1750
   pose(i,'die')
   const shards=range(18).map(j=>{
     let piece=document.createElement('i')
     piece.className='shard'
     piece.style.left=x+'px';piece.style.top='62%'
     piece.style.background=['#ffd888','#fff7df','#ff805c','#d994ff'][j%4]
     scene.append(piece)
     let dx=Math.cos(j*2.4)*w*(.18+j%4*.08),dy=Math.sin(j*2.4)*58
     return piece.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,offset:.25},{opacity:0,transform:'translate('+dx+'px,'+(dy-26)+'px) rotate(250deg) scale(.35)'}],{duration:time*.42,delay:time*.56,fill:'both'}).finished.then(()=>piece.remove())
   })
   await Promise.all(shards)
 }
 btn.style.visibility='hidden'
}

function lightDot(color,size,x,y,frames,ms,delay=0){
 const dot=document.createElement('i')
 dot.className='lightDot'
 dot.style.cssText='color:'+color+';width:'+size+'px;height:'+size+'px;left:'+x+'px;top:'+y+'px'
 document.body.append(dot)
 dot.animate(frames,{duration:ms,delay,fill:'both',easing:'ease-in-out'}).finished.then(()=>dot.remove())
}
function collectLight(q,k,count,ms){
 if(reduced||fast)return
 mainEl.style.setProperty('--heat',Math.min(1,count/8))
 const lane=[0,3,1,4,2][k],dest=(k===8?$('status'):$('totals').children[lane]).getBoundingClientRect()
 const color=combatColors[lane]||'#ffd3ff'
 const r=grid.getBoundingClientRect()
 q.forEach((idx,j)=>{
  const x=r.left+(X(idx)+.5)*r.width/6,y=r.top+(Y(idx)+.5)*r.height/5
  const dx=dest.left+dest.width/2-x,dy=dest.top+dest.height/2-y
  const arc=j%2?30:-30
  lightDot(color,6+Math.min(4,count/2),x,y,[{opacity:0,scale:.2},{opacity:1,scale:1,offset:.14},{transform:'translate('+(dx*.44+arc)+'px,'+dy*.54+'px)',offset:.5},{transform:'translate('+dx+'px,'+dy+'px)',opacity:1,scale:.7,offset:.92},{transform:'translate('+dx+'px,'+dy+'px)',opacity:0,scale:2}],Math.max(170,ms*.75),j*ms*.37/q.length)
 })
}
function burstLight(i,storm,count){
 if(reduced||fast)return
 const r=$('party').children[i].getBoundingClientRect()
 const color=combatColors[storm?1:0]
 for(let j=0;j<Math.min(20,5+count*2);j++){
   const rad=j*2.4,d=(28+Math.random()*r.width*.4)
   lightDot(color,2+Math.random()*3,r.left+r.width*.5,r.top+r.height*.54,[{opacity:0},{opacity:1,offset:.12},{transform:'translate('+Math.cos(rad)*d+'px,'+Math.sin(rad)*d+'px)',opacity:0}],320+Math.random()*220,65)
 }
}

// The large total travels independently of the bounded counter.
async function sendPower(from,dest,text,color){
 const r=dest.getBoundingClientRect(),el=document.createElement('b')
 el.className='volley';el.textContent=text
 const x=from.left+from.width/2,y=from.top+from.height/2
 el.style.cssText='left:'+x+'px;top:'+y+'px;color:'+color
 document.body.append(el)
 const dx=r.left+r.width/2-x,dy=r.top+r.height*.48-y
 await el.animate([{opacity:0,translate:'-50% -50%',scale:1.12},{opacity:1,offset:.15},{opacity:1,translate:'calc(-50% + '+dx+'px) calc(-50% + '+dy+'px)',scale:.65}],{duration:270,easing:'ease-in',fill:'both'}).finished
 el.remove()
}
