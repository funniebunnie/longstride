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
 tag.className='number';tag.innerHTML=(label?'<small>'+label+'</small>':'')+t
 tag.style.color=c;tag.style.left=center(i).x+'px';$('scene').append(tag)
 if(!reduced)tag.animate([{top:'52%',opacity:0},{top:'39%',opacity:1},{top:'43%'}],fast?85:320)
}
function drawHit(i,type){
 if(type<2)pose(i,'hurt',460)
 let {x,w}=center(i),art=document.createElementNS('http://www.w3.org/2000/svg','svg')
 art.setAttribute('class','effect');art.setAttribute('viewBox','0 0 120 150');art.setAttribute('preserveAspectRatio','none')
 art.style.left=x-w/2+'px';art.style.width=w+'px';art.style.color=combatColors[type]
 let d=['M109 23 Q90 74 7 122 Q78 63 109 23Z M95 60 Q66 109 18 125Z','M71 0 L28 62 L54 58 L28 137 L92 42 L67 48 L88 0Z M44 63 L17 91 L33 88 L9 121 L47 84 L30 87Z','M63 12 L50 40 L64 42 L49 73 L69 49 L61 44 L77 15Z M58 46 L32 35 L9 48 L33 39Z M65 44 L98 34 L108 14 L94 30Z'][type]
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
 dot.animate([{transform:'scale(.7)'},{transform:'translate('+(dest.left+dest.width*.5-x)+'px,'+(dest.top+dest.height*.52-y)+'px) scale(1.15)'}],{duration:fast?120:510,easing:'ease-in'}).finished.then(()=>dot.remove())
}
