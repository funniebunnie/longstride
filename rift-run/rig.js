// Whole drawings only. Use the same ground anchor and fit across the poses.
function pose(i,name,ms=420){
 const el=$('party').children[i]?.querySelector('.mon')
 if(!el||el.dying)return
 clearTimeout(el.frameTimer)
 el.motion?.cancel()
 const die=el.dying=name==='die',strike=name==='attack'||name==='cast'
 const time=die?(fast?700:1750):fast?Math.round(ms*.24):ms
 const frame=k=>{el.dataset.frame=k}
 frame(strike?'idle':'hurt')
 const at=(p,fn)=>{el.frameTimer=setTimeout(fn,time*p)}
 if(die)at(.16,()=>frame('die'))
 else if(strike)at(.21,()=>{frame('attack');at(.63,()=>frame('idle'))})
 else at(.82,()=>frame('idle'))
 if(reduced)return
 const steps=die?[[0,0],[.16,-5],[.35,0],[.65,0],[1,0]]:
   strike?[[0,0],[.2,-5],[.35,6],[.65,4],[.84,0],[1,0]]:
   [[0,0],[.15,-6],[.4,-4],[.78,0],[1,0]]
 el.motion=el.animate(steps.map(([offset,y])=>({offset,translate:'0 '+y+'px',opacity:die&&offset===1?0:1})),{duration:time,easing:'linear',fill:'forwards'})
}
