import {World,W,H,BAND,regions,abilities,eras,mutations,dist,diet,depth,tile,clamp,builder,expressed,paired,pairs,families,biomes,halfTide,tideAt} from './life.mjs'
import {Lens,portrait,layers,scales,reading,slides,scaleText} from './lens.mjs'
import {Soundscape} from './audio.mjs'

const $=id=>document.getElementById(id)
const scope=$('scope'),panel=$('panel'),lens=new Lens(scope),sound=new Soundscape()
const keys=new Set(), pointers=new Map()
const fmt=n=>String(n).padStart(2,'0')
const clock=t=>fmt(Math.floor(t/60))+'′ '+fmt(Math.floor(t%60))+'″'
const storage='strates.genese.2'
const roman=['I','II','III','IV','V','VI','VII']
const icons={
  observe:'M1 12Q12 -4 23 12Q12 28 1 12ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  light:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V5M12 19V23M1 12H5M19 12H23M4 4L7 7M17 17L20 20M4 20L7 17M17 7L20 4',
  heat:'M11 2C14 9 2 10 5 18Q12 28 19 18Q23 11 15 7L14 12Q10 10 11 2ZM11 21Q8 18 13 14Q16 20 13 21',
  seed:'M10 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M22 10a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  phyto:'M3 21Q13 17 12 6Q23 6 22 2Q14 1 12 6M10 15Q3 16 2 8Q9 6 10 15M13 18Q17 12 22 15Q19 22 13 18',
  mutate:'M5 2C5 12 19 12 19 22M19 2C19 12 5 12 5 22M6 4H18M8 8H16M8 16H16M6 20H18',
  rift:'M2 4H10L7 11L13 13L7 21H2M22 4H16L12 9L18 11L13 21H22',
  gravity:'M12 12Q16 10 15 14Q13 19 8 15Q2 8 11 5Q21 3 21 13Q21 23 9 22M3 8L2 3L7 4',
  fusion:'M16 12A7 7 0 1 1 2 12A7 7 0 1 1 16 12M22 12A7 7 0 1 1 8 12A7 7 0 1 1 22 12',
  time:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 5V12L17 15',
  purge:'M12 2V7M12 17V22M2 12H7M17 12H22M5 5L19 19M19 5L5 19M18 12A6 6 0 1 1 6 12A6 6 0 1 1 18 12'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="'+icons[k]+'"/></svg>'
const toolInfo=k=>abilities.find(a=>a[0]===k)
let world=null,playing=false,paused=false,speed=1,selected=0,first=0
let target=null,aim=null,tool='observe',broken=false
let previous=0,accumulator=0,nextHud=0,noticeUntil=0,lastSave=0,lastEra=-1,bookPage=0
let pinning=false
let tip='',tipUntil=0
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
  pointers.clear()
  target=aim=null
}
function tell(text,seconds=3.4){
  $('notice').textContent=text
  $('notice').hidden=false
  noticeUntil=performance.now()+seconds*1000
}
function save(){
  if(!world || broken || !playing) return
  try{
    localStorage.setItem(storage,world.save())
    lastSave=performance.now()
  }catch{
    lastSave=performance.now()
    tell('Sauvegarde indisponible. Gardez cette fenêtre ouverte.',6)
  }
}
function home(){
  if(playing) save()
  close()
  playing=false
  document.body.className=''
  $('mast').hidden=$('home').hidden=false
  $('hud').hidden=true
  $('launch').textContent=world?'Continuer':'Créer un monde'
  $('pop').textContent=world?.cells.length??2178
  $('record').hidden=!world
  $('record').textContent=world?'Ère '+roman[Math.min(world.era,6)]+' · '+clock(world.time):''
  sound.pauseAmbient(true)
}
function start(fresh=false){
  if(broken && !fresh){
    show('Sauvegarde illisible','Monde inaccessible',
      '<p>La sauvegarde n’a pas pu être ouverte. Créer un nouveau monde remplacera ces données.</p>',
      [['Annuler',close],['Remplacer',()=>start(true),'secondary']])
    return
  }
  unlock()
  close()
  if(!world || fresh){
    broken=false
    world=new World()
    lens.reset()
    setLayer('normal')
    world.tracked=-1
  }
  playing=true
  tray(false)
  paused=false;speed=1
  accumulator=0;lastEra=-1;tipUntil=0
  $('mast').hidden=$('home').hidden=true
  $('hud').hidden=false
  document.body.className='playing'
  $('notice').hidden=true
  sound.pauseAmbient(false)
  choose('observe')
  if(world.host) lens.go(world.host.x,world.host.y,1.66)
  refresh()
  save()
}
function close(){
  panel.close()
  document.activeElement?.blur()
  resetInput()
  sound.pauseAmbient(!playing || paused)
}
function button(label,fn,style='secondary'){
  const b=document.createElement('button')
  b.type='button'
  b.className=style
  b.textContent=label
  b.onclick=fn
  return b
}
function show(kicker,title,content,actions=[],wide=false){
  resetInput()
  sound.pauseAmbient(true)
  panel.classList.toggle('wide',wide)
  panel.innerHTML='<div class="eyebrow">'+kicker+'</div><h2 id="heading">'+title+'</h2>'+content
  const row=document.createElement('div')
  row.className='buttons'
  for(const [caption,fn,style] of actions) row.append(button(caption,fn,style||'primary'))
  panel.append(row)
  if(!panel.open) panel.showModal()
  panel.scrollTop=0
}
function guide(){
  show('Guide du microscope','Une goutte de vie',
    '<p><strong>Allumez une source.</strong> Choisissez Lumière puis touchez un groupe de cellules. La nourriture afflue, des cellules se divisent. Chaque découverte ouvre de nouvelles possibilités. Touchez la consigne pour être guidé.</p>'+
    '<p><strong>Explorez.</strong> Glissez pour voyager. Pincez ou utilisez la molette pour grossir. Le nom de la strate ouvre la coupe entière. Les filtres révèlent les échanges invisibles.</p>'+
    '<p><strong>Colonisez.</strong> Semez du phyto, éclairez les tapis et ouvrez une fracture pour disperser les spores. Touchez de nouveau le passage avec Fracture pour le sceller.</p>'+
    '<p><strong>Calques.</strong> L ouvre le sélecteur. Les touches 1 à 9 changent de vue. Comparez deux mesures, puis fixez une sonde sur le terrain pour suivre leurs valeurs.</p>'+
    '<p><strong>Incarnez.</strong> Avec Observer, touchez un individu puis Incarner. Nagez par glissement, clic, flèches ou ZQSD. Absorbez les grains dorés. Les épineux rouges chassent les petites cellules. Espace lance une onde qui attire les grains et repousse les chasseurs.</p>'+
    '<p><strong>Transmettez.</strong> Nourrissez votre hôte pour le diviser. Votre descendance reste dans le monde, même quand vous le quittez. Le carnet permet de retrouver une lignée.</p>'+
    '<p>P suspend le temps. Échap ferme un outil ou quitte le corps. Le monde est sauvegardé sur cet appareil. Il se fige quand l’onglet est masqué.</p>',
    playing?[['Retour au monde',close]]:[['Jouer',()=>start()],['Retour',close,'secondary']])
}
function options(){
  show('Monde '+world.seed.toString(16).toUpperCase(),'Le laboratoire',
    '<p>'+world.cells.length+' organismes · '+world.divisions+' divisions · '+world.crossings+' migrations</p>'+
    '<p>La sauvegarde est automatique. Le temps s’arrête quand vous quittez le monde.</p>',
    [['Reprendre',close],['Guide',guide,'secondary'],
     [sound.settings.muted?'Activer le son':'Couper le son',()=>{$('sound').click();options()},'secondary'],
     ...(document.fullscreenEnabled?[[document.fullscreenElement?'Quitter le plein écran':'Plein écran',()=>{close();$('fullscreen').click()},'secondary']]:[]),
     ['Accueil',home,'secondary'],['Nouveau monde',()=>show('Réinitialisation','Changer de monde ?',
       '<p>Cette action remplace le monde actuel et son carnet sur cet appareil.</p>',
       [['Annuler',options],['Remplacer le monde',()=>start(true),'secondary']]),'text']])
}

function deselect(){
  selected=0
  lens.follow=0
  $('inspector').hidden=true
}
function choose(k){
  if(world.host) return
  const [id,label,desc,need]=toolInfo(k)
  if(world.era<need){
    tell(label+' se débloque après « '+eras[need-1][0]+' ».')
    return
  }
  deselect()
  tool=id
  pinning=false
  tray(false)
  first=0
  aim=null
  document.body.classList.toggle('aiming',tool!=='observe')
  for(const el of $('powers').children){
    el.classList.toggle('on',el.dataset.id===tool)
    el.setAttribute('aria-pressed',el.dataset.id===tool)
  }
  if(k==='rift'){
    const seam=clamp(Math.round(lens.ty/BAND),1,5)
    lens.go(lens.tx,seam*BAND,1.08)
  }
  tip=desc
  tipUntil=performance.now()+(k==='observe'?0:5500)
}
function focus(c,z=Math.max(1.7,lens.tz)){
  if(!c) return
  close()
  choose('observe')
  selected=c.id
  world.tracked=c.line
  lens.follow=c.id
  lens.go(c.x,c.y,z)
  inspect(c)
}
function inspect(c){
  if(world.host) return
  selected=c.id
  world.tracked=c.line
  const l=world.lines[c.line]
  const el=$('inspector')
  const inherited=mutations.filter((m,k)=>expressed(l,k)).map(m=>m[0])
  const active=pairs.filter((m,k)=>paired(l,k)).map(v=>v.split(' · ')[0])
  el.hidden=false
  el.innerHTML='<button class="dismiss" aria-label="Fermer">×</button><small class="mono">N° '+c.id+' · '+diet(c)+'</small>'+
    '<canvas width="300" height="200"></canvas><h3>'+l.name+'</h3><span class="live" id="data"></span>'+
    (inherited.length?'<div class="organs">'+inherited.join(' · ')+(active.length?'<strong>'+active.join(' + ')+'</strong>':'')+'</div>':'')+
    '<div class="genome">'+c.genes.map((v,i)=>'<span title="'+mutations[i][0]+' '+Math.round(v*100)+' %"><i style="height:'+v*100+'%;background:'+mutations[i][3]+'"></i></span>').join('')+'</div>'+
    '<div class="buttons" id="acts"></div><div class="buttons" id="more"></div>'
  el.querySelector('.dismiss').onclick=deselect
  portrait(el.querySelector('canvas'),c,l,world.time)
  $('acts').append(button('Incarner',()=>inhabit(c),'primary'),button(lens.tz>3?'Reculer':'Grossir',()=>{setLayer('normal');focus(c,lens.tz>3?1.8:3.74)}))
  $('more').append(button(lens.follow?'Détacher':'Suivre',()=>{
    lens.follow=lens.follow?0:c.id
    inspect(c)
  }),button('Muter',()=>mutation(c)))
  updateData(c)
}
function updateData(c){
  const i=tile(c.x,c.y),l=world.lines[c.line]
  $('data').innerHTML='Génération '+c.generation+' · effectif '+l.count+'<br>Énergie '+Math.min(100,Math.round(c.energy/1.27*100))+' % · '+Math.floor(c.age)+' s<br>'+world.temp[i].toFixed(1)+' °C · O₂ '+Math.round(world.air[i]*100)+' %'
}
function mutation(c,page=0){
  if(world.era<1){tell('Éclairez une colonie pour débloquer Mutation.');return}
  const l=world.lines[c.line]
  show(families[l.form][0]+' · Spécimen n° '+c.id,'Réécrire la lignée',
    '<div class="tabs"></div><p>Chaque organe se transmet. Combinez deux caractères complémentaires pour activer leur effet commun.</p><div class="choices"></div>',
    [['Annuler',close,'secondary']],true)
  for(const [j,label] of ['Anatomie','Adaptations'].entries()){
    panel.querySelector('.tabs').append(button(label,()=>mutation(c,j),page===j?'on':''))
  }
  for(let i=page*6;i<page*6+6;i++){
    const [label,text,,color]=mutations[i],other=(i+6)%12
    const has=expressed(l,i),ready=expressed(l,other)
    const b=button('',()=>{
      world.mutate(c,i)
      setLayer('normal')
      focus(c,2.52)
      tell(paired(world.lines[c.line],i)?pairs[i%6]:label+' · caractère transmis aux descendants.')
    },'')
    b.disabled=has
    b.classList.toggle('ready',ready && !has)
    b.innerHTML='<canvas width="260" height="176"></canvas><strong>'+label+(has?' ✓':'')+'</strong><span>'+text+'</span>'+
      '<small>'+(ready?(has?'Active':'Disponible'):'Avec '+mutations[other][0])+' · '+pairs[i%6]+'</small>'
    const genes=c.genes.slice()
    if(i<6) genes[i]=1
    portrait(b.firstChild,{...c,genes},{...l,color,mods:l.mods|1<<i})
    panel.querySelector('.choices').append(b)
  }
}
function inhabit(c){
  if(!world.index.has(c.id)) return
  deselect()
  world.inhabit(c)
  resetInput()
  speed=1;paused=false
  setLayer('normal')
  lens.go(c.x,c.y,1.72)
  sound.play('water',.7)
  tell(world.era===6?'Lancez une onde près d’un récif et de quatre voisins.':'Nagez vers les grains dorés. Lancez une onde pour les attirer.',5)
  refresh()
}
function release(){
  world.leave()
  resetInput()
  lens.go(lens.x,lens.y,1.16)
  choose('observe')
  refresh()
}
function viewRegion(n){
  if(world.host) return
  deselect()
  lens.probe=null
  updateLayers()
  lens.go(W/2,BAND*(n+.5),1.01)
}
function tray(open){
  $('tray').hidden=!open
  $('layer').setAttribute('aria-expanded',open)
  if(open){
    if(!world.host && tool!=='fusion') deselect()
    updateLayers()
  }
}
function setLayer(k){
  if(!layers[k])return
  lens.layer=k
  if(k===lens.compare || !scales[k]) lens.compare=null
  if(!scales[k]){lens.probe=null;pinning=false}
  updateLayers()
}
function updateLayers(){
  const k=lens.layer
  $('layer').classList.toggle('activeLayer',k!=='normal')
  $('settings').hidden=!scales[k]
  $('chem').hidden=k==='normal'
  $('curtain').hidden=!lens.compare
  $('pin').textContent=lens.probe?'Libérer la sonde':'Fixer une sonde'
  $('pin').setAttribute('aria-pressed',!!lens.probe)
  for(const b of $('filters').children) b.setAttribute('aria-pressed',b.dataset.k===k)
  if(!scales[k]){
    $('legend').textContent='Lignées · choisir une cellule'
    return
  }
  $('advice').textContent=scales[k][6]
  $('compare').replaceChildren(new Option('Aucun',''))
  for(const id of Object.keys(scales)) if(id!==k) $('compare').add(new Option(layers[id],id))
  $('compare').value=lens.compare||''
  $('legend').innerHTML=[k,lens.compare].filter(Boolean).map(id=>{
    const [a,b,x,y,z]=scales[id]
    return '<span><b>'+layers[id]+'</b>'+reading(id,a)+'<i style="background:linear-gradient(to right,'+x+','+y+','+z+')"></i>'+reading(id,b)+'</span>'
  }).join('')+(lens.probe?'<small>Sonde fixe</small>':'')
}
Object.keys(layers).forEach((k,i)=>{
  const b=button('',()=>setLayer(k),'')
  b.dataset.k=k
  b.innerHTML='<i style="color:'+(scales[k]?.[4]||'#fff')+'">'+(i+1)+'</i>'+layers[k]
  $('filters').append(b)
})
$('hideTray').onclick=()=>tray(false)
$('clearLayer').onclick=()=>setLayer('normal')
$('legend').onclick=()=>tray(true)
$('compare').onchange=e=>{lens.compare=e.target.value||null;updateLayers()}
$('opacity').oninput=e=>{lens.opacity=Number(e.target.value)/100}
$('divider').oninput=e=>{lens.split=Number(e.target.value)/100}
$('pin').onclick=()=>{
  if(lens.probe){lens.probe=null;updateLayers();return}
  pinning=true
  tray(false)
  tell('Touchez le milieu pour y ancrer la sonde. Échap pour annuler.')
}
function togglePause(){
  paused=!paused
  sound.pauseAmbient(paused)
  resetInput()
  refresh()
}
function jumpTo(p){
  close()
  choose('observe')
  lens.go(p.x,p.y,1.3)
}
function journal(page=bookPage){
  tray(false)
  bookPage=page
  const titles=['Découvertes','Lignées','Chronique','Biotopes']
  show('Carnet du vivant · '+clock(world.time),titles[page],
    '<div class="tabs"></div><div id="entries"></div>',[['Retour au monde',close]],true)
  titles.forEach((v,i)=>panel.querySelector('.tabs').append(button(v,()=>journal(i),i===page?'on':'')))
  const box=$('entries')
  if(page===0){
    eras.forEach(([name,task,,reward],i)=>{
      const b=button('',()=>{close();hint()},'entry'+(i===world.era?' on':''))
      b.disabled=i!==world.era || !!world.host
      b.innerHTML='<span class="mono">'+roman[i]+'</span><span><b>'+name+'</b><small>'+task+'</small></span><small>'+ (world.flags[i]?'✓ ':'' )+reward+'</small>'
      box.append(b)
    })
    if(world.era===eras.length) box.insertAdjacentHTML('beforeend','<p>Toutes les découvertes sont consignées. La vie poursuit son évolution.</p>')
  }else if(page===1){
    const alive=world.lines.filter(l=>l.count)
    box.innerHTML='<p>'+alive.length+' lignées vivantes · '+(world.lines.length-alive.length)+' éteintes. Choisissez une branche pour suivre un descendant.</p><div class="tree"></div>'
    function drawLine(l,indent){
      const c=world.cells.find(c=>c.line===l.id)
      const row=button('',()=>{setLayer('genes');focus(c,1.86)},'entry')
      row.disabled=!c||!!world.host
      row.style.paddingLeft=Math.min(5,indent)*12+'px'
      const names=l.parents.map(id=>world.lines[id].name).join(' + ')
      row.innerHTML='<canvas width="144" height="120"></canvas><i style="background:'+l.color+'"></i>'+
        '<span class="'+(c?'':'extinct')+'">'+(indent?'↳ ':'')+l.name+
        '<small>'+(names?'Issue de '+names+' · ':'')+'Gén. '+l.maxGen+' · pic de '+l.peak+'</small></span>'+
        '<span class="mono">'+(c?l.count:'† '+clock(l.extinct))+'</span>'
      portrait(row.firstChild,c||{genes:l.genes,line:l.id,phase:0},l)
      box.lastChild.append(row)
      for(const child of world.lines) if(child.parents[0]===l.id) drawLine(child,indent+1)
    }
    for(const l of world.lines) if(!l.parents.length) drawLine(l,0)
  }else if(page===3){
    box.innerHTML='<p>Chaque marée dure 36 s. Le flux descendant entraîne les spores. Le reflux fait remonter les nutriments. Utilisez Fracture pour ouvrir ou refermer un passage.</p>'
    regions.forEach(([name,temp,,color],i)=>{
      const row=button('',()=>{close();viewRegion(i)},'entry habitat')
      row.disabled=!!world.host
      const gates=(world.gates[i]?.length||0)+(world.gates[i-1]?.length||0)
      row.innerHTML='<img alt=""><span><b style="color:'+color+'">'+name+'</b> · '+temp+' °C<small>'+biomes[i]+'</small></span><span class="meter">Phyto '+world.cover[i]+' %<small>'+gates+' passage'+(gates>1?'s':'')+'</small></span>'
      row.firstChild.src=slides[i].src
      box.append(row)
    })
  }else{
    box.innerHTML='<p>'+world.cells.length+' organismes · '+world.divisions+' divisions · '+world.deaths+' morts · '+world.kills+' prédations · '+world.crossings+' migrations · '+world.reefs.length+' récifs</p>'+
      '<canvas aria-label="Évolution de la population" class="chart" width="700" height="88"></canvas><div class="tree"></div>'
    const g=box.querySelector('canvas').getContext('2d')
    const h=world.history
    const peak=Math.max(1,...h.map(e=>e.pop))
    g.strokeStyle='#94f9db';g.fillStyle='#ceeae2';g.font='12px Plex'
    g.fillText('Population · '+clock(h[0].time)+' – '+clock(h.at(-1).time)+' · maximum '+peak,0,13)
    g.lineWidth=2
    g.beginPath()
    h.forEach((v,i)=>g.lineTo(1+697*i/Math.max(1,h.length-1),86-60*v.pop/peak))
    g.stroke()
    for(const e of world.log){
      const b=button('',()=>jumpTo(e),'entry')
      b.disabled=e.x===undefined||!!world.host
      b.innerHTML='<span class="mono">'+clock(e.time)+'</span><span></span>'+(!b.disabled?'↗':'')
      b.children[1].textContent=e.text
      box.lastChild.append(b)
    }
  }
}

function hint(){
  const n=world.era
  if(n===7){journal(0);return}
  if(!world.cells.length){choose('seed');tell('Semez des cellules pour relancer la vie.');return}
  choose(eras[n][2])
  tipUntil=0
  if(n===0){
    const c=world.cells.find(c=>c.energy>.85 && c.genes[2]>.5 && depth(c.y)===depth(lens.y))||world.cells[0]
    lens.go(c.x,c.y,1.35)
    tell('Touchez le centre de la vue pour placer une source de lumière.')
  }else if(n===1 || n===4){
    const c=world.cells.reduce((a,b)=>dist(a,lens)<dist(b,lens)?a:b)
    lens.go(c.x,c.y,1.48)
    tell(toolInfo(tool)[2])
  }else if(n===2){
    const c=world.cells.find(c=>c.line===world.tracked)||world.cells[0]
    focus(c)
    tell('Choisissez Incarner puis rejoignez les grains dorés.')
  }else if(n===3){
    const seam=clamp(Math.round(lens.y/BAND),1,5)
    lens.go(W/2,seam*BAND,1.15)
    tell('Touchez la paroi entre les deux milieux.')
  }else if(n===5){
    const c=world.cells.find(c=>builder(c)&&c.line===world.tracked)||world.cells.find(builder)
    if(c){
      lens.go(c.x,c.y,1.44)
      tell('Éclairez les bâtisseurs. Les restes minéraux les aident à bâtir.')
    }else{choose('seed');tell('Semez une nouvelle population de bâtisseurs.')}
  }else{
    const c=world.cells.find(a=>builder(a)&&world.reefs.some(f=>dist(a,f)<155&&world.connected(a,f)))
    if(c){
      focus(c,1.66)
      tell('Incarnez ce bâtisseur et lancez une onde près de quatre voisins.')
    }else if(world.reefs.length){
      const f=world.reefs.at(-1)
      lens.go(f.x,f.y,1.64)
      choose('seed')
      tell('Semez des cellules au centre de la vue, près du récif.')
    }
  }
}
function refresh(){
  if(!playing) return
  const n=depth(lens.y), z=world.era,host=world.host
  if(lastEra!==z){
    lastEra=z
    let visiblePowers=0
    for(const b of $('powers').children){
      const need=toolInfo(b.dataset.id)[3]
      b.hidden=need>z+1
      if(!b.hidden)visiblePowers++
      b.classList.toggle('locked',need>z)
      b.title=need>z?'Après « '+eras[need-1][0]+' »':toolInfo(b.dataset.id)[2]
    }
    $('powers').style.setProperty('--cols',Math.ceil(visiblePowers/2))
    tipUntil=0
  }
  document.body.classList.toggle('overview',lens.z<.68&&!host)
  document.body.classList.toggle('cellular',lens.tz>3 && !!selected && !host)
  const i=tile(lens.x,lens.y)
  $('hud').style.setProperty('--water',regions[n][3])
  $('tide').textContent=(tideAt(world.time)>=0?'↓ Flux':'↑ Reflux')+' · '+Math.ceil(halfTide-world.time%halfTide)+' s'
  $('weather').textContent=Math.round(world.temp[i])+'° · O₂ '+Math.round(world.air[i]*100)+' % · Phyto '+world.cover[n]+' %'
  $('region').textContent=lens.z<.68?'Coupe totale':'Strate '+fmt(n+1)+' · '+world.counts[n]+' org.'
  $('regionTitle').textContent=lens.z<.68?'Les six milieux':regions[n][0]
  $('where').title='Vue d’ensemble · '+world.cells.length+' organismes'
  $('date').textContent=clock(world.time)+'  /  '+world.cells.length+' org.'
  $('magnify').textContent=scaleText(lens.z)
  $('pause').textContent=paused?'▶':'Ⅱ'
  $('pause').setAttribute('aria-label',paused?'Reprendre':'Pause')
  $('speed').textContent='×'+speed
  $('speed').disabled=!!host
  $('depth').hidden=$('dock').hidden=!!host
  $('pilot').hidden=!host
  if(lens.z<.68 && !$('tray').hidden) tray(false)
  Array.from($('depth').children).forEach((b,i)=>b.classList.toggle('active',n===i))
  if(performance.now()>noticeUntil) $('notice').hidden=true
  if(host){
    $('hearts').textContent='●'.repeat(host.hp)+'○'.repeat(3-host.hp)
    $('vigor').textContent='Énergie '+Math.min(100,Math.round(host.energy*100/1.27))+' % · '+host.meal+(host.meal===1?' prise':' prises')
    $('cooldown').textContent=host.cool>0?host.cool.toFixed(1)+' s':'Onde'
    $('pulse').style.setProperty('--fill',100*(1-host.cool/(paired(world.lines[host.line],5)?1.4:2.8))+'%')
  }else{
    let label=z<7?'Ère '+roman[z]:'Genèse',task=eras[z]?.[1]||'Les sept découvertes sont réunies. Ouvrir le carnet.'
    if(z===2) task+=' ('+world.meals+'/3)'
    if(z===6) task='Incarnez un bâtisseur près d’un récif. Lancez une onde près de 4 voisins.'
    if(tipUntil>performance.now()){label=toolInfo(tool)[1];task=tip}
    if(first){label='Fusion';task='Sélectionnez le deuxième organisme.'}
    if(!world.cells.length){label='Extinction';task='Semez une nouvelle population.'}
    if(paused){label='Pause';task='Temps suspendu. Touchez ici pour reprendre.'}
    const html='<b>'+label+'</b><span>'+task+'</span>'
    if($('quest').innerHTML!==html) $('quest').innerHTML=html
    if(selected && !world.index.has(selected)){
      const line=world.lines[world.tracked]
      const child=world.cells.find(c=>c.line===world.tracked)
      if(child && lens.follow){focus(child);tell('L’hôte est mort. Suivi d’un apparenté.')}
      else {deselect();tell('Mort du spécimen · '+line.name)}
    }
    if(selected && world.index.has(selected) && !$('inspector').hidden) updateData(world.index.get(selected))
    if(first && !world.index.has(first)){first=0;selected=0;tell('Le premier organisme est mort. Recommencez.')}
  }
}


function activate(x,y){
  const p=lens.world(x,y)
  tray(false)
  if(pinning){
    if(p.x<0||p.x>W||p.y<0||p.y>H){tell('Placez la sonde dans la coupe.');return}
    pinning=false
    lens.probe=p
    $('notice').hidden=true
    updateLayers()
    return
  }
  if(world.host){target=p;return}
  if(lens.z<.68){viewRegion(depth(p.y));return}
  if(p.x<0||p.x>W||p.y<0||p.y>H){tell('Visez l’intérieur de la coupe.');return}
  if(['observe','mutate','fusion'].includes(tool)){
    let closest=Infinity,c=null
    for(const cell of world.cells){
      const d=dist(cell,p)
      if(d<closest){closest=d;c=cell}
    }
    if(!c || closest>Math.max(24,36/lens.s)){
      if(tool==='observe') deselect()
      else tell('Visez une cellule. Zoomez pour être plus précis.')
      return
    }
    if(tool==='mutate'){mutation(c);return}
    if(tool==='fusion'){
      if(!first){first=selected=c.id;return}
      if(first===c.id){tell('Choisissez un organisme différent.');return}
      const hybrid=world.fuse(world.index.get(first),c)
      if(hybrid) focus(hybrid,1.86)
      return
    }
    lens.follow=innerWidth<=780?c.id:0
    inspect(c)
    return
  }
  const action=()=>{
    const result=world.cast(tool,p)
    if(result){
      if(tool==='rift') lens.go(result.x,result.y,1.18)
      sound.play(tool==='heat'?'gas':'impulse',.48)
      tipUntil=0
      choose('observe')
    }else tell('Ce milieu est saturé.')
  }
  if(tool==='purge'){
    show('Événement irréversible','Extinction locale',
      '<p>La population de cette zone disparaîtra. Ses restes alimenteront le milieu.</p>',
      [['Annuler',close],['Provoquer l’extinction',()=>{close();action()},'secondary']])
  }else action()
}
for(const [id,title,desc] of abilities){
  const b=button('',()=>choose(id),'')
  b.dataset.id=id;b.title=desc
  b.innerHTML=icon(id)+'<span>'+title+'</span>'
  $('powers').append(b)
}
regions.forEach(([name],i)=>{
  const b=button(fmt(i+1),()=>viewRegion(i),'')
  b.title=name+' · '+biomes[i]
  b.style.setProperty('--tone',regions[i][3])
  b.style.setProperty('--plate','url("'+slides[i].src+'")')
  b.setAttribute('aria-label',name)
  $('depth').append(b)
})
$('start').onclick=()=>start()
$('guide').onclick=guide
$('options').onclick=options
$('journal').onclick=()=>journal()
$('quest').onclick=()=>paused?togglePause():hint()
$('pause').onclick=togglePause
$('speed').onclick=()=>{speed=speed===1?3:speed===3?6:1;paused=false;sound.pauseAmbient(false);refresh()}
$('where').onclick=()=>{
  if(world.host) return
  deselect()
  if(lens.tz<.7) viewRegion(0)
  else {choose('observe');lens.go(W/2,H/2,0)}
}
$('plus').onclick=()=>lens.zoom(.45)
$('minus').onclick=()=>lens.zoom(-.45)
$('magnify').onclick=()=>{
  if(world.host) lens.tz=1.72
  else{
    const z=lens.tz>=3.9?0:Math.floor(lens.tz+.1)+1
    if(!z) deselect()
    lens.go(lens.tx,lens.ty,z)
  }
}
$('habitat').onclick=()=>journal(3)
$('layer').onclick=()=>tray($('tray').hidden)
$('release').onclick=release
$('pulse').onclick=()=>{if(!paused)world.pulse()}
panel.oncancel=e=>{e.preventDefault();close()}

function detach(){
  lens.follow=0
  lens.tx=lens.x
  lens.ty=lens.y
}
scope.onwheel=e=>{
  if(!playing) return
  e.preventDefault()
  lens.zoom(clamp(-e.deltaY*.002,-.38,.38),e.clientX,e.clientY)
  aim=null
}
scope.onpointerdown=e=>{
  if(!playing || e.button!==0) return
  scope.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0})
  if(world.host && !pinning && pointers.size===1) target=lens.world(e.clientX,e.clientY)
}
scope.onpointermove=e=>{
  lens.aim=e.clientX/innerWidth-.5
  if(!playing)return
  const p=pointers.get(e.pointerId),x=e.clientX,y=e.clientY
  const r={phyto:152,light:205,time:205,gravity:257,seed:118,heat:205,purge:178}[tool]
  aim={...lens.world(x,y),r,type:tool}
  if(!p) return
  const dx=x-p.x,dy=y-p.y
  p.travel+=Math.hypot(dx,dy)
  if(pointers.size===2){
    const q=[...pointers.values()].find(a=>a!==p)
    const v=Math.hypot(x-q.x,y-q.y)/Math.max(1,dist(p,q))
    lens.zoom(.79*Math.log(Math.max(.1,v)),(x+q.x)/2,(y+q.y)/2)
    q.travel=p.travel=99
    target=null
  }else if(world.host && !pinning) target=lens.world(x,y)
  else if(p.travel>6){
    if(lens.follow) detach()
    lens.go(lens.tx-dx/lens.s,lens.ty-dy/lens.s)
    aim=null
  }
  p.x=x;p.y=y
}
scope.onpointerup=e=>{
  const p=pointers.get(e.pointerId)
  pointers.delete(e.pointerId)
  if(p && p.travel<7) activate(e.clientX,e.clientY)
  aim=null
}
scope.onpointerleave=()=>{aim=null}
scope.onpointercancel=resetInput
scope.oncontextmenu=e=>{e.preventDefault();if(playing) choose('observe')}
window.addEventListener('keydown',e=>{
  if(!playing||panel.open||e.altKey||e.ctrlKey||e.metaKey) return
  const k=e.key.toLowerCase()
  if(e.target.matches('input,select') && k!=='escape' && !$('tray').hidden) return
  if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','z','q'].includes(k)){
    e.preventDefault();keys.add(k);target=null
    if(lens.follow) detach()
    return
  }
  if(e.repeat) return
  if(k==='escape'){
    if(!$('tray').hidden) tray(false)
    else if(pinning){pinning=false;$('notice').hidden=true}
    else if(world.host) release()
    else if(selected || tool!=='observe') choose('observe')
    else options()
  }else if(k==='p') togglePause()
  else if(k===' ' && world.host){e.preventDefault();if(!paused) world.pulse()}
  else if(k==='+'||k==='=') lens.zoom(.4)
  else if(k==='-') lens.zoom(-.4)
  else if(k==='c') journal()
  else if(k==='l') tray($('tray').hidden)
  else if(/^Digit[1-9]$/.test(e.code)) setLayer(Object.keys(layers)[Number(e.code[5])-1])
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('resize',()=>{lens.resize();resetInput()})
window.addEventListener('blur',resetInput)
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){save();resetInput();sound.context?.suspend()}
  else {previous=0;sound.context?.resume()}
})
function drive(){
  const pressed=(...names)=>Number(names.some(k=>keys.has(k)))
  const p=world.host
  if(p&&target)return {x:(target.x-p.x)/25,y:(target.y-p.y)/25}
  return {x:pressed('arrowright','d')-pressed('arrowleft','a','q'),
    y:pressed('arrowdown','s')-pressed('arrowup','w','z')}
}
function processEvents(){
  for(const e of world.events){
    if(e.type==='message'){tell(e.text);sound.play('upgrade',.5);continue}
    if(e.type==='release'){release();continue}
    if(e.type==='meal') chime(Math.min(5,1+world.meals%5))
    if(e.type==='pulse')sound.play('ability',.65)
    if(e.type==='mutate')sound.play('mutation',.6)
    if(e.type==='hurt')sound.play('predation',.42)
    if(e.type==='division' && e.marked && performance.now()>noticeUntil) tell('Division réussie. Votre descendant nage librement.')
    if(e.type==='chorus') sound.play('division',.8)
    if(lens.effects.length<130) lens.effects.push({...e,age:0})
  }
  world.events=[]
}
function frame(now){
  if(previous && now-previous<((!playing || paused)?30:15)){requestAnimationFrame(frame);return}
  const dt=previous?Math.min(.125,(now-previous)/1000):0
  previous=now
  if(!panel.open&&!document.hidden){
    if(!playing) lens.title(now/1000)
    else{
      if(!world.host && keys.size){
        const {x,y}=drive()
        lens.go(lens.tx+dt*x*530/lens.s,lens.ty+dt*y*530/lens.s)
      }
      if(!paused){
        accumulator+=dt*speed
        while(accumulator>=.1){
          world.step(drive())
          accumulator-=.1
        }
      }
      processEvents()
      lens.draw(world,dt,accumulator*10,selected,aim)
      if(now>=nextHud){refresh();nextHud=now+120}
      if(now-lastSave>20000)save()
    }
  }
  requestAnimationFrame(frame)
}
try{
  const raw=localStorage.getItem(storage)
  if(raw) world=World.load(raw)
}catch{broken=true}
home()
requestAnimationFrame(frame)
