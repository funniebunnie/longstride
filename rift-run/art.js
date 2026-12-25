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
 const sheet='<span class="strip" style="--art:url(./forge/'+m.key+'.webp);--side:'+size+';--speed:'+(k===10?760:k===4?1720:1140+71*(k%6))+'ms"></span>'
 const poses=full?'':Object.entries(m.poses).filter(([name])=>name!=='idle').map(([name,[[,h]]])=>
    '<img class="'+name+'" alt="" src="./art/'+m.key+'-'+name+'1.webp" style="height:'+Math.min(100,h*size*0.91)+'%;bottom:0">').join('')
 return '<span aria-hidden="true" class="mon '+(full?'full':'single')+'" data-frame="idle">'+sheet+poses+'</span>'
}
// The hunter sweeps across the board when a skill is cast.
function cutin(k,title){
 let e=document.createElement('div');e.className='cutin '+hunters[k];e.innerHTML='<img src="./forge/'+hunters[k]+'.webp" alt=""><b>'+title+'</b>';grid.append(e)
 e.animate(reduced?[{opacity:1},{opacity:1,offset:.8},{opacity:0}]:[{transform:'translateX(-100%)'},{transform:'none',offset:.22},{transform:'translateX(2%)',offset:.75},{transform:'translateX(105%)'}],{duration:850,easing:'ease-out'}).finished.then(()=>e.remove())
}

;[0,1,2,3,4,8].forEach((k,i)=>{
 gems[k]='<svg class="gem" role="img" aria-label="'+['Strike','Guard','Storm','Mana','Time','Echo'][i]+'" viewBox="'+i%3*100+' '+Math.floor(i/3)*100+' 100 100" overflow="hidden"><image href="./forge/orbs.webp" width="300" height="200"/></svg>'
})
