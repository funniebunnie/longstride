// Each frame is a complete drawing, registered to the foot line by the atlas.
function pose(i,name,ms=420){
 const el=$('party').children[i]?.querySelector('.mon')
 if(!el||el.dying)return
 clearTimeout(el.frameTimer)
 el.motion?.cancel()
 const die=el.dying=name==='die',strike=name==='attack'||name==='cast'
 const time=die?(fast?700:1750):fast?Math.round(ms*.24):ms
 const frame=k=>{el.dataset.frame=k}
 const at=(p,fn)=>{el.frameTimer=setTimeout(fn,time*p)}
 if(el.classList.contains('full')){
   el.style.setProperty('--action',(die?time*.66:time)+'ms')
   frame(die?'die':strike?'attack':'hurt')
   if(!die)at(1,()=>frame('idle'))
 }else{
   frame(strike?'idle':'hurt')
   if(die)at(.16,()=>frame('die'))
   else if(strike)at(.21,()=>{frame('attack');at(.63,()=>frame('idle'))})
   else at(.82,()=>frame('idle'))
 }
 if(!reduced&&die)el.motion=el.animate([{opacity:1},{opacity:1,offset:.66},{opacity:0}],{duration:time,fill:'forwards'})
}
