// Distances are fictional slide units. The same geometry drives swimming,
// diffusion, cross-stratum encounters, targeting and rendering.
export const W=1440, BAND=840, H=BAND*6, D=40, NX=W/D, NY=H/D, N=NX*NY
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
export const depth=y=>clamp(Math.floor(y/BAND),0,5)
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const tile=(x,y)=>clamp(Math.floor(x/D),0,NX-1)+NX*clamp(Math.floor(y/D),0,NY-1)
export const regions=[
  ['Le berceau',21,.8,'#62f1d5'],['Les jardins inversés',17,.58,'#b3ee71'],
  ['La faille bleue',11,.26,'#64b7fa'],['La mémoire des sols',25,.15,'#edc586'],
  ['Les cathédrales',19,.09,'#dfb4ff'],['Le cœur du monde',32,.04,'#ff8366']
]
export const biomes=[
  'La lumière de surface fluctue. Les algues fixent les nutriments et oxygènent l’eau.',
  'Les filaments suspendus retiennent les spores. Les tapis poussent plus vite.',
  'Les courants latéraux dispersent les graines et les nageurs.',
  'Les dépôts organiques se décomposent et libèrent des nutriments.',
  'Les récifs diffractent la lumière. Cultivez des jardins autour de leurs pointes.',
  'Les évents chauds enrichissent le fond. Les tissus thermophiles y gagnent de l’énergie.'
]
export const families=[
  // name, colour, mobility, size, photosynthesis, predation, adhesion, sensing
  ['Vitreola', '#abfff6',.72,.66,.29,.12,.17,.72],
  ['Solaire', '#ffcf51',.28,.33,.98,.01,.42,.18],
  ['Cératide', '#ff5146',.84,.93,.01,.97,.11,.73],
  ['Tisseuse', '#ce9ffa',.38,.54,.32,.03,.87,.61],
  ['Nacrée', '#80c6ff',.61,.39,.45,.16,.41,.83],
  ['Mousse', '#85e395',.19,.24,.68,.01,.58,.21]
]
export const mutations=[
  ['Flagelles','Nage rapide, consommation accrue.',0,'#91e6ff'],
  ['Carapace','Corps massif, plus difficile à dévorer.',1,'#e1dae9'],
  ['Photosynthèse','Capte la lumière et libère de l’oxygène.',2,'#ffd472'],
  ['Mâchoires','Chasse les organismes plus petits.',3,'#ff6354'],
  ['Adhésion','S’agrège, partage son énergie et bâtit des récifs.',4,'#e4adfc'],
  ['Antennes','Repère les proies et les dangers de plus loin.',5,'#81ffc6'],
  ['Branchies','Respire dans les eaux pauvres en oxygène.',6,'#61d6ff'],
  ['Thermophilie','Tolère la chaleur jusqu’à 47 °C.',7,'#ff9944'],
  ['Lanterne','Éclaire ses voisins et le tapis végétal.',8,'#b8ff76'],
  ['Broutage','Consomme les tapis de phyto en nageant.',9,'#a4f357'],
  ['Voile','Double la dérive et transporte des spores.',10,'#edafff'],
  ['Vacuole','Amplifie le rayon de l’onde en incarnation.',11,'#ffd3c2']
]
// Corresponding traits in the two rows form six complementary pairs.
export const pairs=[
  'Nage économique · coût de propulsion réduit',
  'Cuirasse thermique · énergie au-dessus de 30 °C',
  'Symbiose lumineuse · halo élargi',
  'Omnivore · double rendement du broutage',
  'Radeau · dépose des spores à chaque contact',
  'Résonance · recharge de l’onde en 1,4 s'
]
export const expressed=(l,k)=>!!(l.mods & (1<<k))
export const paired=(l,k)=>expressed(l,k%6)&&expressed(l,k%6+6)
export const halfTide=36
export const tideAt=t=>Math.sin(Math.PI*t/halfTide)
export const bedSize=NX*BAND/D
export const frond=.18

export const abilities=[
  ['observe','Observer','Sélectionnez un organisme pour le suivre ou l’incarner.',0],
  ['phyto','Phyto','Dépose des spores. Éclairez-les pour étendre le tapis végétal.',0],
  ['light','Lumière','Une source éclaire et nourrit les colonies pendant 45 s.',0],
  ['heat','Chaleur','Accélère le métabolisme. La surchauffe épuise l’oxygène.',0],
  ['seed','Semer','Introduit des organismes et des nutriments.',0],
  ['mutate','Mutation','Choisissez un organisme puis un caractère à transmettre.',1],
  ['rift','Fracture','Ouvre ou referme le passage le plus proche. La marée change de sens toutes les 36 s.',0],
  ['gravity','Gravité','Crée un courant qui attire le vivant et les nutriments.',2],
  ['fusion','Fusion','Choisissez deux organismes pour unir leurs patrimoines.',4],
  ['time','Temps','Accélère localement le cycle de vie pendant 30 s.',3],
  ['purge','Extinction','Élimine la population locale. Ses restes enrichissent le sol.',5]
]
export const eras=[
  ['La soupe primitive','Éclairez une colonie pour y provoquer une division.','light','Mutation'],
  ['La divergence','Utilisez Mutation sur une cellule pour fonder une lignée.','mutate','Gravité'],
  ['La faim','Incarnez une cellule et absorbez trois grains dorés ou proies.','observe','Temps local'],
  ['La migration','Ouvrez une fracture et laissez une cellule traverser.','rift','Fusion'],
  ['L’association','Fusionnez deux organismes pour créer une colonie hybride.','fusion','Extinction locale'],
  ['Les architectures','Éclairez une colonie de bâtisseurs pour former un récif.','light','Récifs'],
  ['L’inconnu','Incarnez un bâtisseur près d’un récif et lancez une onde.','observe','Chœur collectif']
]
const PI2=2*Math.PI
// Substrate varies over several tiles. Bright local sources can sustain a
// garden even in the less favourable channels between two banks.
const substrate=Float32Array.from({length:N},(_,i)=>{
  const x=i%NX,y=Math.floor(i/NX)
  return clamp(.64+.46*Math.sin(.53*x+.28*y)+.35*Math.cos(.58*y-.18*x),.045,1)
})
const channels=['temp','air','food','glow','vx','vy','clock','bone','phyto','spores']
export function traits(c){
  const [speed,size,photo,bite,bond,feel]=c.genes
  return {fins:speed>.78?1:0,shell:size>.8?1:0,heart:photo>.6?1:0,
    toxin:bite>.57?1:0,split:bond>.72?1:0,reach:feel>.76?1:0}
}
export const radius=c=>5+c.genes[1]*10
export const hunter=c=>c.genes[3]>.57
export const builder=c=>c.genes[4]>.72
export const diet=c=>hunter(c)?'Prédateur':builder(c)?'Bâtisseur':c.genes[2]>.6?'Photosynthétique':'Filtreur'
export function opens(world,x,y,xx,yy){
  const i=depth(y), j=depth(yy)
  if(i===j) return true
  if(Math.abs(i-j)>1) return false
  const seam=Math.max(i,j)
  const cut=x+(xx-x)*(seam*BAND-y)/(yy-y)
  return world.gates[seam-1].some(v=>Math.abs(v-cut)<=104)
}
function childDNA(world,genes,rate=.055){
  return genes.map(v=>clamp(v+(world.random()*2-1)*rate,.01,1))
}

export class World{
  constructor(seed=Date.now(),empty=false){
    this.seed=seed>>>0
    this.state=this.seed
    this.time=0
    this.tick=0
    this.serial=0
    this.gates=Array.from({length:5},()=>[])
    this.cells=[]
    this.lines=[]
    this.zones=[]
    this.reefs=[]
    this.grains=[]
    this.log=[]
    this.history=[]
    this.flags=eras.map(()=>false)
    this.era=0
    this.divisions=0
    this.deaths=0
    this.kills=0
    this.crossings=0
    this.meals=0
    this.body=0
    this.tracked=-1
    this.cover=regions.map(()=>0)
    this.blooms=regions.map(()=>false)
    this.events=[]
    this.index=new Map()
    this.buckets=Array.from({length:N},()=>[])
    this.above=new Uint8Array(N)
    this.delta=new Float32Array(N)
    for(const k of channels) this[k]=new Float32Array(N)
    if(empty) return
    this.passages()
    for(let i=0;i<N;i++){
      const region=regions[depth(Math.floor(i/NX)*D)]
      this.temp[i]=region[1]
      this.glow[i]=region[2]
      this.air[i]=.6+this.random()*.32
      this.food[i]=.33+this.random()*.64
      this.clock[i]=1
    }
    for(const [name,col,...dna] of families) this.branch(name,col,dna)
    for(let z=0;z<6;z++){
      for(let i=0;i<32;i++){
        const point=this.point(z)
        const family=[1,0,4,5,3,1,2,0,5,4,1,3][(i+z)%12]
        for(let n=0;n<(family===2?5:12);n++){
          const c=this.spawn(point,this.lines[family],null,90)
          c.age=this.random()*51
          c.energy=.42+this.random()*.75
        }
      }
      for(let i=0;i<44;i++) this.grains.push(this.point(z))
    }
    this.gardens()
    this.census()
    this.note('La première goutte accueille '+this.cells.length+' organismes.')
  }
  random(){
    this.state=(Math.imul(this.state,1664525)+1013904223)>>>0
    return this.state/4294967296
  }
  point(z){
    return {x:25+this.random()*(W-50),y:25+z*BAND+this.random()*(BAND-50)}
  }
  branch(name,color,genes,parents=[]){
    const id=this.lines.length
    const form=this.lines[parents[0]]?.form??id
    const mods=parents.reduce((bits,p)=>bits|this.lines[p].mods,0)
    const l={id,form,mods,name:parents.length?name+' '+(id+1):name,color,genes,parents,born:this.time,
      count:0,peak:0,extinct:null,maxGen:1,births:0}
    this.lines.push(l)
    return l
  }
  spawn(p,l,parent=null,spread=16,genome=null){
    const z=depth(p.y),a=this.random()*PI2,r=spread*Math.sqrt(this.random())
    const x=clamp(p.x+Math.cos(a)*r,5,W-5)
    const y=clamp(p.y+Math.sin(a)*r,5+z*BAND,(z+1)*BAND-5)
    const c={id:++this.serial,x,y,px:x,py:y,angle:a,vx:0,vy:0,age:0,energy:.63,hp:3,
      generation:parent?parent.generation+1:1,line:l.id,genes:genome||childDNA(this,parent?.genes||l.genes),
      stun:0,protect:0,cool:0,link:0,phase:this.random()*PI2,meal:0,charge:0}
    this.cells.push(c)
    this.index.set(c.id,c)
    l.births++
    l.maxGen=Math.max(l.maxGen,c.generation)
    l.extinct=null
    return c
  }
  get host(){return this.index.get(this.body)}
  note(text,p){
    this.log.unshift({text,time:this.time,x:p?.x,y:p?.y})
    this.log.length=Math.min(100,this.log.length)
  }
  emit(type,p,extra={}){
    if(this.events.length<250 || type==='message') this.events.push({type,x:p?.x,y:p?.y,...extra})
  }
  message(text,p){
    this.note(text,p)
    this.emit('message',p,{text})
  }
  discover(i,p){
    if(this.flags[i]) return
    this.flags[i]=true
    while(this.flags[this.era]){
      const e=eras[this.era++]
      this.message(this.era===eras.length?'Le chœur est né. Votre monde continue.':e[0]+' · accès à '+e[3],p)
    }
  }
  passages(){
    for(let i=NX;i<N;i++){
      const y=Math.floor(i/NX)*D
      this.above[i]=Number(y%BAND!==0 || opens(this,(i%NX+.5)*D,y-1,(i%NX+.5)*D,y))
    }
  }
  // Conservative pairwise flux on the wet grid. Sources, sinks and the
  // thermal relaxation are applied separately from these transfers.
  transport(field,rate,flow=false){
    const diff=this.delta
    diff.fill(0)
    for(let i=0;i<N;i++){
      const v=field[i]
      if(i%NX){
        let q=(field[i-1]-v)*rate
        if(flow){
          const f=(this.vx[i]+this.vx[i-1])*.00075
          q+=f*(f>0?field[i-1]:v)
        }
        diff[i]+=q; diff[i-1]-=q
      }
      if(this.above[i]){
        let q=(field[i-NX]-v)*rate
        if(flow){
          const f=(this.vy[i]+this.vy[i-NX])*.00075
          q+=f*(f>0?field[i-NX]:v)
        }
        diff[i]+=q; diff[i-NX]-=q
      }
    }
    for(let i=0;i<N;i++) field[i]+=diff[i]
  }
  // Anchored algal mats release mobile spores. Only the latter follow the water.
  gardens(){
    for(let z=0;z<6;z++){
      for(let j=0;j<[5,9,3,2,1,0][z];j++){
        const x=110+((j*471+z*227+this.seed%347)%1220)
        const y=95+((j*223+z*149+this.seed%283)%650)
        this.sow({x,y:y+z*BAND},z===1?138:112)
      }
    }
  }
  sow(p,r=152){
    const base=depth(p.y)*bedSize
    for(let i=base;i<base+bedSize;i++){
      const u=1-Math.hypot((i%NX+.5)*D-p.x,(Math.floor(i/NX)+.5)*D-p.y)/r
      if(u<=0) continue
      this.phyto[i]=Math.min(1,this.phyto[i]+.94*u)
      this.spores[i]=Math.min(1,this.spores[i]+.72*u)
    }
  }
  vegetation(){
    this.transport(this.spores,.06,true)
    for(let i=0;i<N;i++){
      const b=this.phyto[i],s=this.spores[i]
      if(b+s<.0001){this.phyto[i]=this.spores[i]=0;continue}
      const z=Math.floor(i/bedSize),shade=1-b*.53
      this.glow[i]*=shade
      const light=Math.min(1,this.glow[i]), warm=clamp((43-this.temp[i])/12,0,1)
      const bed=this.glow[i]>1?1:substrate[i]
      const fixation=Math.min(this.food[i],(b*.105+s*.19)*(1-b)*light*warm*bed*(z===1?1.55:1))
      const loss=b*(.012+.018*(1-bed)+.024*(1-warm)+.018*b*b)
      this.phyto[i]=clamp(b+fixation-loss,0,1)
      this.spores[i]=clamp(s*.88+b*b*.037,0,1)
      this.food[i]=clamp(this.food[i]-fixation+.56*loss,0,2)
      this.air[i]=clamp(this.air[i]+fixation*1.6+b*(.027*light-.006)-loss*.54,0,1)
    }
  }
  environment(){
    this.transport(this.food,.055,true)
    this.transport(this.air,.08,true)
    this.transport(this.temp,.065)
    for(let i=0;i<N;i++){
      const y=Math.floor(i/NX)*D,z=depth(y),reg=regions[z]
      this.temp[i]+=(reg[1]-this.temp[i])*.035
      this.air[i]=clamp(this.air[i]+(.64-this.air[i])*.025-Math.max(0,this.temp[i]-30)*.0015,0,1)
      const vent=z===5?Math.max(0,Math.sin(i%NX*1.17))**6:0
      this.temp[i]+=vent*.29
      const decay=z===3?Math.min(.035,this.bone[i]*.024):0
      this.bone[i]-=decay
      this.food[i]=clamp(this.food[i]+(.74-this.food[i])*.045+decay+vent*.025,0,1.8)
      this.glow[i]=reg[2]*(1-.42*(y%BAND)/BAND)*(z===0?.81+.19*Math.cos(this.time*.09):1)
      this.clock[i]=1
      this.vx[i]=(z===2?33:8)*Math.sin(y*.014+this.time*.27)
      this.vy[i]=5*Math.cos(i%NX*.17+this.time*.23)
      this.bone[i]*=.993
    }
    const tide=tideAt(this.time)
    for(let n=0;n<5;n++){
      const row=(n+1)*bedSize
      for(let x=0;x<NX;x++) if(this.above[row+x]){
        for(let j=-5;j<5;j++){
          const i=row+x+j*NX
          this.vy[i]+=tide*88*(1-Math.abs(j+.5)/5)
          if(j===0 && tide<0) this.food[i]=Math.min(2,this.food[i]-.16*tide)
        }
      }
    }
    this.zones=this.zones.filter(f=>f.end>this.time)
    for(const f of this.zones){
      const r=f.r
      for(let y=Math.max(0,Math.floor((f.y-r)/D));y<=Math.min(NY-1,(f.y+r)/D);y++){
        for(let x=Math.max(0,Math.floor((f.x-r)/D));x<=Math.min(NX-1,(f.x+r)/D);x++){
          const dx=f.x-D*(x+.5),dy=f.y-D*(y+.5),u=1-Math.hypot(dx,dy)/r
          if(u<=0 || !opens(this,f.x,f.y,f.x-dx,f.y-dy)) continue
          const i=y*NX+x
          if(f.type==='heat') this.temp[i]=Math.min(56,this.temp[i]+5*u)
          if(f.type==='light'){
            this.glow[i]+=u*2.7
            this.food[i]=Math.min(2,this.food[i]+u*.23)
          }
          if(f.type==='time') this.clock[i]=Math.min(5,this.clock[i]+5*u)
          if(f.type==='gravity'){
            this.vx[i]=clamp(this.vx[i]+dx*u*1.9,-105,105)
            this.vy[i]=clamp(this.vy[i]+dy*u*1.9,-105,105)
          }
        }
      }
    }
    for(const p of this.reefs){
      const i=tile(p.x,p.y)
      this.food[i]=Math.min(2,this.food[i]+.18)
      this.air[i]=Math.min(1,this.air[i]+.1)
      if(depth(p.y)===4) this.glow[i]+=.65
    }
    for(const c of this.cells){
      const l=this.lines[c.line]
      if(!expressed(l,8)) continue
      const i=tile(c.x,c.y)
      this.glow[i]=Math.max(.78,this.glow[i])
      if(paired(l,2)){
        for(const j of [i-1,i+1,i-NX,i+NX]){
          if(j>=0 && j<N && Math.abs(i%NX-j%NX)<=1 && (Math.abs(j-i)===1 || this.above[Math.max(i,j)]))
            this.glow[j]=Math.max(.53,this.glow[j])
        }
      }
    }
    this.vegetation()
  }
  census(){
    this.cover.fill(0)
    for(let i=0;i<N;i++) if(this.phyto[i]>=frond) this.cover[Math.floor(i/bedSize)]++
    for(let z=0;z<6;z++){
      this.cover[z]=Math.round(100*this.cover[z]/bedSize)
      if(this.cover[z]>=30 && !this.blooms[z]){
        this.blooms[z]=true
        this.message('Floraison · 30 % de couverture végétale · '+regions[z][0],{x:W/2,y:(z+.5)*BAND})
      }
    }
    this.lineDepth=Array.from({length:this.lines.length},()=>[0,0,0,0,0,0])
    for(const l of this.lines) l.count=0
    this.counts=regions.map(()=>0)
    for(const c of this.cells){
      if(c.dead) continue
      this.lines[c.line].count++
      this.counts[depth(c.y)]++
      this.lineDepth[c.line][depth(c.y)]++
    }
    for(const l of this.lines){
      if(!l.count && l.extinct===null){
        l.extinct=this.time
        this.note('Extinction de la lignée '+l.name+'.')
      }
      l.peak=Math.max(l.peak,l.count)
    }
    if(!this.history.length || this.time-this.history.at(-1).time>=5){
      this.history.push({time:this.time,pop:this.cells.length,deaths:this.deaths,births:this.divisions})
      if(this.history.length>120) this.history.shift()
    }
  }
  cast(type,p){
    if(!abilities.some(a=>a[0]===type && a[3]<=this.era)) return false
    const x=clamp(p.x,1,W-1),y=clamp(p.y,1,H-1)
    if(type==='rift'){
      const seam=clamp(Math.round(y/BAND),1,5)
      const gates=this.gates[seam-1]
      const existing=gates.findIndex(u=>Math.abs(u-x)<=104)
      const closed=existing>=0, center=closed?gates.splice(existing,1)[0]:x
      if(!closed) gates.push(x)
      this.passages()
      const point={x:center,y:seam*BAND}
      this.message((closed?'Passage refermé entre ':'Passage ouvert entre ')+regions[seam-1][0]+' et '+regions[seam][0]+'.',point)
      this.emit('rift',point)
      return point
    }
    if(type==='phyto'){
      this.sow({x,y})
      this.note('Spores déposées · '+regions[depth(y)][0],p)
    }else if(type==='seed'){
      if(this.cells.length>3760) return false
      for(let n=0;n<36;n++){
        const c=this.spawn({x,y},this.lines[[0,1,1,3,4,5][n%6]],null,118)
        this.food[tile(c.x,c.y)]=1.7
      }
      this.note('Ensemencement de 36 cellules.',p)
    }else if(type==='purge'){
      let count=0
      for(const c of this.cells){
        if(!c.dead && dist(c,p)<178 && this.connected(c,p)){this.die(c);count++}
      }
      this.cleanup()
      this.message('Extinction locale · '+count+' organismes perdus.',p)
    }else if(['light','gravity','time','heat'].includes(type)){
      const radius=type==='gravity'?257:205
      this.zones.push({x,y,type,r:radius,end:this.time+(type==='light'?45:30)})
      if(this.zones.length>28) this.zones.shift()
      this.note(abilities.find(a=>a[0]===type)[1]+' · '+regions[depth(y)][0],p)
    }else return false
    this.emit(type,p)
    this.census()
    return {x,y}
  }
  mutate(c,key){
    if(!c || c.dead || !mutations[key] || this.era<1) return
    const [label,,gene,color]=mutations[key]
    const dna=c.genes.slice()
    if(expressed(this.lines[c.line],gene)) return
    if(gene<6) dna[gene]=1
    if(gene===3) dna[1]=Math.max(.82,dna[1])
    const l=this.branch(label,color,dna,[c.line])
    l.mods|=1<<gene
    c.line=l.id;c.genes=dna;c.energy=1.48;c.protect=8
    this.tracked=l.id
    l.maxGen=c.generation
    this.note('Une mutation donne naissance à '+l.name+'.',c)
    this.discover(1,c)
    this.emit('mutate',c)
    this.census()
    return c
  }
  fuse(a,b){
    if(!a || !b || a===b || a.dead || b.dead || this.era<4 || this.body) return
    const dna=a.genes.map((v,i)=>(v+b.genes[i])/2)
    dna[4]=1
    const l=this.branch('Chimère','#f4acff',dna,[...new Set([a.line,b.line])])
    l.mods|=1<<4
    for(let k=0;k<6;k++) if(expressed(l,k)) dna[k]=1
    a.line=l.id;a.genes=dna;a.energy=1.45;a.protect=10
    this.die(b)
    this.bone[tile(a.x,a.y)]+=2
    this.cleanup()
    this.tracked=l.id
    l.maxGen=a.generation
    this.note('Fusion · '+l.name+' hérite de deux organismes.',a)
    this.discover(4,a)
    this.emit('mutate',a)
    this.census()
    return a
  }
  inhabit(c){
    if(!c || c.dead) return
    this.body=c.id
    this.tracked=c.line
    c.protect=3
    c.hp=Math.max(c.hp,2)
    this.note('Incarnation · '+this.lines[c.line].name+' n° '+c.id,c)
  }
  leave(){
    const c=this.host
    if(c) this.note('Retour à la vie autonome · n° '+c.id,c)
    this.body=0
  }
  connected(a,b){return opens(this,a.x,a.y,b.x,b.y)}
  pulse(){
    const p=this.host
    if(!p || p.cool>0) return false
    const l=this.lines[p.line]
    p.cool=paired(l,5)?1.4:2.8
    p.protect=Math.max(p.protect,.65)
    const r=172+p.genes[5]*58+(expressed(l,11)?105:0)
    this.emit('pulse',p,{radius:r})
    for(const food of this.grains){
      if(dist(p,food)<r && this.connected(p,food)) food.pull=1.2
    }
    const group=[]
    for(const c of this.cells){
      const d=dist(c,p)
      if(c===p || d>r || !this.connected(p,c)) continue
      if(hunter(c) && c.line!==p.line){
        c.stun=1.4
        c.vx=240*(c.x-p.x)/(d||1)
        c.vy=240*(c.y-p.y)/(d||1)
      }else if(hunter(p) && p.line!==c.line && radius(p)>radius(c)){
        c.stun=.55
        c.vx=(p.x-c.x)*3.1
        c.vy=(p.y-c.y)*3.1
      }else group.push(c)
    }
    if(builder(p) && this.reefs.some(f=>dist(f,p)<r && this.connected(f,p))){
      for(const c of [p,...group]){
        c.phase=0;c.charge=14
        c.energy=Math.min(1.7,c.energy+.22)
      }
      if(group.length>=4){
        this.emit('chorus',p)
        this.discover(6,p)
      }
    }
    return true
  }
  eat(c){
    c.energy=Math.min(1.8,c.energy+(this.body===c.id?.45:.31))
    c.meal++
    if(this.body===c.id){
      c.hp=Math.min(3,c.hp+(c.meal%4===0?1:0))
      this.meals++
      this.emit('meal',c)
      if(this.meals>=3) this.discover(2,c)
    }
  }
  die(c){
    if(c.dead) return
    c.dead=true
    this.deaths++
    this.index.delete(c.id)
    const i=tile(c.x,c.y)
    this.food[i]=Math.min(2,this.food[i]+.37)
    this.bone[i]=Math.min(6,this.bone[i]+1)
    if(this.body===c.id){
      this.body=0
      this.message(this.lines[c.line].name+' n° '+c.id+' a péri. Le monde continue.',c)
      this.emit('release',c)
    }
    if(this.events.length<18) this.emit('death',c)
  }
  cleanup(){this.cells=this.cells.filter(c=>!c.dead)}
  divide(c,bright){
    if(this.cells.length>=3800) return
    let l=this.lines[c.line]
    const dna=childDNA(this,c.genes)
    for(let k=0;k<6;k++) if(expressed(l,k)) dna[k]=Math.max(.91,dna[k])
    if(this.lines.length<85 && this.random()<.003){
      const gene=Math.floor(this.random()*mutations.length)
      if(gene<6) dna[gene]=1
      l=this.branch(mutations[gene][0],mutations[gene][3],dna,[c.line])
      l.mods|=1<<gene
      this.note(l.name+' diverge de '+this.lines[c.line].name+'.',c)
    }
    const d=this.spawn(c,l,c,18,dna)
    d.angle=c.angle+Math.PI
    d.protect=2
    c.energy=.62
    this.divisions++
    const marked=this.body===c.id
    if(marked || this.events.length<15) this.emit('division',c,{marked})
    if(marked) this.note('Votre descendant n° '+d.id+' est né.',d)
    if(bright) this.discover(0,c)
  }
  // Local neighbourhood search. Decisions are staggered; each organism
  // swims continuously, but only one cohort per tick reevaluates its prey.
  steer(c){
    const i=tile(c.x,c.y),sense=c.genes[5],reach=51+63*sense
    let near=reach*reach,target=null,sign=1,ally=null,best=65**2
    const pred=hunter(c),social=builder(c)
    const row=Math.floor(i/NX),col=i%NX,k=Math.ceil(reach/D)
    for(let y=Math.max(0,row-k);y<=Math.min(NY-1,row+k);y++){
      for(let x=Math.max(0,col-k);x<=Math.min(NX-1,col+k);x++){
        for(const a of this.buckets[y*NX+x]){
          if(a===c || a.dead) continue
          const d=(a.x-c.x)**2+(a.y-c.y)**2
          if((d>=near && (!social || d>=best)) || !this.connected(a,c)) continue
          if(social && d<best && !hunter(a)){best=d;ally=a}
          if(d>=near || c.line===a.line) continue
          if(hunter(a) && radius(a)>radius(c)){target=a;sign=-1;near=d}
          else if(pred && !hunter(a) && radius(c)>radius(a) && !a.protect && c.energy<1.37 && c.cool<=0){
            target=a;sign=1;near=d
          }
        }
      }
    }
    c.link=0
    if(ally){
      c.link=ally.id
      const share=(c.energy-ally.energy)*.14
      c.energy-=share;ally.energy+=share
      c.phase+=Math.sin(ally.phase-c.phase)*.45
      // A charged colony relays its phase through contacts. The wave
      // expires instead of perpetually circulating between two partners.
      if(c.charge>ally.charge+.65){
        ally.phase=c.phase
        ally.charge=c.charge-.65
      }else if(ally.charge>c.charge+.65){
        c.phase=ally.phase
        c.charge=ally.charge-.65
      }
      if(!target){target=ally;sign=best>25**2?1:-1}
      if(this.flags[4] && !this.flags[5] && this.glow[i]>1.05 && this.reefs.some(f=>dist(c,f)<46)){
        this.discover(5,c)
      }
      if(this.reefs.length<150 && (this.bone[i]>.4 || c.genes[4]>.94 && c.energy>.9) && this.glow[i]>1.05 &&
        !this.reefs.some(f=>dist(f,c)<46)){
        this.bone[i]=0
        this.reefs.push({x:c.x,y:c.y,line:c.line,born:this.time})
        this.emit('reef',c)
        if(this.flags[4]) this.discover(5,c)
      }
    }
    if(target){
      c.angle=Math.atan2(target.y-c.y,target.x-c.x)+(sign<0?Math.PI:0)
      if(pred && sign>0 && target!==ally && near<(radius(c)+radius(target))**2){
        this.attack(c,target)
      }
    }else{
      c.angle+=(this.random()-.5)*1.6
      const v=tile(c.x+50*Math.cos(c.angle),c.y+50*Math.sin(c.angle))
      if(this.food[v]+this.air[v]<this.food[i]+this.air[i]-.16) c.angle+=Math.PI*.73
    }
  }
  attack(a,b){
    if(b.protect || b.dead || b.line===a.line || !this.connected(a,b)) return
    if(this.body===b.id){
      b.hp--
      b.protect=2.3
      this.emit('hurt',b)
      if(b.hp>0) return
    }
    this.die(b)
    if(this.body!==a.id) a.cool=12
    this.eat(a)
    this.kills++
  }
  move(a,dx,dy,pad=4){
    const x=clamp(a.x+dx,pad,W-pad), y=clamp(a.y+dy,pad,H-pad)
    const old=depth(a.y)
    if(old!==depth(y)){
      if(!opens(this,a.x,a.y,x,y)){
        a.angle=-a.angle
        a.x=x
        return
      }
      if(a.genes){
        if(!this.crossings) this.note('Première migration vers '+regions[depth(y)][0]+'.',a)
        this.crossings++
        this.discover(3,a)
      }
    }
    if(x===pad || x===W-pad) a.angle=Math.PI-a.angle
    if(y===pad || y===H-pad) a.angle=-a.angle
    a.x=x;a.y=y
  }
  physiology(c,dt,i,density){
    const t=this.temp[i], genes=c.genes,light=this.glow[i]
    const l=this.lines[c.line]
    const cost=.013+(paired(l,0)?.002:.008)*genes[0]+.005*genes[1]+.006*genes[3]
    const intake=Math.min(this.food[i],dt*(.051-.046*genes[3])/(1+.22*density))
    this.food[i]-=intake
    const sugar=dt*light*(.018+genes[2]*.039)
    const oxygen=Math.min(this.air[i],dt*cost*.8)
    this.air[i]=Math.min(1,this.air[i]-oxygen+sugar*(c.charge>0?1.8:.7))
    const stress=Math.max(0,t-(expressed(l,7)?47:35))*.007+(oxygen<dt*cost*.45?(expressed(l,6)?.009:.065):0)
    if(paired(l,1) && t>30) c.energy+=.025*dt
    if(expressed(l,9)){
      const bite=Math.min(dt*.055,this.phyto[i])
      this.phyto[i]-=bite
      c.energy+=bite*(paired(l,3)?2:1)
    }
    if(expressed(l,10)){
      c.cargo=Math.max(this.phyto[i],(c.cargo||0)-dt*.035)
      this.spores[i]=Math.min(1,this.spores[i]+dt*c.cargo*(paired(l,4)&&c.link?.65:.12))
    }
    c.energy+=intake+sugar-dt*(cost+stress+.001*density)
    c.age+=dt
    if(c.energy<=0 || c.age>105+genes[1]*68){
      this.die(c)
      return
    }
    const boosted=light>1.05
    const z=depth(c.y)
    c.energy=Math.min(c.energy,1.65)
    const space=this.counts[z]<470 && (this.lineDepth[c.line]?.[z]||0)<115
    if(c.energy>1.27 && (boosted && density<8 || space && density<4 || c.id===this.body) && this.cells.length<(boosted||c.id===this.body?3800:3100)){
      this.divide(c,boosted)
    }
  }
  swim(c,dt,i,input){
    const controlled=this.body===c.id
    if(c.stun>0){
      c.stun=Math.max(0,c.stun-dt)
      c.vx*=.81;c.vy*=.81
    }else if(controlled){
      const f=(107+135*c.genes[0])/Math.max(1,Math.hypot(input.x,input.y))
      c.vx=input.x*f;c.vy=input.y*f
      if(c.vx||c.vy) c.angle=Math.atan2(c.vy,c.vx)
    }else{
      const speed=(10+38*c.genes[0])*(c.link?.57:1)*Math.sqrt(this.clock[i])
      c.vx=Math.cos(c.angle)*speed
      c.vy=Math.sin(c.angle)*speed
    }
    const drift=expressed(this.lines[c.line],10)?2:1
    this.move(c,(c.vx+drift*this.vx[i])*dt,(c.vy+drift*this.vy[i])*dt)
  }
  collect(dt){
    const p=this.host
    for(const f of this.grains){
      const i=tile(f.x,f.y)
      f.px=f.x;f.py=f.y
      let dx=this.vx[i],dy=this.vy[i]
      if(p && this.connected(f,p)){
        const d=dist(f,p)
        if(d<radius(p)+17){
          this.eat(p)
          const b=this.point(depth(f.y))
          f.x=f.px=b.x;f.y=f.py=b.y;f.pull=0
          continue
        }
        if(f.pull>0 || d<43){
          const speed=Math.min(d/dt,295)
          dx=(p.x-f.x)*speed/d;dy=(p.y-f.y)*speed/d
        }
      }
      f.pull=Math.max(0,(f.pull||0)-dt)
      this.move(f,dx*dt,dy*dt,10)
    }
    if(!p) return
    for(const c of this.cells){
      if(c===p || c.dead || c.line===p.line || dist(p,c)>radius(p)+radius(c)) continue
      if(hunter(p) && radius(p)>radius(c)) this.attack(p,c)
      else if(hunter(c) && !c.stun) this.attack(c,p)
    }
  }
  step(input={x:0,y:0}){
    const dt=.1
    this.tick++
    this.time=this.tick*dt
    if(this.tick%4===1) this.environment()
    for(const bucket of this.buckets) bucket.length=0
    for(const c of this.cells) this.buckets[tile(c.x,c.y)].push(c)
    const n=this.cells.length
    for(let j=0;j<n;j++){
      const c=this.cells[j]
      if(c.dead) continue
      const i=tile(c.x,c.y)
      c.px=c.x;c.py=c.y
      c.protect=Math.max(0,c.protect-dt)
      c.cool=Math.max(0,c.cool-dt)
      c.charge=Math.max(0,c.charge-dt)
      c.phase+=dt*(c.charge?4:1.55+c.genes[5]*.45)
      const rate=clamp(.65+this.temp[i]*.018,.6,1.7)*this.clock[i]
      this.physiology(c,dt*rate,i,this.buckets[i].length)
      if(c.dead) continue
      if(c.id!==this.body && !c.stun && (this.tick+c.id)%4===0) this.steer(c)
      this.swim(c,dt,i,input)
    }
    this.collect(dt)
    this.cleanup()
    if(this.tick%10===0) this.census()
  }
  save(){
    const {events,index,buckets,delta,above,...state}=this
    for(const k of channels) state[k]=Array.from(this[k],v=>Math.round(v*10000)/10000)
    return JSON.stringify({version:2,state},(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1e5)/1e5:v)
  }
  static load(raw){
    const {version,state}=JSON.parse(raw)
    const legacy=version===2 && state && !state.phyto && !state.spores
    if(legacy) for(const k of ['phyto','spores']) state[k]=new Float32Array(N)
    if(version!==2 || !state || !Array.isArray(state.cells) || state.cells.length>3800 ||
      !Array.isArray(state.lines) || !state.lines.length || state.gates?.length!==5 ||
      !channels.every(k=>state[k]?.length===N)) throw Error('Monde incompatible')
    const s=new World(0,true)
    for(const key of Object.keys(state)) if(Object.hasOwn(s,key)) s[key]=state[key]
    for(const k of channels) s[k]=Float32Array.from(state[k])
    for(const l of s.lines){
      l.form??=s.lines[l.parents[0]]?.form??l.id%families.length
      if(l.mods==null){
        const id=mutations.findIndex(m=>l.name.startsWith(m[0]+' '))
        l.mods=l.parents.reduce((b,p)=>b|s.lines[p].mods,0)|(id<0?0:1<<id)
      }
    }
    if(legacy) s.gardens()
    for(const c of s.cells){
      if(!s.lines[c.line] || c.genes?.length!==6 || !(c.x>=0 && c.x<=W && c.y>=0 && c.y<=H)) throw Error('Cellule invalide')
      s.index.set(c.id,c)
    }
    s.passages()
    s.census()
    return s
  }
}
