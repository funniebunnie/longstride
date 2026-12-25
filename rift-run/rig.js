// Brings the monster drawings to life. Each drawing is a bendable mesh with joints, drawn on one shared WebGL canvas
// and copied to the monster's own canvas, so the hit and defeat effects in style.css still work on it.
// Joints use picture positions from 0 to 1, left to right and top to bottom.
//  part(x,y,rx,ry, pivotX,pivotY, {rot,dx,dy,sx,sy,speed,phase})  a soft oval area, such as a head
//  limb(pivotX,pivotY, tipX,tipY, width, {rot,speed,phase})       bends more towards the tip, such as a wing or blade
const part=(x,y,rx,ry,px,py,m)=>({x,y,rx,ry,px,py,...m}),limb=(px,py,tx,ty,wide,m)=>({limb:1,px,py,tx,ty,wide,...m})
const both=(px,py,tx,ty,wide,m)=>[limb(px,py,tx,ty,wide,m),limb(1-px,py,1-tx,ty,wide,{...m,rot:-m.rot})]
const rigs={
 duskfang:{wave:.012,flair:['stalk','shake','hop'],glow:[.2,.95,1],dust:'#a8efff',rise:.5,joints:[
  part(.5,.32,.3,.24,.5,.5,{rot:.09,dy:.016,speed:1.2,phase:.4}),
  part(.5,.1,.36,.2,.5,.3,{rot:.05,sy:.05,speed:1.6,phase:1}),
  part(.5,.6,.3,.22,.5,.75,{sx:.05,sy:.02,speed:1.2,phase:1}),
  part(.5,.45,.7,.4,.5,.8,{rot:.025,speed:1.2})]},
 stonehide:{lean:.045,turn:.045,flair:['roar','stalk','shake'],burst:0.5,glow:[1,.5,.05],dust:'#ffb14a',rise:1,joints:[
  part(.5,.15,.16,.18,.5,.27,{rot:.07,dy:.012,speed:.8,phase:.6}),
  part(.5,.45,.45,.45,.5,.8,{sx:.025,sy:.035,speed:.8}),
  ...both(.3,.3,.08,.65,.42,{rot:.09,speed:.8,phase:.5})]},
 weaver:{burst:.5,wave:.006,flair:['stalk','shake','roar'],glow:[1,.8,.1],dust:'#ffb3dc',rise:.6,joints:[
  part(.5,.76,.16,.2,.5,.65,{rot:.1,dy:.02,speed:1.3,phase:.4}),
  part(.5,.45,.22,.3,.5,.65,{sx:.05,sy:.05,speed:1.1}),
  ...both(.33,.42,.36,.02,.2,{rot:.13,speed:1.5,phase:.3}),
  ...both(.4,.6,.1,.6,.24,{rot:.05,speed:1.7,phase:1})]},
 warden:{lean:.06,wave:.014,flair:['stalk','hop','roar'],burst:0.45,glow:[1,.8,.1],dust:'#ffe79a',rise:1.5,joints:[
  part(.52,.26,.22,.26,.52,.44,{rot:.06,dy:.012,speed:1.1,phase:.4}),
  limb(.55,.12,.57,0,.1,{rot:.22,speed:2,phase:1}),
  limb(.3,.5,.12,.85,.25,{rot:.12,speed:1.1,phase:.8}),
  part(.84,.76,.2,.26,.8,.6,{rot:.06,dy:.012,speed:1.1,phase:1.4}),
  part(.5,.6,.3,.2,.5,.8,{sx:.03,sy:.025,speed:1.1})]},
 riftking:{wave:.012,flair:['roar','flap','stalk'],burst:0.6,glow:[1,.3,.05],dust:'#ffa04d',rise:1.2,joints:[
  part(.5,.16,.14,.2,.5,.36,{rot:.09,dy:.012,speed:.9,phase:.5}),
  part(.5,.62,.2,.34,.5,.9,{sx:.05,sy:.02,speed:.9}),
  part(.86,.78,.2,.2,.74,.93,{rot:.13,speed:1.2,phase:1.2}),
  ...both(.34,.4,.08,.25,.95,{rot:.12,speed:1.1,phase:.2,squash:.05})]},
 mender:{wave:.012,flair:['hop','shake','stalk'],burst:0.5,glow:[1,.7,.1],dust:'#c9ff8d',rise:.8,joints:[
  part(.5,.26,.75,.34,.5,.52,{rot:.055,dy:.012,speed:.9,phase:.4}),
  ...both(.22,.25,.18,.44,.09,{rot:.3,speed:1.8,phase:1}),
  part(.5,.62,.26,.2,.5,.8,{sx:.05,sy:.025,speed:.9})]},
 galeking:{wave:.012,flair:['flap','roar','shake'],dive:1.22,glow:[1,.8,.1],dust:'#bdf6ff',rise:.4,float:.045,joints:[
  part(.5,.42,.1,.17,.5,.55,{rot:.1,dy:.01,speed:1.2,phase:.6}),
  part(.5,.88,.18,.2,.5,.7,{rot:.09,sy:.04,speed:1.4,phase:1}),
  ...both(.42,.55,.12,.05,.95,{rot:.13,speed:1.6,phase:.1,squash:.05})]},
 emberling:{pace:1.5,wave:.03,lean:.05,flair:['hop','roar','stalk'],glow:[1,.75,.1],dust:'#ffb14a',rise:1.5,joints:[
  part(.5,.36,.24,.3,.5,.6,{rot:.07,dy:.018,speed:1.4,phase:.4}),
  part(.5,.1,.4,.3,.5,.4,{sy:.12,rot:.05,speed:3,phase:1}),
  part(.5,.75,.24,.22,.5,.95,{sx:.06,sy:.03,speed:1.4}),
  limb(.76,.85,.98,.65,.3,{rot:.16,speed:1.8,phase:.8})]},
 gloomcap:{burst:.5,pace:1.3,wave:.01,lean:.07,flair:['hop','stalk','shake'],glow:[1,.3,.3],dust:'#ffd0a8',rise:.9,joints:[
  part(.52,.27,.62,.32,.52,.52,{rot:.075,sy:.05,sx:-.03,speed:1.3}),
  part(.55,.72,.26,.24,.55,.95,{sx:.05,sy:.03,speed:1.3,phase:1}),
  limb(.3,.72,.08,.95,.2,{rot:.24,speed:1.5,phase:.8})]},
 gelmaw:{burst:.5,pace:1.4,wave:.028,lean:.05,flair:['wobble','hop','wobble'],glow:[1,.55,.05],dust:'#ffe27a',rise:.8,joints:[
  part(.5,.7,.7,.6,.5,1,{sy:.06,sx:-.05,speed:1.5}),
  part(.52,.26,.36,.32,.52,.5,{rot:.1,dy:.025,speed:1.2,phase:1}),
  ...both(.4,.75,.05,.9,.3,{rot:.05,speed:2,phase:.5})]},
 voltbat:{pace:1.7,float:.07,lean:.03,flair:['flap','shake','flap'],glow:[1,.9,.1],dust:'#fff08a',rise:.4,joints:[
  part(.51,.55,.16,.5,.51,.6,{rot:.06,dy:.02,speed:2,phase:.6}),
  ...both(.4,.48,.02,.2,.9,{rot:.24,speed:3,phase:.1,squash:.05}),
  ...both(.44,.32,.42,.05,.25,{rot:.12,speed:1.6,phase:1})]},
 shardeye:{pace:1.1,float:.06,lean:.02,turn:.07,flair:['flap','shake','stalk'],glow:[1,.1,.6],dust:'#ff9ae0',rise:.8,joints:[
  part(.46,.66,.36,.38,.46,.66,{rot:.08,sx:.03,sy:.03,speed:.8}),
  part(.5,.2,.36,.28,.48,.42,{rot:.05,sy:.05,speed:1.1,phase:.6}),
  ...both(.25,.5,.02,.42,.3,{rot:.14,speed:1.2,phase:1})]},
 foxfire:{wave:.02,flair:['stalk','hop','roar'],glow:[.2,.85,1],dust:'#8fd4ff',rise:1.2,joints:[
  part(.5,.32,.15,.2,.5,.5,{rot:.09,dy:.012,speed:1,phase:.5}),
  ...both(.42,.62,.12,.22,.5,{rot:.12,speed:1.1,phase:.6}),
  ...both(.4,.78,.03,.7,.28,{rot:.1,speed:1.3,phase:1.4}),
  part(.5,.1,.3,.25,.5,.4,{rot:.06,sy:.04,speed:1.2,phase:1})]},
 thornmaw:{burst:.6,wave:.02,lean:.075,flair:['roar','stalk','shake'],glow:[1,.2,.6],dust:'#ffb0d4',rise:.7,joints:[
  part(.46,.36,.34,.38,.46,.55,{rot:.07,sx:.03,sy:.03,speed:1.1,phase:.4}),
  part(.44,.42,.12,.16,.44,.55,{dy:.02,rot:.05,speed:1.1,phase:.8}),
  part(.93,.5,.07,.2,.9,.36,{rot:.12,speed:1.6,phase:1}),
  part(.5,.55,.7,.4,.5,.9,{rot:.02,sy:.02,speed:1.1})]},
 frostreaper:{float:.05,wave:.024,lean:.045,flair:['flap','stalk','shake'],glow:[.2,.9,1],dust:'#baf6ff',rise:.6,joints:[
  part(.45,.28,.24,.16,.45,.42,{rot:.08,dy:.01,speed:1.1,phase:.5}),
  limb(.36,.42,.4,.02,.7,{rot:.09,speed:1,phase:.9}),
  part(.48,.92,.6,.32,.48,.6,{rot:.06,sx:.06,speed:1.4,phase:1})]},
 dunestinger:{wave:0,lean:.03,turn:.045,flair:['stalk','shake','roar'],glow:[.1,.95,.85],dust:'#8ff5e6',rise:.5,joints:[
  limb(.5,.42,.52,.02,.5,{rot:.13,speed:1,phase:.3}),
  part(.5,.6,.2,.26,.5,.85,{sx:.04,sy:.04,speed:1.2}),
  part(.5,.84,.13,.14,.5,.75,{dy:.02,rot:.07,speed:1.2,phase:1}),
  ...both(.36,.72,.24,.96,.3,{rot:.1,speed:1.4,phase:.8})]},
 magmawyrm:{burst:.6,wave:.012,lean:.08,flair:['stalk','roar','sway'],glow:[1,.55,.05],dust:'#ffae4d',rise:1.4,joints:[
  limb(.5,.8,.5,.1,.9,{rot:.09,speed:.9,phase:.3}),
  part(.5,.2,.16,.17,.5,.34,{rot:.09,dy:.018,speed:1.1,phase:1}),
  ...both(.36,.3,.04,.16,.4,{rot:.07,speed:1.3,phase:.6,squash:.05}),
  part(.82,.69,.13,.12,.76,.79,{rot:.2,speed:1.6,phase:1})]}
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
 gl.attachShader(prog,make(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec3 glow;uniform float pulse,flash,alpha,gone;uniform vec2 px;
 float A(vec2 q){return texture2D(s,v+q*px).a;}
 void main(){vec4 c=texture2D(s,v);
 float o=max(max(max(A(vec2(1.,0.)),A(vec2(-1.,0.))),max(A(vec2(0.,1.)),A(vec2(0.,-1.)))),max(max(A(vec2(.7,.7)),A(vec2(-.7,.7))),max(A(vec2(.7,-.7)),A(vec2(-.7,-.7)))));
 vec3 k=c.a>.01?c.rgb/c.a:vec3(0.);float hi=max(k.r,max(k.g,k.b)),lo=min(k.r,min(k.g,k.b));
 float g=smoothstep(.93,.995,dot(normalize(k+.001),normalize(glow)))*smoothstep(.45,.8,hi)*smoothstep(.12,.4,hi-lo);
 k+=glow*g*pulse;k=mix(k,vec3(1.),flash);
 float rim=o*(1.-c.a)*.55;vec3 edge=mix(glow,vec3(1.),.55);
 vec4 o4=vec4(min(k,1.)*c.a+edge*rim,c.a+rim);
 if(gone>0.){float n=.5+.22*sin(v.x*27.+2.*sin(v.y*19.))+.22*sin(v.y*33.+2.*sin(v.x*23.)),d=n*.55+v.y*.45-gone*1.12+.03;
  if(d<0.)discard;float f=1.-smoothstep(0.,.13,d);o4.rgb=mix(o4.rgb,mix(glow,vec3(1.),.45)*o4.a,f);}
 gl_FragColor=o4*alpha;}`))
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog)
 loc=Object.fromEntries(['glow','pulse','flash','alpha','gone','px'].map(n=>[n,gl.getUniformLocation(prog,n)]))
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
 if(!pics[name]){const im=new Image(),q=pics[name]={im,tex:null,ok:false};im.onload=()=>q.ok=true;im.src='./art/'+name+'.webp?v=20261225011726'}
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
function bend(size,joints,t,power,jolt,o){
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
  const up=Math.max(0,Y/h),side=2*X/w
  // Turning moves the middle more than the edges, which reads as depth. Leaning keeps the feet planted.
  ox+=(o.turn||0)*(1-side*side)*w*up**.7+(o.lean||0)*up**1.4*h
  oy-=Math.abs(o.lean||0)*up*.12*h
  if(o.wave){ox+=o.wave*Math.sin(t*4.2-up*6+side*1.5)*up*(.35+.65*Math.abs(side));oy+=o.wave*.6*Math.sin(t*3.6+side*4-up*2)*up}
  pts[k++]=X+ox;pts[k++]=Y+oy
 }
}
function stamp(name,size,o){
 const q=picture(name);if(!q)return false
 const {W,H,unit,cx,base}=o.view
 bend(size,o.joints||[],o.t,2*(o.power??1),o.jolt||0,o)
 const padX=1+12/(q.w-12)/1,padY=1+12/(q.h-12)
 for(let k=0;k<pts.length;k+=2){
  const x=pts[k]*padX*(o.sx||1)*unit+cx+(o.dx||0)*unit,y=((pts[k+1]-size[1]/2)*padY+size[1]/2)*(o.sy||1)*unit+(o.dy||0)*unit+base
  pts[k]=x/W*2-1;pts[k+1]=y/H*2-1
 }
 gl.bindTexture(gl.TEXTURE_2D,q.tex);gl.bufferData(gl.ARRAY_BUFFER,pts,gl.DYNAMIC_DRAW)
 gl.uniform3fv(loc.glow,o.glow);gl.uniform1f(loc.pulse,(o.pulse||0)*.4);gl.uniform1f(loc.flash,o.flash||0);gl.uniform1f(loc.alpha,o.alpha??1);gl.uniform1f(loc.gone,o.gone||0)
 const edge=o.edge/(unit*size[1])*1;gl.uniform2f(loc.px,edge*size[1]/size[0],edge)
 gl.drawElements(gl.TRIANGLES,G*G*6,gl.UNSIGNED_SHORT,0);return true
}
const ease=x=>1-(1-x)**3
// How far the monster is through a move, from 0 to 1, or -1 when it is just standing.
function moment(el,now){
 if(!el.act)return -1
 const p=(now-el.act.at)/el.act.ms;if(p>=1){el.act=null;return -1}return Math.max(0,p)
}
// Small personal moves that break up the idle. Each returns changes to the standing pose, with p going from 0 to 1.
const flairs={
 roar:p=>{const d=Math.sin(Math.min(1,p/.3)*Math.PI/2)*(1-smooth(.22,.36,p)),u=smooth(.25,.4,p)*(1-smooth(.72,1,p));return {sx:1+.05*d+.05*u,sy:1-.1*d+.12*u,jolt:.018*u,power:1+.8*u,pulse:1.3*u}},
 hop:p=>{const q=p*2%1,d=smooth(0,.18,q)*(1-smooth(.18,.3,q))+smooth(.72,.82,q)*(1-smooth(.82,1,q)),j=q>.24&&q<.78?Math.sin((q-.24)/.54*Math.PI):0;return {sx:1+.13*d-.05*j,sy:1-.17*d+.09*j,dy:.2*j,lean:(p<.5?1:-1)*.07*j}},
 flap:p=>{const k=Math.sin(p*Math.PI);return {dy:.13*k+.03*Math.sin(p*25)*k,power:1+.9*k,sy:1+.05*k,pulse:.7*k}},
 shake:p=>{const k=Math.sin(p*Math.PI);return {jolt:.035*k,lean:.05*Math.sin(p*40)*k,turn:.05*Math.sin(p*32)*k,power:1+.8*k,pulse:.9*k}},
 stalk:p=>{const k=Math.sin(p*Math.PI),s=Math.sin(p*Math.PI*4);return {sx:1+.13*k,sy:1+.13*k,dy:-.05*k+.02*Math.abs(s)*k,lean:.06*s*k,turn:.05*s*k,pulse:.6*k}},
 wobble:p=>{const k=(1-p)**1.2*Math.sin(p*Math.PI*9)*Math.min(1,p*6);return {sx:1+.15*k,sy:1-.15*k,lean:.05*Math.sin(p*30)*(1-p)}},
 sway:p=>{const e=Math.sin(p*Math.PI),k=Math.sin(p*Math.PI*4);return {lean:.13*k*e,turn:.07*Math.sin(p*Math.PI*4+1)*e,sy:1+.07*e,power:1+.5*e}}
}
function drawMon(el,now){
 const m=monsters[el.dataset.k],r=rigs[m.key],cv=el.firstElementChild,bw=el.clientWidth,bh=el.clientHeight;if(!bw||!bh)return
 const dpr=Math.min(2,devicePixelRatio||1),W=Math.round(bw*1.7*dpr),H=Math.round(bh*1.42*dpr),c=cv.getContext('2d')
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 if(el.gone){c.clearRect(0,0,W,H);return}
 const unit=Math.min(bh*(m.size||1),bw/m.w)*dpr,lift=(m.lift||0)*unit,view={W,H,unit,cx:W/2,base:bh*.12*dpr+lift},idle=m.poses.idle[0]
 el.t0??=Math.random()*20;const still=reduced?0:1,t=still*(now/1000+el.t0)
 const p=moment(el,now),name=p<0?'':el.act.name
 const drawn=(k,need=true)=>m.poses[k]&&picture(m.key+'-'+k+'1')?m.poses[k][0]:null
 if(name==='die'&&p>.985)el.gone=true
 if(!gl||reduced){
  // Without WebGL, or with reduced motion, show the drawn poses with simple movement.
  const pick=name==='attack'&&p>=.3&&p<.88?'attack':name==='hurt'&&p<.7||name==='die'&&p<.3?'hurt':name==='die'?'die':'idle',size=drawn(pick)||drawn('idle');if(!size)return
  const q=picture(m.key+'-'+(drawn(pick)?pick:'idle')+'1'),motion=reduced?0:Math.sin(Math.PI*Math.max(0,p)),[w,h]=size
  const scale=unit*(1+motion*(pick==='attack'?.13:name==='hurt'?-.05:.04)+still*.012*Math.sin(t*2))
  c.clearRect(0,0,W,H);c.save();if(name==='die')c.globalAlpha=1-smooth(.6,1,p)
  c.drawImage(q.im,(W-w*scale)/2,H-view.base-h*scale,w*scale,h*scale);c.restore();return
 }
 if(glc.width<W||glc.height<H){glc.width=Math.max(glc.width,W);glc.height=Math.max(glc.height,H)}
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
 const strike=drawn('attack'),pain=drawn('hurt'),fallen=drawn('die')
 // Standing: breathe, shift weight from side to side and look around.
 const pace=r.pace||1,sway=Math.sin(t*1.25*pace),beat=.5+.5*Math.sin(t*2.3),bob=Math.sin(t*2.5*pace)
 const common={view,t,glow:r.glow,joints:r.joints,edge:1.15*dpr,pulse:.1+.32*beat,wave:r.wave||0,
  lean:(r.lean??.055)*sway,turn:(r.turn??.05)*Math.sin(t*.83*pace+1),
  sx:1-.018*bob,sy:1+.036*bob,dy:(r.float||0)*Math.sin(t*2.2*pace)}
 const I=m.key+'-idle1',A=m.key+'-attack1',U=m.key+'-hurt1',D=m.key+'-die1'
 let done,ground=1
 if(!name){
  if(!el.next)el.next=now+800+Math.random()*3500
  if(now>el.next){const list=r.flair||['roar'];el.act={name:'flair',kind:list[Math.random()*list.length|0],at:now,ms:r.beat||1250};el.next=now+3000+Math.random()*3200}
 }
 if(name==='attack'){
  if(p<.3){ // Crouch back and charge up.
   const k=ease(p/.3)
   done=stamp(I,idle,{...common,sx:1+.07*k,sy:1-.17*k,dy:common.dy+.03*k,power:1.3,pulse:.4+1.3*k,jolt:.012*k})
  }else if(!strike){ // The strike is still loading, so lunge with the standing picture.
   const k=Math.sin((p-.3)/.7*Math.PI);done=stamp(I,idle,{...common,sx:1+.32*k,sy:1+.32*k,dy:-.14*k,power:1.7,pulse:1,jolt:.02*k})
  }else{ // Burst towards the player, hold the blow, then settle.
   const q=(p-.3)/.7,go=ease(Math.min(1,q/.16)),back=smooth(.56,.86,q),size=(.84+(.42*go-.26*back)+.035*Math.sin(q*30)*(1-back)*(q>.16))*(1+((r.dive||1)-1)*go*(1-back))
   const o={...common,joints:[],lean:0,turn:0,dy:common.dy-(.12*go+lift/unit*.6*go)*(1-back),pulse:1.1*(1-back)+.2}
   if(q<.34)for(const [f,a] of [[.8,.18],[.9,.3]])stamp(A,strike,{...o,sx:size*f,sy:size*f,dy:o.dy+.05*(1-f)*4,alpha:a*(1-q/.34)})
   done=stamp(A,strike,{...o,sx:size,sy:size,jolt:.03*(1-smooth(.1,.6,q)),flash:.55*(1-smooth(0,.1,q)),alpha:1-smooth(.8,1,q)})
   if(q>.72)stamp(I,idle,{...common,alpha:smooth(.72,.9,q)})
  }
 }else if(name==='hurt'){ // Knocked back into the drawn flinch, then recover.
  const hit=1-ease(Math.min(1,p/.55)),back=smooth(.6,.92,p),way=el.act.way
  const o={...common,sx:1-.1*hit,sy:1-.06*hit,dx:way*(.1*ease(Math.min(1,p/.14))*(1-back)),lean:way*.1*(1-back),jolt:.05*hit,flash:.85*(1-smooth(.02,.24,p)),pulse:.1}
  if(pain&&p<.92)done=stamp(U,pain,{...o,joints:[],alpha:1-smooth(.74,.92,p)})
  if(!pain||p>.66)done=stamp(I,idle,{...o,power:1.5,flash:pain?0:o.flash,alpha:pain?smooth(.66,.86,p):1})||done
 }else if(name==='die'){ // Struck, stagger, collapse, then fade into smoke.
  const way=el.act.way,fall=smooth(.2,.36,p),land=p>.36?Math.exp(-(p-.36)*26)*Math.cos((p-.36)*70):0,gone=smooth(.68,.8,p);ground=1-gone
  const o={...common,joints:[],wave:0,turn:0,pulse:0}
  if(p<.38)done=stamp(pain?U:I,pain||idle,{...o,sx:1+.1*fall,sy:1-.5*fall,dx:way*.1*ease(Math.min(1,p/.1)),dy:common.dy-fall*lift/unit,lean:way*(.1+.14*fall)+.05*Math.sin(p*60)*(1-fall),jolt:.05*(1-smooth(0,.2,p)),flash:.95*(1-smooth(.02,.13,p)),alpha:fallen?1-smooth(.31,.38,p):1})
  if(p>.3)done=stamp(fallen?D:I,fallen||idle,{...o,sx:1+.1*land,sy:(fallen?1:.5)*(1-.16*land),dx:way*.1,dy:-lift/unit,alpha:smooth(.3,.36,p),gone,pulse:.5*gone})||done
 }else if(name==='cast'){
  const k=Math.sin(p*Math.PI)
  done=stamp(I,idle,{...common,sx:1+.05*k,sy:1+.1*k,dy:common.dy+.05*k,power:1+.8*k,pulse:.4+1.5*k})
 }else if(name==='flair'){
  const f=flairs[el.act.kind](p),ends=Math.min(1,p*8,(1-p)*8)
  done=stamp(I,idle,{...common,...f,sx:(f.sx??1)*(1+(common.sx-1)*(1-ends)),sy:(f.sy??1)*(1+(common.sy-1)*(1-ends)),dy:common.dy+(f.dy||0),lean:common.lean+(f.lean||0),turn:common.turn+(f.turn||0),pulse:common.pulse+(f.pulse||0)})
  ground=1-Math.min(.5,(f.dy||0)*2)
 }else done=stamp(I,idle,common)
 if(!done)return
 c.clearRect(0,0,W,H)
 // A soft shadow keeps small and flying monsters on the ground.
 const sh=unit*Math.min(m.w,1.1)*.42*(.75+.25*ground),sy=H-bh*.12*dpr-unit*.01;c.save();c.globalAlpha=.42*ground*(lift?.7:1);c.translate(W/2,sy);c.scale(1,.17)
 const g=c.createRadialGradient(0,0,0,0,0,sh);g.addColorStop(0,'#050310');g.addColorStop(.6,'#050310b0');g.addColorStop(1,'#05031000');c.fillStyle=g;c.fillRect(-sh,-sh,sh*2,sh*2);c.restore()
 c.drawImage(glc,0,glc.height-H,W,H,0,0,W,H)
 dust(c,el,m,r,view,t,name,p)
}
// Sparks drift off the monster. Moves throw out more of them, and attacks leave claw marks.
function dust(c,el,m,r,{W,H,unit,base},t,name,p){
 c.save();c.globalCompositeOperation='lighter';c.fillStyle=r.dust
 const many=name==='cast'||name==='flair'?16:name==='die'?0:9
 for(let i=0;i<many;i++){
  const life=(t*(.22+i%3*.05)*(name==='cast'?2.4:1)+i*.137)%1,x=W/2+(((i*.618+Math.floor(t*.25+i*.137)*.37)%1)-.5)*m.w*unit*1.05+Math.sin(t*1.6+i)*unit*.02
  const y=H-base-unit*(.12+i%4*.16)-life*unit*.42*r.rise,s=unit*(.006+i%3*.004)*(name==='cast'?1.7:1)
  c.globalAlpha=Math.sin(life*Math.PI)*.8;c.beginPath();c.moveTo(x,y-s*2);c.lineTo(x+s,y);c.lineTo(x,y+s*2);c.lineTo(x-s,y);c.fill()
 }
if(name==='hurt'||name==='die'){
  c.globalCompositeOperation='source-over';const foot=H-base+unit*(name==='die'&&p>.3?(m.lift||0):0)
  // Sparks burst off the body when hit.
  const q=p/(name==='hurt'?.6:.26);if(q<1){
   c.strokeStyle='#fffbe0';c.lineCap='round'
   for(let i=0;i<12;i++){const an=i*2.4+.3,go=ease(q),d=unit*(.14+(.34+i%3*.1)*go),l=unit*.12*(1-q),x=W/2,y=foot-unit*.52;c.globalAlpha=(1-q)**1.2;c.lineWidth=unit*.022*(1-q*.6)
    c.beginPath();c.moveTo(x+Math.cos(an)*d,y+Math.sin(an)*d*.75);c.lineTo(x+Math.cos(an)*(d+l),y+Math.sin(an)*(d+l)*.75);c.stroke()}
  }
  const puff=(n,q,spread,rise,big)=>{for(let i=0;i<n;i++){const an=i*2.4,d=unit*spread*(.25+.75*((i*.618)%1))*ease(q),x=W/2+Math.cos(an)*d*Math.max(.8,m.w),y=foot-unit*rise+Math.sin(an)*d*.6-unit*.12*q,z=unit*big*(.6+i%3*.25)*Math.sin(Math.min(1,q*1.15+.12)*Math.PI)**.6;if(!(z>0))continue
   c.globalAlpha=Math.min(1,(1-q)*2.6);c.fillStyle='#c9c6e6';c.beginPath();c.arc(x,y+z*.12,z,0,7);c.fill();c.fillStyle='#fffdf8';c.beginPath();c.arc(x-z*.06,y-z*.08,z*.86,0,7);c.fill()}}
  if(name==='die'&&p>.35&&p<.56)puff(7,(p-.35)/.21,.6,.06,.07)
  if(name==='die'&&p>.66)puff(16,(p-.66)/.34,.5,.3,.2)
  c.globalCompositeOperation='lighter';c.fillStyle=r.dust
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
// Called by the combat code: attack, hurt, cast or die. Nothing interrupts dying.
const lengths={attack:1000,hurt:760,die:1750}
function pose(i,name,ms=420){
 const btn=$('party').children[i],el=btn&&btn.querySelector('.mon');if(!el||el.gone||el.act&&el.act.name==='die')return
 el.act={name,at:performance.now(),ms:(lengths[name]||ms)*(fast?.4:1),way:Math.random()<.5?-1:1}
}
// Loads every pose for the monsters in this fight and lets go of the rest to save memory.
function castOf(ids){
 const keys=uniq(ids).map(k=>monsters[k].key)
 for(const [name,q] of Object.entries(pics))if(!keys.includes(name.split('-')[0])){if(gl&&q.tex)gl.deleteTexture(q.tex);delete pics[name]}
 for(const k of uniq(ids))for(const pose of Object.keys(monsters[k].poses))picture(monsters[k].key+'-'+pose+'1')
}
requestAnimationFrame(rigLoop)
