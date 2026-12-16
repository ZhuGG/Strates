import { Slide, strata, genes } from './life.mjs'
import { Lens, preview } from './lens.mjs'
import { Soundscape } from './audio.mjs'

const $=id=>document.getElementById(id)
const lens=new Lens($('scope')), sound=new Soundscape()
const panel=$('panel'), keys=new Set()
const touch=matchMedia('(pointer:coarse)').matches
const palette=['none','hue-rotate(70deg)','hue-rotate(45deg)','none','hue-rotate(28deg)','none']
const fmt=n=>String(n).padStart(2,'0')
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('strates.'+key))??fallback}catch{return fallback}}
const write=(key,value)=>{try{localStorage.setItem('strates.'+key,JSON.stringify(value))}catch{}}
let record=Number(read('best',0))||0
let game=new Slide(lens.width,lens.height), paused=false, target=null, waiting=false
let transition=0
let lastLife='', previous=0, accumulator=0, nextHud=0
const movement=touch?'Touchez pour nager.':'Clic ou flèches pour nager.'
function soundLabel(){
  const label=sound.settings.muted?'Activer le son':'Couper le son'
  $('sound').setAttribute('aria-label',label)
  $('sound').title=label
  $('sound').querySelector('use').setAttribute('href',sound.settings.muted?'#silent':'#speaker')
}
function unlock(){sound.unlock().catch(()=>{})}
function chime(combo){
  const ctx=sound.context
  if(!ctx || sound.settings.muted) return
  const o=ctx.createOscillator(), vol=ctx.createGain(), now=ctx.currentTime
  const hz=[0,349,440,523,659,784][combo]
  o.frequency.setValueAtTime(hz*.65,now)
  o.frequency.exponentialRampToValueAtTime(hz,now+.05)
  vol.gain.setValueAtTime(.001,now)
  vol.gain.exponentialRampToValueAtTime(.27,now+.014)
  vol.gain.exponentialRampToValueAtTime(.001,now+.38)
  o.connect(vol).connect(sound.fx)
  o.start()
  o.stop(now+.4)
}
$('sound').onclick=()=>{sound.mute();unlock();soundLabel()}
soundLabel()
$('fullscreen').hidden=!document.fullscreenEnabled
$('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()}catch{}
}
document.addEventListener('fullscreenchange',()=>{
  $('fullscreen').setAttribute('aria-label',document.fullscreenElement?'Quitter le plein écran':'Plein écran')
})
function resetInput(){
  keys.clear()
  target=null
}
function layout(){
  const idle=game.state==='idle'
  document.body.classList.toggle('playing',!idle)
  $('home').hidden=$('population').hidden=!idle
  $('hud').hidden=$('stage').hidden=$('pause').hidden=idle
  $('record').hidden=!record
  $('record').textContent='Record   '+record+' pts'
  $('step').textContent='Strate '+fmt(game.level+1)+' / 06'
  $('name').textContent=strata[game.level][0]
  const slide=['lame','spirale','fievre'][Math.floor(game.level/2)]
  $('field').style.backgroundImage='url("./assets/'+slide+'.webp")'
  $('field').style.filter=palette[game.level]
  resetInput()
  lens.effects=[]
  lens.trail=[]
  if(!idle) lens.effectsFor([{kind:'pulse',x:game.w/2,y:game.h/2,radius:game.range}])
  updateHud()
}
function updateHud(){
  const s=game
  const pop=s.cells.length+s.hunters.length+(s.player?1:0)
  if(s.state==='idle'){$('pop').textContent=pop;return}
  const stamp=s.hp+'-'+s.maxHp
  if(stamp!==lastLife){
    $('life').innerHTML=Array.from({length:s.maxHp},(_,i)=>'<i class="'+(i<s.hp?'live':'')+'"></i>').join('')
    $('life').setAttribute('aria-label',s.hp+' points de vie sur '+s.maxHp)
    lastLife=stamp
  }
  $('score').textContent=s.score+' pts'+(s.combo>1?'  ×'+s.combo:'')
  $('stats').textContent=pop+' organismes   /   '+s.divisions+' divisions'
  $('bar').style.width=s.count/s.goal*100+'%'
  $('target').textContent=s.count+' / '+s.goal
  $('pulse').style.setProperty('--fill',100*(1-s.delay/s.cooldown)+'%')
  $('pulseName').textContent=s.delay>0?s.delay.toFixed(1)+' s':'Onde'
  let tip=''
  if(!s.level){
    if(waiting) tip=movement+' Visez les dorées.'
    else if(s.count<2 && s.elapsed<6) tip='Absorbez les cellules dorées. Évitez les rouges.'
    else if(!s.delay && s.elapsed<14) tip=(touch?'Touchez Onde':'Appuyez sur Espace')+' pour attirer les dorées et repousser les rouges.'
  }else if(waiting || s.elapsed<4) tip=strata[s.level][2]
  if($('help').textContent!==tip) $('help').textContent=tip
  $('stats').hidden=!!tip
}

function show(kicker,title,content,actions=[],wide=false){
  resetInput()
  panel.classList.toggle('wide',wide)
  panel.innerHTML='<div class="eyebrow">'+kicker+'</div><h2 id="heading">'+title+'</h2>'+content
  if(actions.length){
    const row=document.createElement('div')
    row.className='buttons'
    for(const [caption,fn,style] of actions){
      const b=document.createElement('button')
      b.className=style||'primary'
      b.textContent=caption
      b.onclick=fn
      row.append(b)
    }
    panel.append(row)
  }
  if(!panel.open) panel.showModal()
  panel.querySelector('button')?.focus({preventScroll:true})
  panel.scrollTop=0
}
function close(){
  panel.close()
  paused=false
  sound.pauseAmbient(false)
  resetInput()
  document.activeElement?.blur()
}
function menu(){
  close()
  game=new Slide(lens.width,lens.height)
  waiting=false
  layout()
}
function start(){
  close()
  unlock()
  sound.play('water',.55)
  if(game.state!=='idle') game=new Slide(lens.width,lens.height)
  game.start()
  waiting=true
  layout()
}
function guide(){
  show('Protocole de survie','Comment jouer',
    '<p><strong>'+movement+'</strong> Maintenez et faites glisser pour guider votre cellule en continu.</p>'+
    '<p>Absorbez les <b class="gold">cellules dorées</b> pour remplir la jauge. Enchaînez les prises en moins de 2,3 secondes pour multiplier vos points.</p>'+
    '<p>Les <b class="red">prédateurs rouges</b> dévorent vos proies et vous coûtent une vie au contact. Déclenchez une <strong>onde</strong> avec le bouton ou la touche Espace pour les repousser et attirer les dorées.</p>'+
    '<p>À chaque strate, choisissez une mutation et récupérez une vie. Survivez aux six strates.</p>',
    paused?[['Retour',pauseMenu]]:[['Jouer',start],['Retour',close,'secondary']])
}
function pauseMenu(){
  if(game.state!=='play') return
  paused=true
  sound.pauseAmbient(true)
  const traits=Object.entries(game.traits).map(([k,n])=>genes[k][0]+(n>1?' ×2':'')).join(' · ')
  show('Strate '+fmt(game.level+1)+' / 06','Pause',
    '<p>'+game.cells.length+' cellules · '+game.divisions+' divisions · '+game.eaten+(game.eaten>1?' proies dévorées':' proie dévorée')+' par les prédateurs</p>'+
    (traits?'<p><strong>Mutations</strong><br>'+traits+'</p>':''),
    [['Reprendre',close],['Aide',guide,'secondary'],['Quitter la partie',menu,'text']])
}
function finish(){
  const s=game
  if(s.state==='choice'){
    show('Strate '+fmt(s.level+1)+' terminée   /   '+s.score+' pts','Choisissez une mutation',
      '<p>Prochaine strate <strong>· '+strata[s.level+1][0]+'</strong>. '+strata[s.level+1][2]+'</p><div class="choices"></div><p>Votre membrane récupère un point de vie.</p>',[],true)
    for(const key of s.options){
      const [name,desc]=genes[key]
      const b=document.createElement('button')
      b.innerHTML='<canvas width="320" height="240"></canvas><strong>'+name+(s.traits[key]?' II':'')+'</strong><span>'+desc+'</span>'
      preview(b.firstChild,key,s.traits)
      b.onclick=()=>{
        s.evolve(key)
        sound.play('mutation',.6)
        close()
        waiting=true
        layout()
      }
      panel.querySelector('.choices').append(b)
    }
    panel.querySelector('button').focus({preventScroll:true})
  }else{
    const victory=s.state==='won'
    const best=s.score>record
    record=Math.max(s.score,record)
    write('best',record)
    show('Strate '+fmt(s.level+1)+' / 06   ·   '+strata[s.level][0],victory?'Métamorphose':'Lyse cellulaire',
      (victory?'<canvas class="result" width="320" height="240"></canvas>':'')+'<p>'+(victory?'Votre lignée a traversé les six strates.':'Votre membrane a cédé. Une onde bien placée peut repousser plusieurs prédateurs à la fois.')+'</p>'+
      '<p><strong>'+s.score+' points</strong> · '+(best?'Nouveau record':'Record de '+record+' pts')+'</p>'+
      '<p>'+s.total+' cellules absorbées · '+s.divisions+' divisions observées</p>',
      [['Rejouer',start],['Accueil',menu,'secondary']])
    if(victory) preview(panel.querySelector('canvas'),null,s.traits)
  }
}
$('start').onclick=start
$('guide').onclick=guide
$('pause').onclick=pauseMenu
function pulse(){
  if(game.state!=='play'||paused) return
  waiting=false
  game.pulse()
}
$('pulse').onclick=pulse
panel.oncancel=e=>{
  e.preventDefault()
  if(game.state==='idle'||paused) close()
}

const controls=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','d','w','s','z','q'])
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey) return
  const key=e.key.length===1?e.key.toLowerCase():e.key
  if(panel.open){
    if(e.repeat && (key===' '||key==='Enter')) e.preventDefault()
    if(key==='p' && paused && !e.repeat) close()
    return
  }
  if(game.state!=='play') return
  if(key==='Escape'||key==='p'){
    e.preventDefault()
    if(!e.repeat) pauseMenu()
  } else if(key===' '){
    e.preventDefault()
    if(!e.repeat) pulse()
  }else if(controls.has(key)){
    e.preventDefault()
    keys.add(key)
    target=null
    waiting=false
  }
})
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key))
const scope=$('scope')
function aim(e){
  target={x:e.clientX/lens.zoom,y:(e.clientY-lens.margin)/lens.zoom}
  waiting=false
}
scope.onpointerdown=e=>{
  if(game.state!=='play'||!e.isPrimary || e.button!==0) return
  scope.setPointerCapture(e.pointerId)
  aim(e)
}
scope.onpointermove=e=>{
  if(scope.hasPointerCapture(e.pointerId) && game.state==='play') aim(e)
  else lens.aim=e.clientX/innerWidth-.5
}
scope.onpointercancel=resetInput
function leave(){
  resetInput()
  if(game.state==='play' && !paused) pauseMenu()
}
window.addEventListener('blur',leave)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){leave();sound.context?.suspend()}
  else {previous=0;sound.context?.resume()}
})
window.addEventListener('resize',()=>{
  lens.resize()
  game.resize(lens.width,lens.height)
  resetInput()
})

function tick(){
  const is=(...k)=>Number(k.some(v=>keys.has(v)))
  let x=is('ArrowRight','d')-is('ArrowLeft','a','q')
  let y=is('ArrowDown','s')-is('ArrowUp','w','z')
  if(target){
    x=(target.x-game.player.x)/40
    y=(target.y-game.player.y)/40
  }
  game.step(1/60,x,y)
  if(game.events.length){
    lens.effectsFor(game.events)
    for(const e of game.events){
      if(e.kind==='meal') chime(e.combo)
      if(e.kind==='hurt') sound.play('predation',.75)
      if(e.kind==='pulse') sound.play('ability',.6)
      if(e.kind==='growth') sound.play('upgrade',.8)
    }
    game.events=[]
  }
  if(game.state!=='play' && game.state!=='idle'){
    transition=matchMedia('(prefers-reduced-motion: reduce)').matches?.01:.68
    accumulator=1/60
    resetInput()
  }
}
function frame(now){
  const dt=previous?Math.min(.1,(now-previous)/1000):0
  previous=now
  if(transition>0){
    transition=Math.max(0,transition-dt)
    game.time+=dt
    if(!transition) finish()
  }else if(!panel.open && !waiting){
    accumulator+=dt
    while(accumulator>=1/60 && !panel.open){tick();accumulator-=1/60}
  }
  if(waiting && !panel.open) game.time+=dt
  if(!panel.open) lens.draw(game,dt,transition)
  if(now>=nextHud){updateHud();nextHud=now+75}
  requestAnimationFrame(frame)
}
layout()
requestAnimationFrame(frame)
