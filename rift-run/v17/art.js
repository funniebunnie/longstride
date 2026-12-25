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
const places=[['forest','sepia(.35) hue-rotate(205deg) saturate(1.25) brightness(.72)'],['desert',''],['swamp',''],['forest',''],['snow',''],['desert','hue-rotate(-18deg) brightness(.62)'],['snow','hue-rotate(38deg) saturate(.75) brightness(.72)'],['volcano',''],['storm','']]
const placeOf=()=>places[room()[3]]
// The battlefield. The empty monster group is where showParty splits the drawing.
const art=()=>{let [bg,tint]=placeOf();return `<svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice"><image href="./art/bg-${bg}.webp" x="0" y="-44" width="400" height="229" preserveAspectRatio="xMidYMid slice" style="filter:${tint||'none'}"/><g id="monster"></g></svg>`}
const colors=['#ff7554','#4eb5fe','#51dfb0','#be8cff','#ffcc58','#8592ad','#454c68','#ffcc76'],icons=['M17 43L42 11 51 9 49 20 24 48Z M11 32L28 49 24 53 7 36Z M10 45L15 50 9 56 4 51Z','M30 11L46 17V29Q46 42 30 49Q14 42 14 29V17ZM30 17V42Q40 36 40 28V21Z','M34 8L14 33H27L23 52 47 24H33Z','M30 10L36 24 51 30 36 36 30 50 24 36 9 30 24 24Z','M14 12H33L21 31H31L14 49ZM37 12H46V49H21L40 25H30Z','M13 38L21 19 35 14 47 32 42 42 20 45Z','M27 10H33V50H27ZM10 27H50V33H10ZM14 18L18 14 46 42 42 46ZM42 14L46 18 18 46 14 42Z','']
const gems=colors.map((c,k)=>`<svg class=gem viewBox="0 0 60 60"><defs><linearGradient id="g${k}" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${['#ca3040','#3253c7','#078575','#7732cd','#cb750b','#46516a','#18172d','#cd6913'][k]}"/></linearGradient></defs>${k===7?'<path fill="#ffc864" stroke="#fff5bd" stroke-width="2" d="M5 45L10 21Q30 -12 50 21L55 45 42 41 48 55H11L18 41Z"/><path fill="#19213a" d="M12 34Q30 3 48 34L41 43H19Z"/><path stroke="white" stroke-width="4" d="M23 30V36M37 30V36"/><path fill="#f65b47" d="M10 40L51 44 46 52 15 48Z"/>':`<rect x="4" y="5" width="52" height="51" rx="${[17,25,16,24,17,9,22][k]}" fill="url(#g${k})" stroke="${c}" stroke-width="2"/><path stroke="white" opacity=".36" fill="none" stroke-width="3" stroke-linecap="round" d="M17 12Q24 7 37 10"/><path fill-rule="evenodd" fill="${k===6?'#ff8563':k===5?'#343e58':'#fff7e4'}" d="${icons[k]}"/>`}</svg>`)
const hunters=['commander','skylark','shifter','duelist','tempest']
function avatar(k){return '<span class="face '+hunters[k]+'"><img src="./art/hunter-'+hunters[k]+'.webp" alt="" draggable="false" decoding="sync"></span>'}
gems[8]=`<svg class="gem" viewBox="0 0 60 60" role="img" aria-label="Echo crystal"><path fill="#523f90" stroke="#fcfaff" stroke-width="2" stroke-linejoin="round" d="M30 3L55 22 49 42 30 57 11 42 5 22Z"/><path fill="#9cf7ff" d="M30 5L7 22H20Z"/><path fill="#fcf3ac" d="M30 5L53 22H40Z"/><path fill="#f0c8ff" d="M20 22L30 5 40 22Z"/><path fill="#52b9fc" d="M7 22H20L30 55 12 41Z"/><path fill="#fa88ba" d="M53 22H40L30 55 48 41Z"/><path fill="#955cda" d="M20 22H40L30 55Z"/><path fill="white" d="M30 11L33 23 44 26 33 29 30 42 27 29 16 26 27 23Z"/></svg>`
function portrait(k){
 const m=monsters[k]
 const drawings=Object.entries(m.poses).map(([name,[[,h]]])=>{
   const height=Math.min(1,h*(m.size||1))
   return '<img class="'+name+'" alt="" src="./art/'+m.key+'-'+name+'1.webp" style="height:'+height*100+'%;bottom:'+(name==='die'?0:Math.min(1-height,m.lift||0)*100)+'%">'
 })
 return '<span class="mon" data-frame="idle">'+drawings.join('')+'</span>'
}
// The hunter sweeps across the board when a skill is cast.
function cutin(k,title){
 let e=document.createElement('div');e.className='cutin '+hunters[k];e.innerHTML='<img src="./art/hunter-'+hunters[k]+'.webp" alt=""><b>'+title+'</b>';grid.append(e)
 e.animate(reduced?[{opacity:1},{opacity:1,offset:.8},{opacity:0}]:[{transform:'translateX(-100%)'},{transform:'none',offset:.22},{transform:'translateX(2%)',offset:.75},{transform:'translateX(105%)'}],{duration:850,easing:'ease-out'}).finished.then(()=>e.remove())
}

// One reusable jewel per power keeps the drag path light.
icons[4]='M17 12H43V16H41V20Q41 26 34 30Q41 34 41 40V44H43V48H17V44H19V40Q19 34 26 30Q19 26 19 20V16H17Z M23 16V20Q23 24 30 28Q37 24 37 20V16Z M23 44H37V40Q37 36 30 32Q23 36 23 40Z M24 43L30 38L36 43Z M25 21H35L30 25Z'
const cuts=[
 ['#ffb77b','#f44232','#9e1133','#ff6c37'],
 ['#8df6ff','#308ff8','#1a3399','#4ed2ff'],
 ['#99ffe4','#08be8a','#005463','#21ffc0'],
 ['#f4bfff','#ac57f9','#5311a4','#c089ff'],
 ['#fff496','#ffad17','#ae4107','#ffd950']
]
const jewels=document.createElementNS('http://www.w3.org/2000/svg','svg')
jewels.style.cssText='position:absolute;width:0;height:0;pointer-events:none'
jewels.setAttribute('aria-hidden','true')
jewels.innerHTML='<defs>'+cuts.map(([light,body,edge,rim],k)=>{
 gems[k]='<svg class="gem" viewBox="0 0 60 60" role="img" aria-label="'+['Strike','Guard','Storm','Mana','Time'][k]+'"><use href="#orb'+k+'"/></svg>'
 return `<radialGradient id="tone${k}" cx=".42" cy=".22" r=".8"><stop stop-color="${light}"/><stop offset=".49" stop-color="${body}"/><stop offset=".87" stop-color="${edge}"/><stop offset="1" stop-color="${rim}"/></radialGradient>
 <g id="orb${k}"><circle cx="30" cy="31" r="27" stroke="#060d19" stroke-width="2" fill="${edge}"/>
 <circle cx="30" cy="29" r="26" fill="url(#tone${k})" stroke="${light}" stroke-width="1.15"/>
 <path d="M7 24Q10 6 30 5Q46 5 52 19Q31 11 7 24" fill="#fff" opacity=".26"/>
 <path d="M12 16Q16 10 24 9" stroke="#fff" stroke-linecap="round" stroke-width="2.6" opacity=".85"/>
 <path d="M16 47Q30 57 45 46" stroke="${light}" stroke-width="1.6" fill="none" opacity=".68"/>
 <g transform="translate(4.5 3.7) scale(.85)" fill-rule="evenodd"><path d="${icons[k]}" transform="translate(0 2)" fill="${edge}" stroke="${edge}" stroke-width="2.6"/><path d="${icons[k]}" fill="#fffce3" stroke="#fff" stroke-width=".65"/></g>
 <circle cx="48" cy="18" r="1.7" fill="#fff" opacity=".7"/></g>`
}).join('')+'</defs>'
document.body.prepend(jewels)
