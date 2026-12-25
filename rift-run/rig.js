// Brings the monster drawings to life. Each drawing is a bendable mesh with joints, drawn on one shared WebGL canvas
// and copied to the monster's own canvas, so the hit and defeat effects in style.css still work on it.
// Joints use picture positions from 0 to 1, left to right and top to bottom.
//  part(x,y,rx,ry, pivotX,pivotY, {rot,dx,dy,sx,sy,speed,phase})  a soft oval area, such as a head
//  limb(pivotX,pivotY, tipX,tipY, width, {rot,speed,phase})       bends more towards the tip, such as a wing or blade
const part=(x,y,rx,ry,px,py,m)=>({x,y,rx,ry,px,py,...m}),limb=(px,py,tx,ty,wide,m)=>({limb:1,px,py,tx,ty,wide,...m})
const both=(px,py,tx,ty,wide,m)=>[limb(px,py,tx,ty,wide,m),limb(1-px,py,1-tx,ty,wide,{...m,rot:-m.rot})]
const rigs={
 duskfang:{glow:[.35,.85,1],dust:'#a8efff',rise:.5,joints:[
  part(.5,.56,.3,.24,.5,.36,{rot:.035,dy:.012,sx:.018,speed:1,phase:.5}),
  part(.5,.2,.62,.34,.5,.42,{rot:.012,sy:.028,sx:.022,speed:1}),
  ...both(.32,.36,0,.24,.3,{rot:.05,speed:1,phase:.7}),
  part(.64,.8,.17,.16,.62,.6,{rot:.07,dy:.012,speed:1,phase:1.4})]},
 stonehide:{burst:0.5,glow:[1,.55,.1],dust:'#ffb14a',rise:1,joints:[
  part(.48,.28,.24,.17,.48,.4,{rot:.03,dy:.014,speed:.8,phase:.6}),
  part(.5,.22,.7,.32,.5,.5,{sy:.03,sx:.02,speed:.8}),
  ...both(.24,.3,.12,.62,.34,{rot:.022,speed:.8,phase:.5})]},
 weaver:{glow:[1,.2,.7],dust:'#ff7fd0',rise:.6,joints:[
  part(.5,.46,.15,.16,.5,.58,{rot:.06,dy:.012,speed:1.5,phase:.4}),
  part(.5,.55,.3,.3,.5,.8,{sy:.035,sx:.02,speed:1.5}),
  ...both(.31,.42,.02,.03,.16,{rot:.13,speed:1.1,phase:.3}),
  ...both(.24,.62,.1,.44,.14,{rot:.05,speed:1.5,phase:1})]},
 warden:{burst:0.3,glow:[.3,.95,1],dust:'#8ff6ff',rise:1.5,joints:[
  part(.49,.12,.24,.15,.49,.24,{rot:.035,dy:.008,speed:.75,phase:.5}),
  part(.5,.32,.6,.3,.5,.6,{sy:.022,sx:.016,speed:.75}),
  limb(.24,.4,.03,1,.3,{rot:.07,speed:.9,phase:.8}),limb(.86,.4,.98,1,.2,{rot:-.08,speed:.9,phase:.2}),
  part(.66,.68,.24,.4,.62,.95,{rot:.012,dy:.008,speed:.75,phase:1})]},
 riftking:{burst:0.6,glow:[1,.35,.75],dust:'#ffa04d',rise:1.2,joints:[
  limb(.49,.46,.49,.05,.17,{rot:.05,speed:.8,phase:.4}),
  part(.49,.13,.13,.13,.49,.2,{rot:.05,dy:-.01,speed:.8,phase:1.3}),
  part(.49,.55,.22,.36,.49,.85,{sx:.03,sy:.012,speed:.8}),
  ...both(.35,.46,0,.5,.62,{rot:.1,speed:.8,phase:.2,squash:.07})]},
 mender:{burst:0.5,glow:[.45,1,.5],dust:'#c9ff8d',rise:.8,joints:[
  part(.5,.2,.62,.27,.5,.42,{rot:.032,dy:.008,speed:.7,phase:.4}),
  ...both(.42,.24,0,.1,.3,{rot:.035,speed:.7,phase:1.2}),
  part(.5,.56,.3,.26,.5,.75,{sx:.035,sy:.014,speed:.7})]},
 galeking:{dive:1.22,glow:[1,.95,.5],dust:'#fff3a0',rise:.4,float:.018,joints:[
  part(.5,.52,.13,.17,.5,.68,{rot:.05,dy:.01,speed:1.2,phase:.6}),
  part(.5,.74,.2,.24,.5,.9,{sx:.03,sy:.02,speed:1.2}),
  ...both(.4,.66,0,.12,.6,{rot:.11,speed:1.2,phase:.1,squash:.05})]}
}
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const G=20,pics={},glc=document.createElement('canvas')
let gl=null,prog,loc,vbo,uvb,ibo
function startGL(){
 gl=glc.getContext('webgl',{premultipliedAlpha:true,antialias:true,alpha:true});if(!gl)return
 const make=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
 prog=gl.createProgram()
 gl.attachShader(prog,make(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 t;varying vec2 v;void main(){v=t;gl_Position=vec4(p,0.,1.);}'))
 // Pulses the monster's own glowing colour, adds a thin light edge so dark monsters stand out, and flashes white when hit.
 gl.attachShader(prog,make(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec3 glow;uniform float pulse,flash,alpha;uniform vec2 px;
 float A(vec2 q){return texture2D(s,v+q*px).a;}
 void main(){vec4 c=texture2D(s,v);
 float o=max(max(max(A(vec2(1.,0.)),A(vec2(-1.,0.))),max(A(vec2(0.,1.)),A(vec2(0.,-1.)))),max(max(A(vec2(.7,.7)),A(vec2(-.7,.7))),max(A(vec2(.7,-.7)),A(vec2(-.7,-.7)))));
 vec3 k=c.a>.01?c.rgb/c.a:vec3(0.);float hi=max(k.r,max(k.g,k.b)),lo=min(k.r,min(k.g,k.b));
 float g=smoothstep(.93,.995,dot(normalize(k+.001),normalize(glow)))*smoothstep(.45,.8,hi)*smoothstep(.12,.4,hi-lo);
 k+=glow*g*pulse;k=mix(k,vec3(1.),flash);
 float rim=o*(1.-c.a)*.55;vec3 edge=mix(glow,vec3(1.),.55);
 gl_FragColor=vec4(min(k,1.)*c.a+edge*rim,c.a+rim)*alpha;}`))
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog)
 loc=Object.fromEntries(['glow','pulse','flash','alpha','px'].map(n=>[n,gl.getUniformLocation(prog,n)]))
 const uv=[],id=[]
 for(let y=0;y<=G;y++)for(let x=0;x<=G;x++){uv.push(x/G,y/G);if(x<G&&y<G){const a=y*(G+1)+x;id.push(a,a+1,a+G+1,a+1,a+G+2,a+G+1)}}
 uvb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,uvb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW)
 const t=gl.getAttribLocation(prog,'t');gl.enableVertexAttribArray(t);gl.vertexAttribPointer(t,2,gl.FLOAT,false,0,0)
 vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
 const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(id),gl.STATIC_DRAW)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 for(const q of Object.values(pics))q.tex=null
}
try{startGL()}catch(e){gl=null;console.warn('Drawing without animation:',e.message)}
glc.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null})
glc.addEventListener('webglcontextrestored',startGL)
function picture(name){
 if(!pics[name]){const im=new Image(),q=pics[name]={im,tex:null,ok:false};im.onload=()=>q.ok=true;im.src='./art/'+name+'.webp'}
 const q=pics[name];if(!q.ok)return null
 if(gl&&!q.tex){
  const c=document.createElement('canvas');c.width=512;c.height=1024;if(q.im.width>q.im.height*.8)c.width=1024
  c.getContext('2d').drawImage(q.im,6,6,c.width-12,c.height-12)
  q.w=c.width;q.h=c.height;q.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,q.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)
 }
 return q
}
// Works out where each mesh point goes. Units are monster heights, with y pointing up from the ground.
const pts=new Float32Array((G+1)*(G+1)*2)
function bend(size,joints,t,power,jolt){
 const [w,h]=size,now=joints.map(j=>{
  const s=Math.sin(t*j.speed*2.1+(j.phase||0)*-1.2)+.25*Math.sin(t*j.speed*3.7+(j.phase||0)*2)
  const a=(j.rot||0)*s*power;return {j,s,c:Math.cos(a),n:Math.sin(a)}
 })
 let k=0
 for(let gy=0;gy<=G;gy++)for(let gx=0;gx<=G;gx++){
  const u=gx/G,v=gy/G;let X=(u-.5)*w,Y=(1-v)*h,ox=0,oy=0
  for(const {j,s,c,n} of now){
   const px=(j.px-.5)*w,py=(1-j.py)*h,dx=X-px,dy=Y-py;let f
   if(j.limb){
    const tx=(j.tx-j.px)*w,ty=(j.py-j.ty)*h,len=Math.hypot(tx,ty),al=(dx*tx+dy*ty)/len/len,off=Math.abs(dx*ty-dy*tx)/len
    if(al<=0)continue
    f=Math.min(1.2,al)**1.35*(1-smooth(.55,1,off/(j.wide*h)))
   }else{
    const d=Math.hypot((u-j.x)/j.rx,(v-j.y)/j.ry);if(d>=1)continue
    f=1-smooth(.35,1,d)
   }
   const sx=1+(j.sx||0)*s*power-(j.squash||0)*Math.max(0,s)*power,sy=1+(j.sy||0)*s*power
   ox+=f*((dx*sx*c-dy*sy*n)-dx+(j.dx||0)*s*power);oy+=f*((dx*sx*n+dy*sy*c)-dy+(j.dy||0)*s*power)
  }
  // Impacts ripple up through the body while the feet stay planted.
  if(jolt)ox+=jolt*(Y/h)**1.5*Math.sin(t*46-Y*5)
  pts[k++]=X+ox;pts[k++]=Y+oy
 }
}
function stamp(name,size,o){
 const q=picture(name);if(!q)return false
 const {W,H,unit,cx,base}=o.view
 bend(size,o.joints||[],o.t,1.55*(o.power??1),o.jolt||0)
 const padX=1+12/(q.w-12)/1,padY=1+12/(q.h-12)
 for(let k=0;k<pts.length;k+=2){
  const x=pts[k]*padX*(o.sx||1)*unit+cx+(o.dx||0)*unit,y=((pts[k+1]-size[1]/2)*padY+size[1]/2)*(o.sy||1)*unit+(o.dy||0)*unit+base
  pts[k]=x/W*2-1;pts[k+1]=y/H*2-1
 }
 gl.bindTexture(gl.TEXTURE_2D,q.tex);gl.bufferData(gl.ARRAY_BUFFER,pts,gl.DYNAMIC_DRAW)
 gl.uniform3fv(loc.glow,o.glow);gl.uniform1f(loc.pulse,o.pulse||0);gl.uniform1f(loc.flash,o.flash||0);gl.uniform1f(loc.alpha,o.alpha??1)
 const edge=o.edge/(unit*size[1])*1;gl.uniform2f(loc.px,edge*size[1]/size[0],edge)
 gl.drawElements(gl.TRIANGLES,G*G*6,gl.UNSIGNED_SHORT,0);return true
}
const ease=x=>1-(1-x)**3
// How far the monster is through a move, from 0 to 1, or -1 when it is just standing.
function moment(el,now){
 if(!el.act)return -1
 const p=(now-el.act.at)/el.act.ms;if(p>=1){el.act=null;return -1}return Math.max(0,p)
}
function drawMon(el,now){
 const m=monsters[el.dataset.k],r=rigs[m.key],cv=el.firstElementChild,bw=el.clientWidth,bh=el.clientHeight;if(!bw||!bh)return
 const dpr=Math.min(2,devicePixelRatio||1),W=Math.round(bw*1.7*dpr),H=Math.round(bh*1.42*dpr),c=cv.getContext('2d')
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const unit=Math.min(bh,bw/m.w)*dpr,view={W,H,unit,cx:W/2,base:bh*.12*dpr},idle=m.poses.idle[0]
 el.t0??=Math.random()*20;const still=reduced?0:1,t=still*(now/1000+el.t0)
 if(!gl||reduced){
  // Keep the drawn attack frames on devices without a WebGL context.
  const p=moment(el,now),name=p<0?'':el.act.name
  const base=picture(m.key+'-idle1'),attack=picture(m.key+'-attack1')
  const striking=attack&&name==='attack'&&p>=.30&&p<.88
  const q=striking?attack:base
  if(!q)return
  const [w,h]=striking?m.poses.attack[0]:idle
  const motion=reduced?0:Math.sin(Math.PI*Math.max(0,p))
  const scale=unit*(1+motion*(striking?.13:name==='hurt'?-.05:.04)+still*.008*Math.sin(t*2))
  c.clearRect(0,0,W,H)
  c.save()
  if(name==='hurt'||name==='cast')c.filter='brightness('+(1+motion*.6)+')'
  c.drawImage(q.im,(W-w*scale)/2,H-view.base-h*scale,w*scale,h*scale)
  c.restore()
  return
 }
 if(glc.width<W||glc.height<H){glc.width=Math.max(glc.width,W);glc.height=Math.max(glc.height,H)}
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
 const p=moment(el,now),name=p<0?'':el.act.name,strike=m.poses.attack&&picture(m.key+'-attack1')?m.poses.attack[0]:null
 const beat=.5+.5*Math.sin(t*2.3),common={view,t,glow:r.glow,joints:r.joints,edge:1.15*dpr,pulse:.1+.32*beat}
 let hover=(r.float||0)*Math.sin(t*2.2)
 const breath=1+.011*Math.sin(t*2)*still
 let done
 if(name==='attack'){
  if(p<.3){ // Crouch back and charge up.
   const k=ease(p/.3)
   done=stamp(m.key+'-idle1',idle,{...common,sx:1+.05*k,sy:1-.13*k,dy:.03*k,power:1.6,pulse:.4+1.3*k,jolt:.008*k})
  }else if(!strike){ // No drawn strike yet, so lunge with the standing picture.
   const k=Math.sin((p-.3)/.7*Math.PI);done=stamp(m.key+'-idle1',idle,{...common,sx:1+.32*k,sy:1+.32*k,dy:-.14*k,power:2.2,pulse:1,jolt:.02*k})
  }else{ // Burst towards the player, hold the blow, then settle.
   const q=(p-.3)/.7,go=ease(Math.min(1,q/.16)),back=smooth(.56,.86,q),size=(.84+(.42*go-.26*back)+.035*Math.sin(q*30)*(1-back)*(q>.16))*(1+((r.dive||1)-1)*go*(1-back))
   const o={...common,joints:[],dy:hover-.12*go*(1-back),pulse:1.1*(1-back)+.2}
   if(q<.34)for(const [f,a] of [[.8,.18],[.9,.3]])stamp(m.key+'-attack1',strike,{...o,sx:size*f,sy:size*f,dy:o.dy+.05*(1-f)*4,alpha:a*(1-q/.34)})
   done=stamp(m.key+'-attack1',strike,{...o,sx:size,sy:size,jolt:.03*(1-smooth(.1,.6,q)),flash:.55*(1-smooth(0,.1,q)),alpha:1-smooth(.8,1,q)})
   if(q>.72)stamp(m.key+'-idle1',idle,{...common,sx:1+.06*(1-smooth(.72,1,q)),sy:breath,dy:hover,alpha:smooth(.72,.9,q)})
  }
 }else if(name==='hurt'){
  const k=Math.sin(Math.min(1,p*1.25)*Math.PI),z=1-p
  done=stamp(m.key+'-idle1',idle,{...common,sx:1-.07*k,sy:1-.05*k,dx:.05*Math.sin(p*34)*z,dy:.03*k,power:3.2*z+1,jolt:.05*z,flash:.75*(1-smooth(0,.35,p))})
 }else if(name==='cast'){
  const k=Math.sin(p*Math.PI)
  done=stamp(m.key+'-idle1',idle,{...common,sx:1+.05*k,sy:1+.08*k,dy:hover+.03*k,power:1+1.2*k,pulse:.4+1.5*k})
 }else done=stamp(m.key+'-idle1',idle,{...common,sy:breath,dy:hover})
 if(!done)return
 c.clearRect(0,0,W,H);c.drawImage(glc,0,glc.height-H,W,H,0,0,W,H)
 if(still)dust(c,el,m,r,view,t,name,p)
}
// Sparks drift off the monster. Moves throw out more of them, and attacks leave claw marks.
function dust(c,el,m,r,{W,H,unit,base},t,name,p){
 c.save();c.globalCompositeOperation='lighter';c.fillStyle=r.dust
 const many=name==='cast'?16:7
 for(let i=0;i<many;i++){
  const life=(t*(.22+i%3*.05)*(name==='cast'?2.4:1)+i*.137)%1,x=W/2+(((i*.618+Math.floor(t*.25+i*.137)*.37)%1)-.5)*m.w*unit*1.05+Math.sin(t*1.6+i)*unit*.02
  const y=H-base-unit*(.12+i%4*.16)-life*unit*.42*r.rise,s=unit*(.006+i%3*.004)*(name==='cast'?1.7:1)
  c.globalAlpha=Math.sin(life*Math.PI)*.8;c.beginPath();c.moveTo(x,y-s*2);c.lineTo(x+s,y);c.lineTo(x,y+s*2);c.lineTo(x-s,y);c.fill()
 }
 if(name==='attack'&&p>.33&&p<.72&&r.burst){
  const q=(p-.33)/.39,go=ease(q),x=W/2,y=H-base-unit*r.burst;c.strokeStyle=c.fillStyle=r.dust;c.lineCap='round'
  c.globalAlpha=(1-q)**2*.8;c.lineWidth=unit*.05*(1-q);c.beginPath();c.ellipse(x,y,unit*(.1+.5*go),unit*(.07+.34*go),0,0,7);c.stroke()
  for(let i=0;i<14;i++){
   const an=i*2.4+.3,d=unit*(.16+(.36+i%3*.1)*go),l=unit*.13*(1-q);c.globalAlpha=(1-q)**1.4;c.lineWidth=unit*.018*(1-q*.5)
   c.beginPath();c.moveTo(x+Math.cos(an)*d,y+Math.sin(an)*d*.7);c.lineTo(x+Math.cos(an)*(d+l),y+Math.sin(an)*(d+l)*.7);c.stroke()
  }
 }else if(name==='attack'&&p>.33&&p<.72){
  const q=(p-.33)/.39,go=ease(Math.min(1,q*2.2));c.strokeStyle='#fff';c.shadowColor=r.dust;c.shadowBlur=unit*.06;c.lineCap='round'
  for(let i=-1;i<2;i++){
   const x=W/2+i*unit*.17,y=H-base-unit*.62;c.globalAlpha=(1-q)**1.3
   c.lineWidth=unit*.026*(1-q*.6);c.beginPath();c.moveTo(x+unit*.24,y-unit*.12);c.quadraticCurveTo(x+unit*(.24-.12*go),y+unit*.3*go,x+unit*(.24-.42*go),y+unit*.62*go);c.stroke()
  }
 }
 c.restore()
}
let lastDraw=0
function rigLoop(now){
 requestAnimationFrame(rigLoop)
 if(document.hidden||now-lastDraw<24||document.querySelector('#modal[open]'))return
 lastDraw=now
 for(const el of document.querySelectorAll('.foe .mon'))if(el.parentNode.style.visibility!=='hidden')drawMon(el,now)
}
// Called by the combat code: attack, hurt or cast.
function pose(i,name,ms=420){
 const btn=$('party').children[i],el=btn&&btn.querySelector('.mon');if(!el||btn.classList.contains('dead')&&name!=='hurt')return
 el.act={name,at:performance.now(),ms:(name==='attack'?1000:ms)*(fast?.4:1)}
}
requestAnimationFrame(rigLoop)
