
let ctx,clip,enabled=true
const audioData=fetch('./crystal.wav',{priority:'low'}).then(r=>r.arrayBuffer())
const sounds={}
function fx(name,rate=1,delay=0,volume=.55){
 if(!enabled||!sounds[name])return
 const src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=sounds[name];src.playbackRate.value=rate;g.gain.value=volume;src.connect(g);g.connect(ctx.destination);src.start(ctx.currentTime+delay/1000)
}
function unlock(){
 if(!enabled||!window.AudioContext&&!window.webkitAudioContext)return
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();for(let key of ['pop','hit','block','swap'])fetch('./'+key+'.wav').then(r=>r.arrayBuffer()).then(a=>ctx.decodeAudioData(a)).then(c=>sounds[key]=c).catch(()=>{});audioData.then(a=>ctx.decodeAudioData(a)).then(c=>clip=c).catch(()=>{})}
 if(ctx.state==='suspended')ctx.resume()
}
function ping(count){
 if(!enabled||!clip)return
 const src=ctx.createBufferSource(),gain=ctx.createGain()
 src.buffer=clip;src.playbackRate.value=Math.min(2.05,.86+count*.105)
 gain.gain.value=.65;src.connect(gain);gain.connect(ctx.destination);src.start()
}
document.getElementById('sound').onclick=()=>{enabled=!enabled;$('sound').textContent=enabled?'FX on':'FX off';unlock();ping(1)}
const $=id=>document.getElementById(id),grid=$('grid'),modal=$('modal'),range=n=>Array.from({length:n},(_,i)=>i),X=i=>i%6,Y=i=>i/6|0,wait=n=>new Promise(r=>setTimeout(r,n)),roll=n=>Math.random()*n|0,choose=a=>a[roll(a.length)],uniq=a=>[...new Set(a)]
const enemies=['Duskfang','Stonehide','Weaver','Warden','Rift King','Mender','Gale King','Emberling','Gloomcap','Gelmaw','Voltbat','Shardeye','Foxfire','Thornmaw','Frost Reaper','Dunestinger','Magma Wyrm']
// Each monster's attack on a repeating three-turn pattern, and its starting health. Same order as enemies.
const attacksOf=[[5,0,6],[5,0,11],[2,3,4],[5,3,7],[7,0,13],[0,2,3],[7,0,13],[2,0,3],[0,2,4],[3,0,4],[3,0,3],[0,0,10],[5,2,6],[4,0,9],[6,0,12],[4,4,8],[6,3,14]]
const healthOf=[15,28,17,21,54,11,54,7,10,13,8,12,20,20,26,25,40]
let hero=14,kind=0
const pilots=['Commander','Skylark','Shifter','Duelist','Tempest']
const traits=['3 extra seconds per move.','Tap any orb to fly there before dragging.','Your landing orb joins its largest possible match.','Start where you landed or tap any sword.','Start where you landed or tap any top or bottom orb.']
const passive=['+6 damage per full row.','Match 5 different colors for +5 damage and 3 Block.','+2 damage per combo after the fourth.','+5 damage per sword group after the first.','+4 damage to every enemy per full column.']
const skills=[
 ['Rally',7,'Turn all orbs into Strike and Guard.','Strike + Guard board'],
 ['Spectrum',5,'Redistribute all six colors evenly.','Balance all colors'],
 ['Rift',6,'Turn hourglasses into Strike and Mana into Storm.','Time / Mana → attacks'],
 ['Forge',3,'Turn all Guard orbs into Strike.','All Guard → Strike'],
 ['Squall',4,'Turn all Echo crystals into Storm.','Echo → Storm']]
const cost=()=>skills[kind][1]
function abilityInfo(k){
 let [skill,price,desc]=skills[k]
 return '<span><strong>Movement</strong> · '+traits[k]+'</span><span><strong>Passive</strong> · '+passive[k]+'</span><span><strong>'+skill+' · '+price+' mana</strong> · '+desc+'</span>'
}
function canStart(i){
 return cells.includes(i)&&playable(b[i])&&(i===hero||kind===1||kind===3&&b[i]===0||kind===4&&(Y(i)===0||Y(i)===4))
}
const cached=new Map()
function warm(url,priority='low'){
 if(cached.has(url))return
 const img=new Image()
 img.fetchPriority=priority
 img.src=url
 cached.set(url,img)
 img.decode().catch(()=>cached.delete(url))
}
function prepare(id){
 const key=monsters[id].key
 warm('./motion/'+(idleSheet[id]||key)+'.webp?v=27','high')
 if(fullSheets.has(id))warm('./motion/'+key+'.webp?v=27')
 else for(const pose of ['attack','hurt','die'])warm('./art/'+key+'-'+pose+'1.webp')
}
function token(k){
 const url='./motion/'+hunters[k]+'-idle.webp?v=27'
 const loaded=cached.get(url)?.naturalWidth
 if(!loaded){
   warm(url,'high')
   cached.get(url).addEventListener('load',()=>{
     document.querySelectorAll('[data-token="'+k+'"]').forEach(el=>el.classList.remove('waiting'))
   },{once:true})
 }
 return '<span data-token="'+k+'" class="hunterSprite'+(loaded?'':' waiting')+'" aria-hidden="true" style="--strip:url('+url+');--still:url('+hunterStills[k]+')"></span>'
}
function selectHero(){
 let chosen=kind
 modal.innerHTML='<section id="lodge"><div id="vista"><div id="figure"></div><small>ORBWARD &nbsp; ✦ &nbsp; RIFT RUN</small><h2>Choose your hunter</h2><div id="legend"></div></div><nav aria-label="Hunters">'+pilots.map((name,k)=>'<button class="choice" aria-label="'+name+'">'+avatar(k)+'</button>').join('')+'</nav><article id="abilities"></article><button id="begin"></button><button id="practice">Boss practice ↗</button></section>'
 const choices=[...modal.querySelectorAll('.choice')]
 $('vista').insertAdjacentHTML('beforeend','<button id="nextHunter" aria-label="Next hunter">›</button><button id="prevHunter" aria-label="Previous hunter">‹</button>')
 $('nextHunter').onclick=()=>choices[(chosen+1)%5].click()
 $('prevHunter').onclick=()=>choices[(chosen+4)%5].click()
 let origin
 $('vista').onpointerdown=e=>{origin=e.clientX}
 $('vista').onpointerup=e=>{if(Math.abs(e.clientX-origin)>45)choices[(chosen+(e.clientX<origin?1:4))%5].click()}
 // Stack every version of each row in the same grid cell. The longest
 // description determines row height even when that hunter is hidden.
 $('abilities').innerHTML=pilots.map((_,i)=>abilityInfo(i)).join('')
 const descriptions=[...$('abilities').children]
 descriptions.forEach((row,i)=>row.style.gridArea=(1+i%3)+' / 1')
 function preview(k){
   chosen=k
   $('figure').className=hunters[k]
   $('figure').innerHTML='<img src="./forge/'+hunters[k]+'.webp" alt="">'+token(k)
   $('legend').innerHTML='<small>'+['Iron vanguard','Winged scout','Fox spirit','Blade corsair','Storm caller'][k]+'</small><h3>'+pilots[k]+'</h3>'
   choices.forEach((el,j)=>el.setAttribute('aria-pressed',j===k))
   descriptions.forEach((row,j)=>{row.style.visibility=Math.floor(j/3)===k?'visible':'hidden'})
   $('begin').textContent='Begin hunt  ·  '+pilots[k]+'  →'
   $('lodge').dataset.hunter=hunters[k];if(!reduced)$('figure').animate([{opacity:.3,translate:'12px 0'},{opacity:1,translate:'0 0'}],240)
 }
 choices.forEach((el,k)=>el.onclick=()=>{preview(k);fx('swap')})
 $('begin').onclick=()=>{unlock();modal.close();kind=chosen;start(-1,true)}
 $('practice').onclick=()=>bossPicker(chosen)
 preview(chosen);modal.showModal()
 for(const name of hunters)warm('./motion/'+name+'-idle.webp?v=27')
 warm('./motion/icons.webp?v=27');warm('./forge/map.webp')
}
function sky(){return n===FINAL&&route[n]===0}
function wind(){return n===FINAL&&route[n]===1}
const pulls=[['↑','Up',0,-1],['→','Right',1,0],['↓','Down',0,1],['←','Left',-1,0]]
const gravity=(offset=0)=>pulls[sky()?(turn+offset)%4:2]
function showPull(){
 let hud=$('gravity')
 hud.hidden=!sky()
 if(!sky())return
 let [arrow,name,dx,dy]=gravity(),next=gravity(1)
 if(hud.dataset.arrow===arrow)return
 hud.dataset.arrow=arrow
 hud.style.setProperty('--gx',dx*12+'px');hud.style.setProperty('--gy',dy*8+'px')
 hud.innerHTML='<b>'+arrow+' Gravity '+name+'</b><i>'+arrow+' '+arrow+' '+arrow+'</i><span>Next '+next[0]+' '+next[1]+'</span>'
}

function shape(a,end){
 let chosen=a[end],size=0
 if(!playable(chosen))return chosen
 let copy=a.slice()
 for(let k of uniq([chosen,0,1,2,3,4,8])){
 copy[end]=k
 let q=groups(copy).find(g=>g.includes(end))
 if(q&&q.length>size){chosen=k;size=q.length}
 }
 return chosen
}
function rowCount(a,hit){
 return range(5).filter(y=>range(6).every(x=>hit.includes(6*y+x)&&a[y*6+x]===a[y*6]&&(!x||!blocked(6*y+x-1,6*y+x)))).length
}

const playable=k=>(k>=0&&k<5)||k===8, drawTile=()=>[0,1,2,3,4,8][roll(6)]
function powered(v){
 const x=v.wild
 const echo=[v.base[0]?x:0,v.base[1]?x:0,v.base[2]?Math.ceil(x/2):0]
 return {...v,echo,atk:v.atk+echo[0],def:v.def+echo[1],all:v.all+echo[2]}
}
const echoText=v=>'Echo · '+(v.echo.map((n,i)=>n?'+'+n+' '+['Strike','Guard','Storm'][i]:'').filter(Boolean).join(' · ')||'No Strike, Guard or Storm matched')
const perks=[['Thorns','Block the entire attack to return 2 damage to your target.'],['Flurry','Match swords and at least two other groups in the opening wave for +2 damage.'],['Long haul','Visit 13 different squares for 2 block.'],['Borrowed time','Gain 1 extra second when you match Time, up to the 5s cap.'],['Stargazer','Start each fight with 2 extra mana.'],['Surge','Cascading lightning deals 1 extra to each foe per wave.'],['Crossguard','Match three colors in one wave for 2 block.'],['Hourglass','Gain 1 second per move.'],['Precision','A group of four or more grants 1 mana per cascade.'],['Banker','Carry up to 3 spare block to the next turn.']]
perks.push(
 ['Phase boots','Pass through walls during your drag. Walls still split matches.'],
 ['Starfall','Start every fight with your active fully charged.'],
 ['Prism engine','Echo matches also generate 2 mana per wave.'],
 ['Chain reaction','A group of 5 or more blasts every enemy for 2 damage.'],
 ['Mirror blade','Match Strike and Guard in the same wave to deal 2 damage to every enemy.'])
perks.push(['Honed edge','+1 damage per Strike group for this run.'],['Iron rim','+1 block per Guard group for this run.'],['Live wire','+1 damage to each foe per Storm group for this run.'])
let b,hp,foe,n,turn,stars,shield,best,rounds,wall,hints,bag,drag,busy=false,hint=[],snap,broke,base=10,boost=false,team,target,route,bonus=0
// Every hunt that can appear at each stage: name, monsters, tip and place. A run draws one start, then connected lanes.
const hunts=[
 [['Twilight Pass',[0,5],'Tap a foe to aim. The Mender heals allies.',0],['Ember Hollow',[7,7,7],'Three small attackers. Lightning hits the whole pack.',5],['Slime Road',[9,8],'Tap a foe to aim.',1]],
 [['Stone Steps',[1],'Watch for the slam after Stonehide charges.',1],['Silk Hollow',[2,0],'The Weaver plants a mine every turn. Clear beside it.',2],['Briar Den',[13,8],'Watch for the bite after Thornmaw charges.',0],['Bat Cave',[10,9,10],'Lightning hits the whole pack.',6]],
 [['Twin Gates',[3,5],'The Mender heals allies.',3],['Wolf Den',[0,0,0],'Three staggered attacks. Lightning hits the whole pack.',4],['Fox Shrine',[12,11],'Shardeye charges for two turns, then fires.',0],['Spore Glade',[8,5,8],'The Mender heals allies.',2]],
 [['Deep Quarry',[1,2],'Defeat the Weaver to stop new mines.',5],['High Keep',[3,0,5],'A Mender and two attackers.',6],['Dune Sea',[7,15,7],'Two Emberlings guard the Dunestinger.',1],['Frozen Crypt',[14,10],'Watch for the scythe after the Frost Reaper charges.',4],['Cinder Pit',[16],'Every third attack is huge. Save Guard for it.',5]],
 [['Rift Summit',[4],'Gravity rotates clockwise each turn.',7],['Gale Spire',[4],'Gale King charges before a 13 damage strike.',8]]
]
// Two extra encounter pools before the mini-boss fork.
hunts.splice(3,0,
 [['Sunken Shrine',[3,11],'Break a wall before Shardeye fires.',3],['Razorwood',[13,10],'Watch the charged bite.',0],['Ash Market',[12,7,9],'Storm hits the whole pack.',5],['Frost Steps',[14],'Guard against the scythe.',4]],
 [['Glass Canyon',[15,11],'Shardeye fires after two charges.',1],['Hollow Court',[1,5],'The Mender keeps Stonehide alive.',2],['Silken Vale',[2,12],'Clear beside mines for extra damage.',6],['Moonlit Pass',[0,8,0],'Storm hits all three.',4]])
const FINAL=hunts.length-1
const rareStock=()=>[10,11,12,13,14].filter(i=>!has(i)).length
let practice=false
const roads=[[[0,1],[1],[1,2]],[[0],[0,1],[1,2]],[[0,1],[1],[1,2]],[[0],[0,1],[1,2]],[[0,1],[1],[1,2]],[[0],[0,1],[1]]]
function pickHunts(){
 return hunts.map((all,k)=>{
   const list=k===FINAL?all:shuffled(all.slice(0,k===FINAL-1?4:all.length))
   if(k===FINAL-1)list.splice(1,0,all[4])
   const types=[['Hunt','Mystery','Elite'],['Elite','Hunt','Mystery'],['Hunt','Mystery','Elite'],['Mystery','Elite','Hunt'],['Hunt','Mystery','Elite'],['Hunt','Wyrm','Hunt'],['Rift King','Gale King']][k]
   return types.map((type,i)=>{
     const event=type==='Mystery'?(roll(2)?'Spring':'Ambush'):type
     const elite=event==='Elite'||event==='Ambush'
     return Object.assign(list[i].slice(),{type,event,elite,rare:elite?1:type==='Wyrm'?3:0})
   })
 })
}
const maxLife=(id,k,r)=>Math.ceil(healthOf[id]*1.15)+k+(r.elite?4:0)
let paths=pickHunts()
const has=i=>bag.includes(i),secs=()=>base+(kind===0?3:0)+(has(7)?1:0)+bonus,room=()=>paths[n][route[n]]
function plan(e){
 let r=(turn+e.offset)%3
 let action=attacksOf[e.id][r]
 let heal=e.id===5&&r===0?4:0
 let raw=action? action+Number(room().elite)+Math.ceil(Math.max(0,turn-6)/2):0
 return {raw,heal,atk:raw}
}
function incoming(){return team.reduce((s,e)=>s+(e.hp?plan(e).atk:0),0)}
function showParty(){
 $('scene').innerHTML=art()+'<div id=party></div>'
 team.forEach((e,i)=>{
 let btn=document.createElement('button');btn.className='foe';btn.innerHTML='<em></em>'+portrait(wind()?6:e.id)+'<b></b><span class="rail"><i></i><i class="wound"></i></span>'
 btn.onclick=()=>{if(!busy&&!drag&&e.hp){target=i;render('Target · '+(wind()?'Gale King':enemies[e.id]))}}
 btn.style.flexGrow=monsters[wind()?6:e.id].room||1
 $('party').append(btn)
 })

 updateParty()
}
function updateParty(){
 team.forEach((e,i)=>{
 let btn=$('party').children[i],m=plan(e)
 btn.disabled=!e.hp;btn.className='foe'+(e.hp?i===target?' active':'':' dead')
 btn.querySelector('em').textContent=!e.hp?'Down':(m.heal?'Heal 4':m.raw?'Hit '+m.atk:'Charge')+(e.id===2||e.id===4&&broke?' + mine':'')
 btn.querySelector('b').textContent=(i===target?'▸ ':'')+(wind()?'Gale King':enemies[e.id])+' · '+e.hp
 btn.querySelector('.wound').style.width=btn.querySelector('i').style.width=e.hp/e.max*100+'%'
 })
 $('rule').classList.toggle('danger',sky())
 showPull()
 $('rule').textContent=sky()?'Rift King · Gravity rotates after each turn':wall.length?'Match against a wall to break that section.':b.includes(5)?'Match beside a rock to break it.':room()[2]
}



const cells=range(30),adj=(i,walk=false)=>[i-6,i+6,i-1,i+1].filter(j=>j>=0&&j<30&&Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j))===1&&(walk&&has(10)||!blocked(i,j))),blocked=(a,c)=>Math.abs(a-c)===1&&wall.includes(Math.min(a,c))
function groups(a){

let g=[]
for(let d of [1,6])for(let i of cells){
if(!playable(a[i])||i+2*d>=30||d===1&&(X(i)>3||blocked(i,i+1)||blocked(i+1,i+2)))continue
if(a[i]===a[i+d]&&a[i]===a[i+2*d]){
let q=[i,i+d,i+2*d];for(let j=g.length-1;j>=0;j--)if(g[j].some(x=>q.includes(x)))q=uniq(q.concat(...g.splice(j,1)));g.push(q)
}}return g}
const groupPower=(type,length)=>type===2?3+2*(length-3):5+3*(length-3)
function score(a,p,depth=0,subset,history={count:0,colors:[],swords:0}){
if(!depth&&kind===2&&p.length>1){a=a.slice();a[p.at(-1)]=shape(a,p.at(-1))}
let g=subset||groups(a),hit=g.flat(),debris=uniq(hit.flatMap(i=>adj(i))).filter(i=>a[i]===6)
let atk=0,all=0,def=0,ch=0,seconds=0,wild=0
for(let q of g){let k=a[q[0]],extra=q.length-3
 if(k===0)atk+=groupPower(k,q.length)
 if(k===1)def+=groupPower(k,q.length)
 if(k===2)all+=groupPower(k,q.length)
 if(k===3)ch+=2+extra
 if(k===4)seconds+=2+extra
 if(k===8)wild+=2+extra
}
const base=[atk,def,all]
for(const group of g){
 const type=a[group[0]]
 if(type===0&&has(15))atk++
 if(type===1&&has(16))def++
 if(type===2&&has(17))all++
}
let rows=kind===0?rowCount(a,hit):0
const types=g.map(q=>a[q[0]]),swords=types.filter(k=>k===0).length
const columns=kind===4?range(6).filter(x=>range(5).every(y=>hit.includes(x+6*y)&&a[x+6*y]===a[x])).length:0
let extraHit=6*rows,extraGuard=0,extraStorm=4*columns
if(kind===1&&history.colors.length<5&&uniq(history.colors.concat(types)).length>=5){extraHit=5;extraGuard=3}
if(kind===2)extraHit=2*(Math.max(0,history.count+g.length-4)-Math.max(0,history.count-4))
if(kind===3)extraHit=5*Math.max(0,swords-(history.swords?0:1))
atk+=extraHit;def+=extraGuard;all+=extraStorm
if(has(1)&&!depth&&atk&&g.length>=3)atk+=2
if(has(2)&&!depth&&uniq(p).length>=13)def+=2

if(has(5)&&depth&&all)all++
if(has(6)&&uniq(g.map(q=>a[q[0]])).length>=3)def+=2
if(has(8)&&g.some(q=>q.length>=4))ch++
if(has(12)&&wild)ch+=2
if(has(13))all+=2*g.filter(q=>q.length>=5).length
if(has(14)&&base[0]&&base[1])all+=2
return {base,rows,types,swords,extraHit,extraGuard,extraStorm,wild,g,hit,debris,atk:atk+debris.length*4,all,def,ch,seconds}}
function forecast(v){
 let hits=0,dmg=0,effective=0
 team.forEach((e,i)=>{if(!e.hp)return;let d=v.all+(i===target?v.atk:0);effective+=Math.min(e.hp,d);dmg+=i===target&&v.atk>=e.hp?v.atk:d;if(d<e.hp)hits+=plan(e).atk})
 return {dmg,effective,lost:Math.max(0,hits-shield-v.def)}
}




function chip(hit){
 let rocks=uniq(hit.flatMap(i=>adj(i))).filter(i=>b[i]===5)
 let gates=wall.filter(i=>hit.includes(i)||hit.includes(i+1))
 for(let i of rocks)b[i]=-1
 wall=wall.filter(i=>!gates.includes(i))
 return rocks.length+gates.length
}
function fill(){
 const [,,dx,dy]=gravity(),moves=[]
 for(let line=0;line<(dx?5:6);line++){
   let slots=[]
   function drop(){
     const sources=slots.filter(i=>b[i]>=0),missing=slots.length-sources.length
     slots.forEach((i,j)=>{
       let fresh=j>=sources.length,from=sources[j],steps=fresh?missing:slots.indexOf(from)-j
       b[i]=fresh?drawTile():b[from]
       if(steps)moves.push({i,steps,dx,dy,fresh,rank:j})
     })
     slots=[]
   }
   for(let p=0;p<(dx?6:5);p++){
     let i=dx?line*6+(dx>0?5-p:p):line+6*(dy>0?4-p:p)
     if(slots.length&&blocked(slots.at(-1),i))drop()
     if(b[i]===5)drop()
     else slots.push(i)
   }
   drop()
 }
 // Keep a playable orb beneath a grounded hunter after a cascade.
 if(b[hero]===6)b[hero]=drawTile()
 return moves
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const gem=i=>grid.children[i].querySelector('svg')
let lastTurn='',fast=false,manual=false,nextBeat=null,previous=null
const mainEl=document.querySelector('main'),combatColors=['#ff917e','#6ff4cf','#ffd06f','#83cbff','#dfacff']
const labels=['Strike','Storm','Time','Guard','Mana']
$('totals').innerHTML=labels.map((l,i)=>'<span title="'+l+'" aria-label="'+l+'" style="color:'+combatColors[i]+'"><i>'+gems[[0,2,4,1,3][i]]+'</i><b>0</b></span>').join('')
mainEl.addEventListener('pointerdown',e=>{
 if(!busy||e.target===$('hint')||e.target===$('sound'))return
 if(manual)nextBeat?.()
 else {fast=true;$('tip').textContent='Fast playback'}
})
function playbackLabel(){
 $('hint').disabled=false;$('hint').textContent=manual?'▶ Auto':'Ⅱ Pause'
 $('tip').textContent=manual?'Tap board for next step':fast?'Fast playback':'Tap to speed up · Pause to step through'
}
async function beat(ms,stop=ms>=350){
 if(stop)playbackLabel()
 if(stop&&manual)await new Promise(resolve=>nextBeat=resolve)
 else {
 await wait(fast?Math.round(ms*.24):ms)
 if(stop&&manual)await new Promise(resolve=>nextBeat=resolve)
 }
 nextBeat=null
 if(stop)document.querySelectorAll('.number,.impactCard,#totals small').forEach(el=>el.remove())
}
const timeGain=x=>Math.min(5,x+(x&&has(3)?1:0))
function tally(v,seconds,mana,active=-1,chain=0,ms=400){
 ;[v.atk,v.all,seconds,v.def,mana+'/'+cost()].forEach((value,i)=>{
 let el=$('totals').children[i],num=el.querySelector('b'),changed=Number(num.dataset.value||0)!==parseInt(value)
 el.classList.toggle('firing',i===active)
 el.classList.toggle('quiet',active>=0&&i!==active)
 el.classList.toggle('spent',active===-3)
 el.classList.toggle('lit',active===-2?false:active<0?changed:i===active)
 let before=Number(num.dataset.value||0),diff=parseInt(value)-before
 num.dataset.value=parseInt(value)
 if(busy&&diff>0&&active===-1){
 let delta=document.createElement('small');delta.textContent='+'+diff;el.querySelector('i').append(delta)
 }
 if(el.dataset.groups){num.textContent=el.dataset.groups+'×'}
 else countTo(num,before,parseInt(value),i===4?'/'+cost():i===2?'s':'',busy&&active!==-2&&diff>0?Math.min(310,ms*.76):0)
 if(!el.dataset.groups&&changed&&busy&&active!==-2&&!reduced){
   const force=Math.min(1,chain*.068+Math.min(parseInt(value),22)*.022)
   num.getAnimations().forEach(a=>a.cancel())
   num.animate([{transform:'scale(.87)'},{transform:'scale('+(1.07+force*.09)+')',color:'white',textShadow:'0 0 12px '+combatColors[i],offset:.28},{transform:'scale(1.09)',offset:.78},{transform:'none'}],fast?85:Math.min(450,ms+60))
   el.animate([{boxShadow:'inset 0 0 26px '+combatColors[i]+'a0'},{boxShadow:'inset 0 0 0 transparent'}],fast?80:ms)
 }
 })
}
function phase(title,detail){
 $('rule').textContent=title;$('status').textContent=detail
}
const comboTime=n=>Math.max(150,400-36*(n-1))
function popGroup(cells,count,ms){
 const length=fast?Math.round(ms*.24):ms
 const duration=Math.round(length*.43),gap=(length-duration)/Math.max(1,cells.length-1)
 const frames=reduced?[{opacity:1},{opacity:0}]:[{transform:'scale(1)'},{transform:'scale(1.22)',filter:'brightness(2.6)',offset:.32},{transform:'scale(.08)',opacity:0}]
 cells.forEach((i,j)=>{
   gem(i).animate(frames,{duration,delay:j*gap,fill:'both'})
   if(!fast&&j<6)fx('pop',Math.min(2,.82+count*.092+j*.034),gap*j,.22)
 })
 ping(count)
}
function echoBadge(v){
 for(const [j,i] of [0,3,1].entries()){
   const el=$('totals').children[i],amount=v?.echo?.[j]
   if(amount){el.dataset.echo=amount;el.style.setProperty('--echoText',JSON.stringify('+'+amount))}
   else delete el.dataset.echo
 }
}
// Use the scored base groups and exact bonuses, without applying them twice.
function recordWave(book,wave){
 const used=[0,0,0]
 wave.g.forEach((group,j)=>{
   const t=wave.types[j]
   if(t>2)return
   const value=groupPower(t,group.length)
   book[[0,3,1][t]].push([group.length+' orbs',value])
   used[t]+=value
 })
 for(const [i,t,amount,extra] of [[0,0,wave.atk,wave.extraHit],[1,2,wave.all,wave.extraStorm],[3,1,wave.def,wave.extraGuard]]){
   const mines=i===0?wave.debris.length*4:0
   if(mines)book[i].push(['Mine',mines])
   if(extra)book[i].push([pilots[kind],extra])
   const relic=amount-used[t]-mines-extra
   if(relic)book[i].push(['Relic',relic])
 }
}
function totalFor(v,i){return [v.atk,v.all,v.seconds,v.def][i]}
async function clearWave(v,count,p,depth,prev){
 let used=new Set(),shown=0
 for(let q of v.g){
   count++
   let mines=v.debris.filter(i=>!used.has(i)&&q.some(j=>adj(j).includes(i)))
   mines.forEach(i=>used.add(i))
   const ms=comboTime(count)
   let k=b[q[0]],name=['Strike','Guard','Storm','Mana','Time','','','','Echo'][k]
   let part=score(b,p,depth,v.g.slice(0,count-prev.count),prev.history)
   // Collect strikes and bolts first. Each power gets its own count-up.
   const now=prev.opening
   tally(now,timeGain(Math.max(now.seconds,prev.seconds+part.seconds)),Math.min(cost(),stars+part.ch),-1,count,ms)
   phase((depth?'Cascade':'Combo')+' · '+count,name+' × '+q.length+(k===8?' · '+'Bonus after cascades':'')+(mines.length?' · Mine +'+mines.length*4:''))
   if(part.extraHit+part.extraStorm>shown){
     let delta=part.extraHit+part.extraStorm-shown
     $('log').textContent=pilots[kind]+' · +'+delta+(part.extraStorm?' to all':' damage')+(part.extraGuard?' · +3 Block':'')
     shown+=delta
   }
   const ordered=q.slice().sort((a,b)=>a-b)
   const lane=[0,3,1][k]
   if(lane!==undefined){
     const box=$('totals').children[lane]
     box.dataset.groups=(+box.dataset.groups||0)+1
     box.querySelector('b').textContent=box.dataset.groups+'×'
     if(!fast&&!reduced)box.querySelector('b').animate([{scale:1},{scale:1.24,offset:.36,color:'white'},{scale:1}],Math.min(ms,240))
   }
   collectLight(ordered,k,count,ms)
   popGroup(ordered.concat(mines),count,ms)
   sparkle(q,'#'+count+' '+name,fast?ms*.24:ms)
   await beat(ms,true)
 }
 await beat(55)
}
async function fall(moves){
 if(reduced||fast)return
 let size=grid.clientWidth/6
 await Promise.all(moves.map(({i,steps,dx,dy,fresh,rank})=>{
   const shift=n=>'translate('+(dx*n)+'px,'+(dy*n)+'px)'
   return gem(i).animate([{transform:shift(-steps*size),opacity:fresh?0:1,easing:'ease-in'},{transform:shift(3),opacity:1,offset:.74},{transform:shift(-3),offset:.87},{transform:'none'}],{duration:190+steps*38,delay:rank*24+(dx?Y(i):X(i))*12,fill:'backwards'}).finished
 }))
}
function plant(){
 let pool=cells.filter(i=>i!==hero&&playable(b[i])),old=cells.filter(i=>b[i]===6),i=choose(pool)
 b[i]=6
 if(old.length>=7){let k=choose(old);for(let c of range(5)){b[k]=c;if(!groups(b).length)break}}
 return i
}
function setup(retry=false){
 room()[1].forEach(id=>prepare(wind()?6:id));warm('./forge/chest.webp')
 $('crest').innerHTML=avatar(kind)
 $('crest').setAttribute('aria-label',pilots[kind]+' abilities')
 $('crest').onclick=()=>{if(!drag&&!busy)$('help').click()}
 lastTurn='';previous=null
 busy=false;hint=[];boost=broke=false;turn=shield=target=0;stars=practice||has(11)?cost():Math.min(cost(),2+(has(4)?2:0)+(n===0&&room().event==="Spring"?2:0))
 team=room()[1].map((id,i)=>{
 let max=maxLife(id,n,room())
 return {id,hp:max,max,offset:room()[1].indexOf(id)===i?0:i}
 })
 foe=team.length
 wall=team.some(e=>e.id===3||e.id===4)?[8,14,20]:[]
 if(retry){({b,hero,hp,best,rounds,bonus}=JSON.parse(snap));hp=Math.max(24,hp)}
 else{
 do{b=cells.map(drawTile);if(team.some(e=>e.id===1||e.id===4))b[hero===8?9:8]=b[hero===21?22:21]=5;if(team.some(e=>e.id===2))b[hero===7?6:7]=b[hero===16?17:16]=6
 }while(groups(b).length||b.filter(k=>k===8).length<3)
 hints=2;snap=JSON.stringify({b,hero,hp,best,rounds,bonus})
 }
 showParty();$('log').textContent='Sword · Shield · Lightning · Mana · Time'
 render()
}
function start(boss=-1,depart=false){
 practice=boss>=0
 bonus=0;hero=14;bag=[];best=rounds=0;hp=48
 n=practice?FINAL:0;route=practice?[...Array(FINAL).fill(-1),boss]:[0];paths=pickHunts()
 if(!practice&&typeof location!=='undefined'&&new URLSearchParams(location.search).has('showcase')){
   paths[0][0]=Object.assign(['Torchlight Gate',[0,7,9],'Tap a foe to aim. Storm hits all three.',0],{type:'Hunt',event:'Hunt',elite:false,rare:0})
 }else if(depart&&!practice){n=-1;route=[];return mapView(true)}
 setup()
}





function showHealth(block){
 $('health').textContent=hp+'/48'+(block?' ◆'+block:' HP')
}
function render(msg){
let p=drag?.path||[hero],v=powered(score(b,p)),line=hint.length?hint:drag?p:[],pts=line.map(i=>[X(i)*60+30,Y(i)*60+30].join(',')).join(' ')
let pos=p.at(-1),face=kind===2&&p.length>1?shape(b,pos):b[pos]
grid.innerHTML=b.map((k,i)=>`<div class="${pos===i?'here '+(face!==k?'changing ':''):''}${k===8?'prism ':k===5?'rock ':k===6?'mine ':''}${wall.includes(i)?'wall ':''}${v.hit.includes(i)?'match':''}">${gems[pos===i?face:k]||''}${i===pos?'<span class="pilot '+['','fly','shift','duel','storm'][kind]+'">'+avatar(kind)+'</span>':''}</div>`).join('')+`<svg id=trail viewBox="0 0 360 300"><polyline points="${pts}" fill="none" stroke="${hint.length?'white':'#ffdb7d'}" stroke-width="${hint.length?5:3}" opacity=".8" stroke-dasharray="${hint.length?'8 5':'3 6'}"/>${hint.length?hint.map((i,j)=>`<circle cx="${X(i)*60+30}" cy="${Y(i)*60+30}" r="9" fill="#0e182e"/><text x="${X(i)*60+30}" y="${Y(i)*60+34}" fill="white" font-size="11" text-anchor="middle">${j}</text>`).join(''):''}</svg>`
if(!busy)showHealth(shield)
$('bar').style.width=$('chip').style.width=hp/48*100+'%'
$('stage').textContent=practice?'· Test':(n+1)+'/'+hunts.length;if(!drag?.t)$('timer').textContent=secs()+'s'
if(!drag)updateParty()
if(!busy){
 let data=drag?v:previous||{atk:0,all:0,def:shield,seconds:0}
 tally(data,drag?timeGain(data.seconds):data.seconds,stars,-2);echoBadge(data)
}
grid.classList.toggle('flight',kind===1&&!busy&&!drag)
if(!busy&&!drag&&kind>=3)cells.forEach(i=>{if(canStart(i))grid.children[i].classList.add('launch')})
$('log').textContent=v.wild&&!busy?echoText(v):['Drag your portrait · Full row +6 damage','Start on ANY orb · Match 5 colors for +5 hit and +3 Guard','Wild landing · +2 damage per combo after four','Start on your portrait or a sword · Chain sword matches','Start on your portrait or either edge row · Fill columns'][kind]
$('tip').textContent=pilots[kind]+' · '+['+3s · Full row +6 damage','Tap ANY orb · 5 colors +5 hit, +3 Block','Wild landing · +2 per combo past 4','Tap a sword · Extra sword groups +5','Tap top or bottom · Full column +4 to all'][kind]
if(drag&&kind===2&&face!==b[pos])$('log').textContent='Shift → '+['Sword','Shield','Lightning','Mana','Time','','','','Echo'][face]
if(drag&&(v.extraHit||v.extraStorm))$('log').textContent=pilots[kind]+' · +'+(v.extraHit||v.extraStorm)+(v.extraStorm?' to all':' damage')+(v.extraGuard?' · +3 Block':'')
if(!busy&&!drag&&lastTurn)$('log').textContent=lastTurn
$('log').classList.toggle('last',!!lastTurn&&!drag&&!busy)
$('tip').classList.toggle('flytip',kind===1&&!busy)
if(busy){playbackLabel();$('log').textContent=$('tip').textContent}
let f=forecast(v)
$('status').textContent=msg||(drag?v.g.length+'× · '+f.dmg+' hit · '+(shield+v.def)+' block · '+timeGain(v.seconds)+'s next · −'+f.lost+' HP':(boost?'Cast ready · Drag to resolve':''))
let [title,price,desc,short]=skills[kind]
$('burst').innerHTML=(boost?title+' cast':title+' '+stars+'/'+price)+'<small>'+(boost?'Drag to resolve':short)+'</small>'
$('burst').classList.toggle('ready',stars>=price&&!boost&&!busy)
$('burst').disabled=stars<price||busy||!!drag||boost
$('burst').title=desc
$('hint').textContent=hint.length?'Hide':'Hint '+hints
$('more').disabled=$('map').disabled=$('help').disabled=busy||!!drag
$('hint').disabled=busy||!!drag||(!hints&&!hint.length);if(busy)playbackLabel()


}
function swap(a,i,j){[a[i],a[j]]=[a[j],a[i]]}
// Keep the carried orb legible even under a fingertip. The board remains the only input target.
function moveOrbPreview(e){
 const el=$('held'),{path,r}=drag,i=path.at(-1)
 const orb=kind===2&&path.length>1?shape(b,i):b[i]
 if(el.hidden||drag.preview!==orb){
   el.innerHTML=gems[orb]
   drag.preview=orb
   el.hidden=false
 }
 const size=r.width/6*1.21
 const x=e.clientX
 const y=e.clientY
 el.style.width=size+'px'
 el.style.transform='translate3d('+(x-size/2)+'px,'+(y-size/2)+'px,0)'
}
grid.onpointerdown=e=>{
 if(busy||drag||modal.open)return
 let r=grid.getBoundingClientRect()
 let x=Math.floor((e.clientX-r.left)*6/r.width),y=Math.floor((e.clientY-r.top)*5/r.height),i=x+6*y
 if(x<0||x>=6||y<0||y>=5||!canStart(i)){
   $('status').textContent=(kind===0||kind===2)?'Start on your hunter’s orb':'Start on a highlighted orb'
   if(!reduced)grid.children[hero].animate([{scale:'1'},{scale:'1.17',filter:'brightness(1.6)'},{scale:'1'}],350)
   return
 }
 unlock()
 {
 let oldPos=hero;hero=i
 if(hint.length&&hint[0]!==hero)hint=[]
 if(!reduced&&i!==oldPos)grid.dataset.fly=oldPos
}
drag={id:e.pointerId,r,path:[i],a:b.slice(),dx:X(i)+.5-(e.clientX-r.left)*6/r.width,dy:Y(i)+.5-(e.clientY-r.top)*6/r.width};grid.setPointerCapture(e.pointerId);render();moveOrbPreview(e)
if(grid.dataset.fly!=null){
 let from=Number(grid.dataset.fly);delete grid.dataset.fly
 let step=r.width/6
 grid.querySelector('.pilot').animate([{transform:'translate('+(X(from)-X(i))*step+'px,'+(Y(from)-Y(i))*step+'px)'},{transform:'translateY(-10px) scale(1.45)',offset:.76},{transform:'none'}],270)
}
}
grid.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;let {path:p,r,dx,dy}=drag,x=(e.clientX-r.left)*6/r.width+dx,y=(e.clientY-r.top)*6/r.width+dy
for(let l=0;l<12;l++){let i=p.at(-1),u=x-X(i)-.5,v=y-Y(i)-.5;if(Math.max(Math.abs(u),Math.abs(v))<.55)break
let dirs=[Math.abs(u)>.54?Math.sign(u):0,Math.abs(v)>.54?6*Math.sign(v):0];if(Math.abs(v)>Math.abs(u))dirs.reverse();let j=dirs.map(t=>t+i).find(q=>adj(i,true).includes(q)&&b[q]!==5);if(j==null)break
fx('swap',.95+(i+j)%5*.025,l*.013*1000,.23);if(!drag.t){drag.t=performance.now();requestAnimationFrame(tick)}swap(b,i,j);if(p.at(-2)===j)p.pop();else p.push(j);render();if(!reduced)gem(i).animate([{transform:'translate('+(X(j)-X(i))*106+'%, '+(Y(j)-Y(i))*106+'%)'},{transform:'none'}],90)}
moveOrbPreview(e)}
function tick(){if(!drag?.t)return;let left=Math.max(0,secs()-(performance.now()-drag.t)/1000);mainEl.classList.toggle('urgent',left<=3);$('clock').style.width=100*left/secs()+'%';$('timer').textContent=left.toFixed(1)+'s';if(left)requestAnimationFrame(tick);else end()}
grid.onpointerup=e=>{if(drag?.id===e.pointerId)end()};grid.onlostpointercapture=grid.onpointercancel=e=>{if(drag?.id===e.pointerId)end(true)};document.onvisibilitychange=()=>{if(document.hidden&&drag)end(true)}
async function end(cancel=false){
if(!drag)return;$('held').hidden=true;let {a,path:p}=drag;drag=null;mainEl.classList.remove('urgent');$('clock').style.width='100%'
if(!cancel&&kind===2&&p.length>=2)b[p.at(-1)]=shape(b,p.at(-1))
if(cancel||p.length<2||!groups(b).length){b=a;render(cancel||p.length===1?undefined:'No match · Try a different route');return}
hero=p.at(-1);let broken=0;busy=true;hint=[];let total=0,count=0,depth=0,all=0,seconds=0,wild=0,base=[0,0,0]
fast=false;previous=null;mainEl.classList.add('resolving');mainEl.style.setProperty('--heat',0)
// Keep the release preview until each group is collected.
const opening=powered(score(b,p))
opening.def+=shield
echoBadge(opening);tally(opening,timeGain(opening.seconds),stars,-2)
const carry=shield,book=[[],[],[],[]]
if(carry)book[3].push(['Carried',carry])
let history={count:0,colors:[],swords:0}
while(groups(b).length){
 let v=score(b,p,depth,undefined,history)
 render('Resolving…')
 recordWave(book,v)
 await clearWave(v,count,p,depth,{opening,seconds,count,history})
 history={count:count+v.g.length,colors:uniq(history.colors.concat(v.types)),swords:history.swords+v.swords}
 wild+=v.wild;v.base.forEach((x,i)=>base[i]+=x)
 count+=v.g.length;total+=v.atk;all+=v.all;seconds+=v.seconds;shield+=v.def;stars=Math.min(cost(),stars+v.ch)
 broken+=chip(v.hit);for(let i of v.hit.concat(v.debris))b[i]=-1
 let moves=fill();depth++
 render(count+(count===1?' combo':' combos')+' · Refilling');$('rule').textContent=gravity()[0]+' Orbs moving '+gravity()[1].toLowerCase()
 await fall(moves)
}
let result=powered({base,wild,atk:total,def:shield,all})
total=result.atk;shield=result.def;all=result.all
for(const [j,i] of [0,3,1].entries())if(result.echo[j])book[i].push(['Echo',result.echo[j]])
// Keep every group count visible until that power takes its turn.
echoBadge(result)
tally(result,timeGain(seconds),stars,-2)
if(wild&&!result.echo.some(Boolean)){
 phase('Echo','No Strike, Storm or Guard to boost');await beat(700)
}
rounds++;best=Math.max(best,count)
bonus=timeGain(seconds);seconds=bonus
stars=Math.min(cost(),stars+(count>=3?1:0)+(count>=5?1:0))

let dealt=0,raw=0,heal=0,defeats=[]
const hurt=(e,d)=>{dealt+=d;e.hp=Math.max(0,e.hp-d)}
const foeName=i=>wind()?'Gale King':enemies[team[i].id]
// One focal point. Count each contribution inside its source slot.
async function release(i,targets){
 const entries=book[i],box=$('totals').children[i],num=box.querySelector('b')
 const groups=Number(box.dataset.groups||0)
 tally(result,seconds,stars,i)
 delete box.dataset.groups
 let subtotal=0
 const targetText=i===0?foeName(target):i===1?'All foes':'Block'
 phase(labels[i]+' · '+targetText,'')
 for(const [j,[why,value]] of entries.entries()){
   const prior=subtotal
   subtotal+=value
   const ms=Math.max(185,385-entries.length*23)
   const first=j===0
   const from=first?Math.min(groups,subtotal):prior
   countTo(num,from,subtotal,'',ms*.84)
   const caption=why==='Echo'?'Echo +'+value:why.endsWith('orbs')?'+'+value:why+' +'+value
   $('status').textContent=caption
   if(!fast)fx('pop',Math.min(1.8,.91+j*.13),0,.42)
   if(!fast&&!reduced){
     const peak=subtotal>=100?1.03:1.15
     num.animate([{scale:1},{scale:peak,color:'#fffbe4',offset:.65},{scale:1}],ms)
     box.animate([{filter:'brightness(1)'},{filter:'brightness(1.42)',offset:.58},{filter:'brightness(1)'}],ms)
   }
   await beat(ms,false)
 }
 num.textContent=String(subtotal)
 $('status').textContent=targetText
 await beat(350,true)
 if(!reduced&&!fast){
   const from=num.getBoundingClientRect()
   await Promise.all(targets.map(dest=>sendPower(from,dest,combatColors[i])))
 }
}
function mark(i,title,desc){
 tally(result,seconds,stars,i);phase(title,desc)
 if(i===2){
   const amount=totalFor({...result,seconds},i)
   $('status').innerHTML='<b style="color:'+combatColors[i]+'">'+labels[i]+' '+(i===2?'+'+amount+'s':amount)+'</b> · '+desc
 }
}
function impact(i,d,color){
 let e=team[i],amount=d
 hurt(e,d);if(!e.hp)defeats.push(dissolve(i));let storm=color===combatColors[1]
 drawHit(i,storm?1:0);burstLight(i,storm,count);popup(i,'−'+amount+' HP',color,storm?'Storm':d===2?'Thorns':'Strike')
}
mark(-1,count+' COMBO'+(count===1?'':'S'),wild?echoText(result):'Matches complete')

await beat(count>=4||wild?760:390)
if(total){
 await release(0,[$('party').children[target]])
 mark(0,'Strike · '+foeName(target),'')
 fx('hit',.76);fx('swap',1.7,.025,.7);impact(target,total,combatColors[0]);updateParty();$('rule').textContent='Strike · '+foeName(target)
 await beat(1050)
}
if(all&&team.some(e=>e.hp)){
 await release(1,[...$('party').children].filter((_,j)=>team[j].hp))
 mark(1,'Storm · All enemies','')
 fx('hit',.72);fx('block',1.45,.058,.38);fx('hit',1.3,.115,.23)
 team.forEach((e,i)=>{if(e.hp)impact(i,all,combatColors[1])})
 updateParty();$('rule').textContent='Storm · All enemies'
 if(!reduced)$('scene').animate([{boxShadow:'inset 0 0 85px #39efc7'},{boxShadow:'none'}],410)
 await beat(1050)
}
let victim=team[target]
if(bonus&&!(n===FINAL&&!team.some(e=>e.hp))){
 mark(2,'Time · Next move','Next move '+secs()+'s')
 $('timer').textContent=secs()+'s'
 if(!reduced)$('timer').animate([{scale:'1.8',color:'#fff'},{scale:'1'}],520)
 ping(4);await beat(800)
}
let attacks=[]
team.forEach((e,i)=>{if(e.hp){
 let m=plan(e);raw+=m.atk;heal+=m.heal;if(m.raw)attacks.push(i);
}})
const guard=shield
let absorbed=0,lost=0,remaining=guard
if(guard&&team.some(e=>e.hp)){
 await release(3,[$('hp')])
 mark(3,'Guard · Shield up',raw+' incoming')
 showHealth(guard)
 shieldCard('Guard up',guard+' Block',true);fx('block',1.25);$('hp').animate([{background:'#358fce'},{background:'transparent'}],480)
 await beat(1050)
}
for(const [j,i] of attacks.entries()){
 if(!hp)break
 const enemy=team[i],power=plan(enemy).atk,blocked=Math.min(power,remaining)
 const damage=Math.min(hp,power-blocked),actor=$('party').children[i]
 echoBadge(null)
 const title=foeName(i)+' · '+(j+1)+' / '+attacks.length
 actor.classList.add('acting')
 tally({...result,def:remaining},seconds,stars,-3)
 phase(title,power+' attack vs '+remaining+' Guard')
 await beat(480)
 launch(i,power)
 if(power)await wait(fast?130:525)

 remaining-=blocked;absorbed+=blocked;lost+=damage;hp-=damage
 tally({...result,def:remaining},seconds,stars,-3)
 fx(damage?'hit':'block',damage?.7:1)
 phase(title,power+' hit − '+blocked+' blocked · '+remaining+' Guard left')
 showHealth(remaining)
 $('bar').style.width=$('chip').style.width=hp/48*100+'%'
 shieldCard(foeName(i)+' · '+power+' − '+blocked+' = '+(power-blocked),damage?'−'+damage+' HP':'BLOCKED',!damage)
 if(!damage)$('hp').animate([{boxShadow:'0 0 30px #6aeaff'},{boxShadow:'none'}],490)
 if(damage){
   const force=Math.min(10,2+damage*.6)
   if(!reduced)mainEl.animate([0,-1,1,-.6,.6,0].map(x=>({transform:'translateX('+force*x+'px)'})),285)
   mainEl.animate([{boxShadow:'inset 0 0 95px #fc354daa'},{boxShadow:'inset 0 0 0 transparent'}],480)
   $('health').animate([{color:'#ff8479',scale:'1.18'},{scale:'1'}],600)
 }
 await beat(1120)
 actor.classList.remove('acting')
}
shield=has(9)?Math.min(3,remaining):0
if(hp&&raw&&guard>=raw&&has(0)&&victim.hp){
 impact(target,2,combatColors[0]);updateParty();phase('Thorns','Full block · Return 2 damage');await beat(1080)
}
if(heal&&hp&&team.some(e=>e.hp&&e.hp<e.max)){
 team.forEach((e,i)=>{if(e.hp){let gain=Math.min(e.max-e.hp,heal);e.hp+=gain;if(gain)popup(i,'+'+gain,'#7bfaca')}})
 updateParty();phase('Mender · Heal','Living enemies recover up to '+heal+' HP')
 await beat(1050)
}
boost=false;turn++
foe=team.filter(e=>e.hp).length
if(foe&&!team[target].hp)target=team.findIndex(e=>e.hp)
let fresh=[]
if(foe&&hp){
 if(sky()&&team[0].hp<=team[0].max/2)broke=true
 if(team.some(e=>e.id===2&&e.hp)||broke)fresh.push(plant())
}
lastTurn='Last · '+count+'× · '+dealt+' dealt · '+guard+' guard · '+absorbed+' blocked · '+(lost?'−'+lost+' HP':'Safe')
await Promise.all(defeats)
if(!foe&&hp){
 phase(room()[0]+' cleared',count+' combos · '+dealt+' damage dealt')
 await wait(fast?160:640)
}
for(const box of $('totals').children)delete box.dataset.groups
previous={...result,seconds};busy=false;mainEl.classList.remove('resolving');mainEl.style.removeProperty('--heat');render()
for(let i of fresh)if(!reduced)gem(i).animate([{transform:'scale(.1) rotate(-90deg)'},{transform:'scale(1.17)'},{transform:'none'}],300)
if(broken)$('tip').textContent='Broke '+broken+(broken===1?' obstacle':' obstacles')
if(!foe||!hp)finish()
}







function menu(title,body,options){modal.innerHTML='<small>ORBWARD  /  RIFT RUN</small><h2>'+title+'</h2>'+body;for(let [name,fn] of options){let btn=document.createElement('button');btn.innerHTML=name;btn.onclick=()=>{modal.close();fn()};modal.append(btn)}modal.showModal()}
modal.oncancel=e=>{if(!hp||!foe||modal.querySelector('#lodge,.bossPick,.vault,#dungeon.choosing'))e.preventDefault()}
function bossPicker(chosen){
 menu('Boss practice','<div class="bossPick">'+pilots[chosen]+' · 48 HP · Full mana · No relics</div>',
   hunts[FINAL].map((r,i)=>['<div class="bossRow"><img alt="" src="./art/'+monsters[i?6:4].key+'-idle1.webp"><div><b>'+enemies[i?6:4]+'</b><span>'+r[2]+'</span></div></div>',()=>{
     unlock();kind=chosen;start(i)
   }]).concat([['← Choose hunter',()=>{kind=chosen;selectHero()}]]))
}
function mapView(pick=false){
 if(practice)return menu('Boss practice','<p>'+pilots[kind]+' · '+room()[0]+'</p>',[['Resume',()=>{}],['Restart fight',()=>start(route[n])],['Switch boss',()=>bossPicker(kind)],['Choose hunter',selectHero]])
 const origin=n<0
 const next=origin?[0,1,2]:roads[n]?.[route[n]]||[]
 const floor=pick?n+1:n
 let selected=next[0],travelling=false
 const lanes=[[17,50,83],[21,53,84],[16,46,80],[20,51,83],[16,46,80],[20,51,83],[27,73]]
 const x=(k,i)=>k<0?50:lanes[k][i],y=k=>94-12.5*(k+1)
 const hereX=x(n,route[n]),hereY=y(n)
 let trails='',nodes=''
 function trail(k,i,j){
   const walked=route[k+1]===j&&(k<0||route[k]===i)
   const open=pick&&k===n&&(origin||i===route[n])
   const ax=x(k,i),ay=y(k),bx=x(k+1,j),by=y(k+1)
   const d='M'+ax+' '+ay+' C'+ax+' '+(ay-4.5)+' '+bx+' '+(by+4.5)+' '+bx+' '+by
   trails+='<path d="'+d+'" class="'+(walked?'walked':open?'open':'future')+'" '+(open?'data-trail="'+j+'"':'')+'/>'
 }
 for(let j=0;j<3;j++)trail(-1,0,j)
 paths.forEach((layer,k)=>layer.forEach((r,i)=>{
   const here=route[k]===i,available=pick&&k===floor&&next.includes(i)
   for(const j of roads[k]?.[i]||[])trail(k,i,j)
   const hidden=r.type==='Mystery'&&!here
   const icon=k===FINAL&&i?6:r[1][0]
   const name=here&&k===n?'You':here?'Cleared':r.type
   nodes+='<button class="stop '+(here?'visited ':'')+(hidden?'fog ':r.rare?'rarePath ':'')+'" style="left:'+x(k,i)+'%;top:'+y(k)+'%" '+(available?'data-road="'+i+'"':'disabled')+'><i>'+(hidden?'?':here?'✓':'<span class="mapIcon" style="background-position:'+icon*6.25+'% center"></span>')+'</i><b>'+name+'</b></button>'
 }))
 modal.innerHTML='<section id="dungeon" class="'+(pick?'choosing':'')+'"><header><strong>'+(origin?'Choose your trail':pick?'Choose a path':'Hunt map')+'</strong><b>'+hp+' / 48 HP</b></header><div id="pan" tabindex="0" aria-label="Scroll up to see the bosses"><div class="terrain"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><g>'+trails+'</g></svg>'+nodes+'<div class="camp">Trailhead</div><div id="walker" style="left:'+hereX+'%;top:'+hereY+'%">'+token(kind)+'</div></div></div><div id="scout" aria-live="polite"></div><button id="enter"></button></section>'
 const pan=$('pan'),walker=$('walker'),terrain=pan.firstElementChild
 function preview(i){
   if(travelling)return
   selected=i
   const k=floor,r=paths[k][i]
   modal.querySelectorAll('[data-road]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.road===i))
   modal.querySelectorAll('[data-trail]').forEach(p=>p.classList.toggle('chosen',+p.dataset.trail===i))
   if(pick)r[1].forEach(id=>prepare(k===FINAL&&i?6:id))
   const mystery=pick&&r.type==='Mystery'
   const reward=k===FINAL?r[2]:r.rare===3?'Mini-boss · '+Math.min(3,rareStock())+' rare choices · Either boss':r.elite?'Elite · +1 per hit'+(rareStock()?' · Guaranteed rare option':' · All rare relics owned'):'Hunt · Choose one of three relics'
   const details=r[1].map((id,j)=>enemies[k===FINAL&&i?6:id]+' '+(pick?maxLife(id,k,r):team[j].hp)+' HP').join(' · ')
   $('scout').innerHTML=mystery?'<b>Beyond the mist</b><span>A spring '+(origin?'grants 2 extra starting mana':'restores up to 8 HP')+' before a hunt, or an elite ambush offers a rare relic.</span>':
    '<b>'+r[0]+'</b><span>'+details+'</span><span>'+reward+'</span>'
   $('enter').textContent=pick?(mystery?'Enter the mist': 'Enter '+r[0])+'  →':'Resume hunt'
 }
 modal.querySelectorAll('[data-road]').forEach(btn=>btn.onclick=()=>{preview(+btn.dataset.road);fx('swap')})
 const focusAt=v=>Math.max(0,Math.min(pan.scrollHeight-pan.clientHeight,terrain.clientHeight*v/100-pan.clientHeight*.72))
 $('enter').onclick=async()=>{
   if(!pick)return modal.close()
   if(travelling||!next.includes(selected))return
   travelling=true
   $('enter').disabled=true
   $('enter').textContent='Travelling…'
   const path=modal.querySelector('.chosen'),length=path.getTotalLength()
   if(!reduced){
     pan.scrollTop=focusAt(hereY)
     pan.style.overflow='hidden'
     const begin=performance.now()
     await new Promise(resolve=>{
       function step(now){
         const t=Math.max(0,Math.min(1,(now-begin)/940))
         const p=path.getPointAtLength(length*t*t*(3-2*t))
         walker.style.left=p.x+'%';walker.style.top=p.y+'%'
         walker.style.marginTop=-Math.abs(Math.sin(t*5*Math.PI))*7+'px'
         pan.scrollTop=focusAt(p.y)
         if(t<1)requestAnimationFrame(step);else resolve()
       }
       requestAnimationFrame(step)
     })
     ping(4);await wait(220)
   }
   modal.close()
   route.push(selected);n++
   const event=room().event,gain=event==='Spring'&&n>0?Math.min(8,48-hp):0
   hp+=gain
   setup()
   if(room().type==='Mystery')menu(event==='Spring'?'Hidden spring':'Ambush!', '<p>'+(event==='Spring'?(n===0?'Gained 2 starting mana.':'Recovered '+gain+' HP.'):'Elite enemies deal +1 per hit.')+'</p><p>'+room()[0]+' · '+room()[2]+'</p>',[['Fight',()=>{}]])
 }
 preview(pick?selected:route[n])
 modal.showModal()
 modal.scrollTop=0
 pan.scrollTop=focusAt(hereY)
}
$('map').onclick=()=>mapView()
function finish(){
 let stat='<p>'+lastTurn+'</p><p>'+rounds+' turns · Best chain '+best+'</p>'
 if(practice)return menu((wind()?'Gale King':'Rift King')+(hp?' defeated':' · Defeat'),stat,[['Practice again',()=>start(route[n])],['Switch boss',()=>bossPicker(kind)],['Choose hunter',selectHero]])
 if(!hp)return menu('The trail ends here',stat,[['Retry wave · at least 24 HP',()=>setup(true)],['New run',selectHero]])
 if(n===FINAL)return menu((wind()?'Gale King defeated':'Rift King defeated'),stat+'<p>'+hp+' HP left · '+bag.map(i=>perks[i][0]).join(' · ')+'</p>',[['Hunt again',selectHero]])
 const rare=i=>i>=10&&i<15
 const pool=range(perks.length).filter(i=>!has(i)).map(i=>({i,key:Math.random()**(1/(rare(i)?1:i<5||i===15?4:2))})).sort((a,b)=>b.key-a.key).map(x=>x.i)
 const guaranteed=pool.filter(rare).slice(0,room().rare)
 const choices=uniq(guaranteed.concat(pool)).slice(0,3)
 const icons=[
 'M2 5l8 6 2-9 3 9 7-6-4 12-6 5-6-5Z',
 'M2 14 13 2 8 14Zm5 5L21 3l-6 14Zm6 3 10-12-3 10Z',
 'M5 3h9l-1 10 8 4v4H3v-4l3-4Z',
 'M10 2h4v3a9 9 0 1 1-4 0ZM12 8v6l4 2',
 'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z',
 'M12 2h8l-7 8h8L6 23l4-10H3Z',
 'M3 4l9-2 9 2v8l-9 10-9-10ZM12 5v13M6 10h12',
 'M4 2h16v4l-6 6 6 6v4H4v-4l6-6-6-6ZM6 6h12M6 18h12',
 'M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0ZM12 1v7M12 16v7M1 12h7M16 12h7',
 'M2 8l10-6 10 6v3H2ZM5 11v8m7-8v8m7-8v8M2 21h20',
 'M11 3h10l-6 10 4 4-1 4H2l1-5 7-3ZM3 4h5M1 8h5',
 'M22 2 17 17 7 22 2 17 6 8ZM10 8l2 4 4 1-4 2-2 4-2-4-4-2 4-1Z',
 'M12 1 22 9 12 23 2 9ZM2 9h20M12 1 8 9l4 14 4-14Z',
 'M2 16a6 6 0 1 1 12 0 6 6 0 1 1-12 0ZM10 9l4-3 4 2 2-4M16 1l1 2M21 10l2 1',
 'M5 15 16 3l6-1-1 6L9 19ZM3 12l9 9M2 22l5-5'
 ]
 icons.push('M10 16V6l3-5 3 5v10h4v2h-6v5h-2v-5H6v-2Z','M3 4l9-3 9 3v8l-9 10-9-10ZM7 9h10M12 5v9','M10 1h10l-7 9h8L5 23l5-10H3Z')
 const rarity=i=>rare(i)?'Rare':i<5||i===15?'Common':'Uncommon'
 const demo=new URLSearchParams(location.search).has('relic')
 menu('Choose one relic','<div class="vault" aria-hidden="true"><img src="./forge/chest.webp" alt=""><div></div></div>',choices.map(i=>[
   '<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg></i><div><small>'+rarity(i)+'</small><b>'+perks[i][0]+'</b><span>'+perks[i][1]+'</span></div>',
   ()=>{if(demo){history.replaceState(null,'',location.pathname);selectHero();return}bag.push(i);mapView(true)}
 ]))
 const vault=modal.querySelector('.vault'), chest=vault.querySelector('img')
 const cards=Array.from(modal.querySelectorAll('button'))
 cards.forEach((btn,j)=>{
   btn.className='relic revealed '+rarity(choices[j]).toLowerCase()
   btn.disabled=true
 })
 modal.scrollTop=0
 async function reveal(){
   if(!reduced){
     const speed=fast?.32:1
     await Promise.race([chest.decode().catch(()=>{}),wait(400)])
     const rect=vault.getBoundingClientRect(), x=rect.left+rect.width*.47,y=rect.top+rect.height*.56
     fx('block',.73,0,.36)
     chest.animate([{transform:'scale(.76)',opacity:0},{transform:'scale(1.05)',opacity:1,offset:.31},{transform:'scale(.94) rotate(-2deg)',offset:.5},{transform:'scale(1.2)',filter:'brightness(2.6)',offset:.61},{transform:'scale(1)',filter:'brightness(1)'}],760*speed)
     await wait(408*speed)
     fx('hit',.78,0,.42)
     vault.querySelector('div').animate([{opacity:0,transform:'scale(.1)'},{opacity:1,offset:.17},{opacity:0,transform:'scale(1.5)'}],530*speed)
     for(let j=0;j<32;j++){
       const mote=document.createElement('em'),a=j*2.4,r=65+97*Math.abs(Math.sin(j*123))
       vault.append(mote)
       mote.animate([{transform:'scale(.1)'},{opacity:1,offset:.21},{opacity:0,transform:'translate('+Math.cos(a)*r+'px,'+(Math.sin(a)*r-22)+'px) rotate(230deg) scale(.4)'}],{duration:(550+j*10)*speed,easing:'ease-out'}).onfinish=()=>mote.remove()
     }
     for(const [j,btn] of cards.entries()){
       const coin=btn.querySelector('i'),box=coin.getBoundingClientRect()
       const at=(dx,dy,s)=>'translate('+(x-box.left-box.width/2+dx)+'px,'+(y-box.top-box.height/2+dy)+'px) scale('+s+')'
       const lane=((j-1)*.28+.03)*rect.width
       coin.animate([{transform:at(0,0,.1),filter:'brightness(4)'},{transform:at(lane,-rect.height*.31,1.32),offset:.35},{transform:at(lane,-rect.height*.24,1.18),offset:.56},{transform:at(lane,-rect.height*.28,1.22),offset:.69},{transform:'translate(0,4px) scale(1.06)',offset:.94},{transform:'translate(0,0) scale(1)'}],{duration:1020*speed,easing:'ease-in-out'})
       btn.classList.add('flying')
       ping(2+j*3)
       await wait(94*speed)
     }
     await wait(775*speed)
   }
   cards.forEach(btn=>{btn.classList.add('landed');btn.disabled=false})
 }
 reveal()
}
function shuffled(a){
 for(let i=a.length-1;i>0;i--)swap(a,i,roll(i+1))
 return a
}
function cast(){
 if(busy||drag||boost||stars<cost())return
 let open=cells.filter(i=>playable(b[i])),old=b.slice()
 if(kind<2){
   let palette=kind===0?[0,1]:shuffled([0,1,2,3,4,8])
   let pool=shuffled(open.map((_,j)=>palette[j%palette.length]))
   open.forEach((i,j)=>b[i]=pool[j])
 }else if(kind===2){
   for(let i of open)if(b[i]===4)b[i]=0;else if(b[i]===3)b[i]=2
 }else if(kind===3){
   for(let i of open.filter(i=>b[i]===1))b[i]=0
 }else for(let i of open)if(b[i]===8)b[i]=2
 let changed=open.filter(i=>b[i]!==old[i])
 if(!changed.length){render('No orbs to change · Mana saved');return}
 unlock();fx('pop',.78);stars-=cost();boost=true;hint=[]
 render(skills[kind][0]+' · '+changed.length+(kind===3?' Guard → Strike':' changed')+' · Drag to play');cutin(kind,skills[kind][0])
 if(!reduced)changed.forEach((i,j)=>gem(i).animate([{transform:'scale(.4)',filter:'brightness(2)'},{transform:'scale(1.09)'},{transform:'none'}],{duration:270,delay:j*6,fill:'backwards'}))
}
$('burst').onclick=cast
$('more').onclick=()=>{if(!drag&&!busy)$('options').showModal()}
$('resume').onclick=()=>$('options').close()
for(const id of ['map','help'])$(id).addEventListener('click',()=>{if($('options').open)$('options').close()},true)
$('help').onclick=()=>menu(pilots[kind]+' · XXIII','<p>'+abilityInfo(kind)+'</p><p>Your hunter rides a real tile. The tile can match and refill beneath you. Landings carry through fights. Tap an outlined orb to change your start. Move horizontally or vertically. Only straight lines of 3 or more clear. Your passive counts cascades. Shifter picks one color on release, preferring the original in a tie. Cascades use normal tiles.</p><p>Echo crystals match only each other. The purple + numbers beside the labels show the Echo bonus already included. Three add 2 Strike, 2 Guard and 1 Storm to powers you matched during the same turn, including cascades. Each extra crystal adds 1 to the Strike and Guard bonus. Storm gets half the total bonus, rounded up.</p><p>Pause during combat to step through each effect by tapping the board. Tap Auto to resume. The totals show the previous turn until you start a drag. Mana always shows your current charge.</p><p>Tap a target, then drag on the board to move your hunter. Line up 3 or more. Backtrack to undo. Release to attack. Empty moves reset.</p><p><b>Orange sword</b> · 5 to target<br><b>Blue shield</b> · 5 block this turn<br><b>Green bolt</b> · 3 to each foe<br><b>Purple star</b> · 2 mana. Cast your skill before moving. It changes orbs without starting the timer or clearing matches. Rocks and mines stay in place.<br><b>Amber hourglass</b> · Three add 2 seconds to your next move. Each extra orb adds 1 second. Groups and cascades stack up to +5s. Time carries into the next room and expires after one successful move.</p><p>Longer lines add power. At 3 combos get 1 mana. At 5 or more get 2 mana total. Two hints per wave, including retries. Combos never restore hints. Start each fight with 2 mana before relics. Your skill cost is your mana cap.</p><p>Match directly beside a rock or either side of a wall segment to break it. A wall blocks both movement and matches until then. When a mine falls onto your hunter, it becomes a fresh orb. The Rift King rotates gravity clockwise after every turn. Follow the arrows above the board. All cascades in one turn use the same direction. The Gale King charges before his heavy strike. Clear beside a mine for 4 target damage. Up to seven mines. Attacks grow after turn 7. HP carries between fights. Later mystery springs restore up to 8 HP. Follow a connected path. Elite fights add 4 HP per foe and 1 damage per hit, with a guaranteed rare option. Defeat the Magma Wyrm to see up to three unowned rare relics and keep both final bosses available.</p>'+bag.map(i=>'<p><b>'+perks[i][0]+'</b> '+perks[i][1]+'</p>').join(''),[['Resume',()=>{}],['Move timer · '+base+'s ↻',()=>{base=base===10?12:base===12?8:10;render();$('help').click()}],['Change hunter · restart',selectHero]])







function suggest(){
let top=-Infinity,path=[]
for(let t=0;t<350;t++){let a=b.slice(),p=[choose(cells.filter(canStart))]
for(let l=0;l<11;l++){let i=p.at(-1),j=choose(adj(i,true).filter(q=>a[q]!==5&&!p.includes(q)));if(j==null)break;swap(a,i,j);p.push(j);let v=score(a,p);if(!v.g.length)continue;let f=forecast(powered(v)),z=f.effective+timeGain(v.seconds)*.7-f.lost*1.3+v.g.length*1.5-p.length*.55;if(z>top){top=z;path=p.slice()}}}return path}
$('hint').onclick=()=>{if(busy){manual=!manual;fast=false;playbackLabel();if(!manual)nextBeat?.();return}if(hint.length){hint=[];render();return}hint=suggest();if(hint.length){hints--;render('Follow 0 → '+(hint.length-1)+' · Start at zero')}else if(boost)render('No hint found · Your cast is still ready');else{do{for(let i of cells)if(playable(b[i]))b[i]=drawTile()}while(groups(b).length);render('No short route found · Board shuffled')}}
if(new URLSearchParams(location.search).has('relic')){start();finish()}else selectHero()
