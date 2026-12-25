// Pictures live in art/. Each monster has idle, attack, hurt and die drawings.
// Each pose lists [width, height] compared with the monster's standing height. rig.js animates them.
const monsters=[
 {key:'duskfang',size:.8,w:0.729,poses:{idle: [[0.729, 1.0]], attack: [[0.876, 0.892]], hurt: [[0.798, 0.967]], die: [[0.964, 0.572]]}},
 {key:'stonehide',size:.82,room:1.2,w:1.409,poses:{idle: [[1.409, 1.0]], attack: [[1.15, 0.93]], hurt: [[1.345, 0.993]], die: [[1.902, 0.544]]}},
 {key:'weaver',size:.92,w:1.222,poses:{idle: [[1.222, 1.0]], attack: [[1.187, 1.074]], hurt: [[1.11, 1.12]], die: [[1.65, 0.557]]}},
 {key:'warden',size:.9,w:0.751,poses:{idle: [[0.751, 1.0]], attack: [[0.694, 1.07]], hurt: [[0.782, 0.99]], die: [[1.16, 0.874]]}},
 {key:'riftking',w:1.001,poses:{idle: [[1.001, 1.0]], attack: [[1.34, 1.02]], hurt: [[1.036, 1.006]], die: [[0.822, 0.907]]}},
 {key:'mender',w:0.805,poses:{idle: [[0.805, 1.0]], attack: [[0.696, 0.999]], hurt: [[0.72, 1.083]], die: [[1.28, 0.613]]}},
 {key:'galeking',w:1.041,poses:{idle: [[1.041, 1.0]], attack: [[1.22, 0.876]], hurt: [[1.024, 1.06]], die: [[0.993, 0.881]]}},
 {key:'emberling',size:.56,room:.8,w:1.22,poses:{idle: [[1.22, 1.0]], attack: [[0.978, 1.172]], hurt: [[1.242, 1.072]], die: [[1.421, 0.699]]}},
 {key:'gloomcap',size:.58,room:.8,w:0.845,poses:{idle: [[0.845, 1.0]], attack: [[1.239, 1.088]], hurt: [[1.003, 0.877]], die: [[0.945, 0.75]]}},
 {key:'gelmaw',size:.54,room:.85,w:0.919,poses:{idle: [[0.919, 1.0]], attack: [[1.181, 1.03]], hurt: [[0.931, 0.959]], die: [[1.167, 0.744]]}},
 {key:'voltbat',size:.5,room:.9,lift:.42,w:2.333,poses:{idle: [[2.333, 1.0]], attack: [[2.458, 1.156]], hurt: [[2.305, 1.18]], die: [[2.242, 0.893]]}},
 {key:'shardeye',size:.56,room:.8,lift:.34,w:1.026,poses:{idle: [[1.026, 1.0]], attack: [[0.91, 1.05]], hurt: [[1, 0.959]], die: [[1.07, 0.74]]}},
 {key:'foxfire',size:.84,w:0.925,poses:{idle: [[0.925, 1.0]], attack: [[0.901, 1.015]], hurt: [[0.952, 1.154]], die: [[0.939, 0.883]]}},
 {key:'thornmaw',size:.95,w:0.942,poses:{idle: [[0.942, 1.0]], attack: [[0.865, 1.064]], hurt: [[0.9, 1.139]], die: [[1.043, 0.713]]}},
 {key:'frostreaper',size:.9,lift:.05,w:0.574,poses:{idle: [[0.574, 1.0]], attack: [[0.599, 0.987]], hurt: [[0.737, 0.985]], die: [[1.04, 0.549]]}},
 {key:'dunestinger',room:1.25,w:1.147,poses:{idle: [[1.147, 1.0]], attack: [[0.911, 0.951]], hurt: [[1.114, 1.099]], die: [[1.519, 0.673]]}},
 {key:'magmawyrm',w:0.761,poses:{idle: [[0.761, 1.0]], attack: [[0.59, 1.04]], hurt: [[0.663, 1.07]], die: [[1.21, 0.619]]}}
]
function art(){
 const tints=[0,12,19,-15,194,-11,-30,-18,192]
 return '<div class="vault" style="--tint:'+tints[room()[3]]+'deg"></div><div class="embers" aria-hidden="true">'+Array.from({length:14},(_,i)=>'<i style="left:'+((i*37)%99)+'%;animation-delay:-'+i*.53+'s"></i>').join('')+'</div>'
}
const colors=['#ff7554','#4eb5fe','#51dfb0','#be8cff','#ffcc58','#8592ad','#454c68','#ffcc76'],icons=['M17 43L42 11 51 9 49 20 24 48Z M11 32L28 49 24 53 7 36Z M10 45L15 50 9 56 4 51Z','M30 11L46 17V29Q46 42 30 49Q14 42 14 29V17ZM30 17V42Q40 36 40 28V21Z','M34 8L14 33H27L23 52 47 24H33Z','M30 10L36 24 51 30 36 36 30 50 24 36 9 30 24 24Z','M14 12H33L21 31H31L14 49ZM37 12H46V49H21L40 25H30Z','M13 38L21 19 35 14 47 32 42 42 20 45Z','M27 10H33V50H27ZM10 27H50V33H10ZM14 18L18 14 46 42 42 46ZM42 14L46 18 18 46 14 42Z','']
const gems=colors.map((c,k)=>`<svg class=gem viewBox="0 0 60 60"><defs><linearGradient id="g${k}" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${['#ca3040','#3253c7','#078575','#7732cd','#cb750b','#46516a','#18172d','#cd6913'][k]}"/></linearGradient></defs>${k===7?'<path fill="#ffc864" stroke="#fff5bd" stroke-width="2" d="M5 45L10 21Q30 -12 50 21L55 45 42 41 48 55H11L18 41Z"/><path fill="#19213a" d="M12 34Q30 3 48 34L41 43H19Z"/><path stroke="white" stroke-width="4" d="M23 30V36M37 30V36"/><path fill="#f65b47" d="M10 40L51 44 46 52 15 48Z"/>':`<rect x="4" y="5" width="52" height="51" rx="${[17,25,16,24,17,9,22][k]}" fill="url(#g${k})" stroke="${c}" stroke-width="2"/><path stroke="white" opacity=".36" fill="none" stroke-width="3" stroke-linecap="round" d="M17 12Q24 7 37 10"/><path fill-rule="evenodd" fill="${k===6?'#ff8563':k===5?'#343e58':'#fff7e4'}" d="${icons[k]}"/>`}</svg>`)
const hunters=['commander','skylark','shifter','duelist','tempest']
function avatar(k){return '<span class="face '+hunters[k]+'"><img src="./forge/'+hunters[k]+'.webp" alt="" draggable="false" decoding="sync"></span>'}
gems[8]=`<svg class="gem" viewBox="0 0 60 60" role="img" aria-label="Echo crystal"><path fill="#523f90" stroke="#fcfaff" stroke-width="2" stroke-linejoin="round" d="M30 3L55 22 49 42 30 57 11 42 5 22Z"/><path fill="#9cf7ff" d="M30 5L7 22H20Z"/><path fill="#fcf3ac" d="M30 5L53 22H40Z"/><path fill="#f0c8ff" d="M20 22L30 5 40 22Z"/><path fill="#52b9fc" d="M7 22H20L30 55 12 41Z"/><path fill="#fa88ba" d="M53 22H40L30 55 48 41Z"/><path fill="#955cda" d="M20 22H40L30 55Z"/><path fill="white" d="M30 11L33 23 44 26 33 29 30 42 27 29 16 26 27 23Z"/></svg>`
const fullSheets=new Set([0,7,9])
function portrait(k){
 const m=monsters[k],full=fullSheets.has(k)
 const size=[100,103,97,94,111,98,110,80,83,84,102,75,102,102,91,101,100][k]
 const idle=({0:'wolf12',7:'fire12',9:'slime12'})[k]
 const sheet='<span class="strip" style="--idle:url(./forge/'+(idle||m.key)+'.webp);--art:url(./forge/'+m.key+'.webp);--side:'+size+';--speed:'+(full?1320+k*17:k===10?840:k===4?1820:1450+62*(k%6))+'ms"></span>'
 const poses=full?'':Object.entries(m.poses).filter(([name])=>name!=='idle').map(([name,[[,h]]])=>
    '<img class="'+name+'" alt="" src="./art/'+m.key+'-'+name+'1.webp" style="height:'+Math.min(100,h*size*0.91)+'%;bottom:0">').join('')
 return '<span aria-hidden="true" class="mon '+(full?'full':'single')+'" data-frame="idle">'+sheet+poses+'</span>'
}
// The hunter sweeps across the board when a skill is cast.
function cutin(k,title){
 let e=document.createElement('div');e.className='cutin '+hunters[k];e.innerHTML='<img src="./forge/'+hunters[k]+'.webp" alt=""><b>'+title+'</b>';grid.append(e)
 e.animate(reduced?[{opacity:1},{opacity:1,offset:.8},{opacity:0}]:[{transform:'translateX(-100%)'},{transform:'none',offset:.22},{transform:'translateX(2%)',offset:.75},{transform:'translateX(105%)'}],{duration:850,easing:'ease-out'}).finished.then(()=>e.remove())
}

// The inset symbols share a warm outline, a light bevel and a small contact shadow.
const stones=[
 ['Strike','#ffb878','#ff4d33','#a40c2b','#ff7141','<path d="M-5 10V-16L0-23 5-16V10Z" fill="#fffdeb"/><path d="M0-20V8H4V-15Z" fill="#c8cadd" stroke="none"/><path d="M-3 10H3V20H-3Z" fill="#9c4834"/><path d="M-12 12L-10 6L0 8L10 6L12 12H4L0 15L-4 12Z" fill="#ffca46"/><circle cy="21" r="3" fill="#ffde73"/>'],
 ['Guard','#a8f6ff','#2499fa','#18359e','#5ad8ff','<path d="M0-18Q8-13 17-13V-2Q17 11 0 20Q-17 11-17-2V-13Q-8-13 0-18Z" fill="#fff9d9"/><path d="M0-12L12-8V-1Q12 8 0 14Q-12 8-12-1V-8Z" stroke="none" fill="#3974cc"/><path d="M0-12V0H-12V-8ZM0 0H12Q11 8 0 14Z" stroke="none" fill="#d3f6ff"/>'],
 ['Storm','#acffbc','#0ec581','#006054','#4cffa9','<path d="M-1-19H14L4-5H17L-10 21L-4 5H-16Z" fill="#fff9ca"/><path d="M-9 2L1-17H10L-2-1Z" fill="white" stroke="none"/>'],
 ['Mana','#ffbffc','#ad52ee','#57169f','#db8aff','<path d="M0-21Q4-4 20 0Q4 4 0 21Q-4 4-20 0Q-4-4 0-21Z" fill="#fffbe1"/><path d="M0-14V0L-13 0L-4-4ZM0 0H13L4 4L0 14Z" fill="#ddbfff" stroke="none"/>'],
 ['Time','#fff49a','#ffad19','#b64b05','#ffda44','<path d="M-11-15Q-12-5-3 0Q-12 6-11 15H11Q12 6 3 0Q12-5 11-15Z" fill="#fff7df"/><path d="M-8-9H8L0-1ZM-8 13L0 5L8 13Z" fill="#e48916" stroke="none"/><path d="M-14-18H14V-14H-14ZM-14 14H14V18H-14Z" fill="#ffd550"/>'],
 ['Echo','#ffffff','#e2f7ff','#747497','#f1ffff','<path d="M-20-6L-11-15H11L20-6L0 17Z" fill="#e8fcff"/><path d="M-19-6H-8L0 16ZM19-6H8L0 16Z" fill="#808ac1" stroke="none"/><path d="M-8-6L0 15L8-6Z" fill="#b6f4ff" stroke="none"/><path d="M-18-6H18M-11-14L-8-6L0-14L8-6L11-14M-8-6L0 15L8-6" fill="none" stroke="#475170" stroke-width="1.6"/><path d="M-6-5L0 10L1-5Z" fill="white" stroke="none"/>']
]
const shared=document.createElementNS('http://www.w3.org/2000/svg','svg')
shared.style.cssText='position:absolute;width:0;height:0;pointer-events:none'
shared.setAttribute('aria-hidden','true')
shared.innerHTML='<defs>'+stones.map(([label,light,body,edge,rim,icon],i)=>{
 const ink=i===5?'#323146':'#301624'
 gems[i===5?8:i]='<svg class="gem" viewBox="0 0 64 64" role="img" aria-label="'+label+'"><use href="#jewel'+i+'"/></svg>'
 return `<radialGradient id="polish${i}" cx=".47" cy=".67" r=".66">
 <stop stop-color="${light}"/><stop offset=".38" stop-color="${body}"/><stop offset=".82" stop-color="${edge}"/><stop offset="1" stop-color="${rim}"/></radialGradient>
 <linearGradient id="lens${i}" x2=".08" y2="1"><stop stop-color="white" stop-opacity=".95"/><stop offset=".46" stop-color="${light}" stop-opacity=".45"/><stop offset="1" stop-color="white" stop-opacity=".09"/></linearGradient>
 <radialGradient id="pool${i}"><stop stop-color="white"/><stop offset=".48" stop-color="${rim}"/><stop offset="1" stop-color="${rim}" stop-opacity="0"/></radialGradient>
 <g id="jewel${i}">
 <circle cx="32" cy="33" r="30" fill="${edge}" stroke="#230d20" stroke-width="2"/>
 <circle cx="32" cy="31.5" r="29" fill="url(#polish${i})" stroke="${light}" stroke-width="1.2"/>
 <circle cx="32" cy="31.5" r="26.9" stroke="#200423" opacity=".32" stroke-width="2.6" fill="none"/>
 <ellipse cx="33" cy="52" rx="19" ry="7.6" fill="url(#pool${i})"/>
 <path d="M6 32Q8 55 32 59Q55 57 59 29Q52 52 37 47Q12 52 6 32" fill="${rim}" opacity=".42"/>
 <g transform="translate(32 32) rotate(${i===0?42:0})" stroke="${ink}" stroke-width="2.65" stroke-linejoin="round">${icon}</g>
 <path d="M7 26C10 4 38-4 53 14C59 22 45 20 30 26C15 32 5 34 7 26" fill="url(#lens${i})"/>
 <path d="M11 19Q17 7 32 6L27 11Q18 13 14 21Z" fill="white" opacity=".92"/>
 <ellipse cx="10" cy="24" rx="1.8" ry="2.7" transform="rotate(22 10 24)" fill="white"/>
 <path d="M53 15Q62 30 54 38Q58 27 53 15M15 50Q32 62 48 51Q33 65 15 50" fill="white" opacity=".8"/>
 <path d="M50 38L51 43L56 44L51 45L50 50L49 45L44 44L49 43Z" fill="white"/></g>`
}).join('')+'</defs>'
document.body.prepend(shared)
