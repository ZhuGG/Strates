// The same population lives on the title slide, during play and through mutations.
export const strata = [
  ['Le berceau', 12, 'Absorbez les cellules dorées.'],
  ['La dérive', 18, 'Les courants déplacent les colonies.'],
  ['Les affamés', 22, 'Les prédateurs effilés chargent en ligne droite.'],
  ['La spirale', 26, 'Le courant tourne autour du centre.'],
  ['La fièvre', 30, 'Les prédateurs grossissent à chaque proie dévorée.'],
  ['La matrice', 36, 'La matrice projette des anneaux rouges. Repoussez-les avec votre onde.']
]
export const genes = {
  reach: ['Cils sensibles', 'Étendez la zone d’absorption de 45 µm.'],
  wave: ['Résonance', 'Augmentez le rayon de votre onde de 85 µm.'],
  shell: ['Double paroi', 'Gagnez un point de vie permanent et réparez toute la membrane.'],
  fins: ['Flagelles', 'Nagez 25 % plus vite.'],
  heart: ['Pulsation', 'Réduisez de 0,7 s la recharge de votre onde.'],
  toxin: ['Venin', 'Paralysez les prédateurs 1,5 s de plus avec votre onde.'],
  split: ['Symbiose', 'Chaque quatrième cellule absorbée compte double.']
}
const tau = Math.PI*2
const clamp = (n,l,h)=>Math.max(l,Math.min(h,n))
export const distance = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function contain(a,w,h,pad) {
  if(a.x<pad || a.x>w-pad) a.vx *= -0.75
  if(a.y<pad || a.y>h-pad) a.vy *= -0.75
  a.x=clamp(a.x,pad,w-pad)
  a.y=clamp(a.y,pad,h-pad)
}

export class Slide {
  constructor(w,h,rng=Math.random) {
    this.w=w
    this.h=h
    this.rng=rng
    this.time=0
    this.cells=[]
    this.hunters=[]
    this.rings=[]
    this.divisions=0
    this.eaten=0
    this.clock=0
    this.level=0
    this.events=[]
    this.traits={}
    this.hp=3
    this.score=0
    this.total=0
    this.state='idle'
    for(let i=0;i<360;i++) this.birth()
    this.food=Array.from({length:48},()=>this.spot())
  }
  spot(pad=32) {
    return {x:pad+this.rng()*(this.w-2*pad),y:pad+this.rng()*(this.h-2*pad)}
  }
  birth(parent) {
    const r=this.rng
    const gene=(key)=>parent ? clamp(parent[key]+(r()-.5)*.24,0,1) : r()
    const c={...(parent ? {x:parent.x,y:parent.y}:this.spot()),vx:0,vy:0,
      angle:r()*tau, phase:r()*tau, speed:gene('speed'),size:gene('size'),
      tint:gene('tint'), energy:r()*.7, age:0, generation:parent?parent.generation+1:1,
      gold:false, pull:0}
    this.cells.push(c)
    return c
  }
  get maxHp(){ return 3+(this.traits.shell||0) }
  get cooldown(){ return 2.9-.7*(this.traits.heart||0) }
  get range(){ return 185+85*(this.traits.wave||0) }
  get goal(){ return strata[this.level][1] }
  get speed(){ return 275*(1+.25*(this.traits.fins||0)) }
  resize(w,h){
    for(const a of [...this.cells,...this.food,...this.hunters,...this.rings,this.player].filter(Boolean)){
      a.x*=w/this.w
      a.y*=h/this.h
    }
    this.w=w
    this.h=h
  }
  start(){
    this.player={x:this.w/2,y:this.h/2,vx:0,vy:0,angle:0}
    this.state='play'
    this.elapsed=this.count=this.delay=this.chain=this.combo=this.shield=0
    this.rings=[]
    this.hunters=[]
    this.events=[]
    const n=[2,3,4,5,5,5][this.level]
    for(let i=0;i<n;i++){
      const a=i*tau/n+.52
      const boss=this.level===5 && i===0
      this.hunters.push({x:this.w*(.5+.39*Math.cos(a)),y:this.h*(.5+.39*Math.sin(a)),
        vx:0,vy:0,phase:a,stun:0,charge:0,timer:2+i*.9,angle:a,r:boss?65:26,
        type:boss?'matrix':this.level>=2 && i%2?'needle':'grazer'})
    }
    // Prevent free pickups or a predator sitting on the starting meal.
    for(const c of this.cells){
      if(c.gold && (distance(this.player,c)<220 || this.hunters.some(h=>distance(c,h)<h.r+36))) c.gold=false
    }
    // A guaranteed first meal, independent of how long the title was open.
    const near=this.cells.filter(c=>!c.gold).slice(0,this.level ? 1:2)
    near.forEach((c,i)=>{
      c.gold=true
      c.x=this.player.x+105+i*64
      c.y=this.player.y-40-Math.sin(i)*65
      c.energy=1
    })
    for(const c of this.cells) c.pull=0
  }
  evolve(key){
    if(this.state!=='choice' || !this.options.includes(key)) return
    this.traits[key]=(this.traits[key]||0)+1
    this.hp=key==='shell'?this.maxHp:Math.min(this.maxHp,this.hp+1)
    this.level++
    this.start()
  }
  emit(kind,a,extra={}){
    this.events.push({kind,x:a.x,y:a.y,...extra})
  }
  pulse(){
    if(this.state!=='play' || this.delay>0) return
    this.delay=this.cooldown
    this.shield=Math.max(.65,this.shield)
    const p=this.player
    this.emit('pulse',p,{radius:this.range})
    for(const c of this.cells){
      const d=distance(c,p)
      if(d>this.range) continue
      if(c.gold) c.pull=.8
      else {c.vx+=(c.x-p.x)*1.6;c.vy+=(c.y-p.y)*1.6}
    }
    for(const h of this.hunters){
      const d=distance(h,p)
      if(d>this.range+h.r) continue
      h.stun=(h.type==='matrix'?.45:1.15)+1.5*(this.traits.toxin||0)
      h.charge=0
      h.timer=Math.max(h.timer,1.3)
      h.vx=620*(h.x-p.x)/(d||1)
      h.vy=620*(h.y-p.y)/(d||1)
    }
    this.rings=this.rings.filter(r=>Math.abs(distance(p,r)-r.r)>this.range)
  }
  hurt(a){
    if(this.shield>0) return
    this.hp--
    this.shield=2.35
    this.chain=this.combo=0
    this.emit('hurt',this.player)
    if(a.type) a.stun=1
    if(!this.hp) this.state='lost'
  }
  absorb(c){
    this.combo=Math.min(5,this.combo+1)
    this.chain=2.3
    this.total++
    const bonus=this.traits.split && this.total%4===0 ? 2:1
    this.score+=10*this.combo*bonus
    this.count=Math.min(this.goal,this.count+bonus)
    this.emit('meal',c,{combo:this.combo,bonus})
    if(this.count===this.goal){
      this.score+=50*this.hp
      this.state=this.level===5?'won':'choice'
      const keys=Object.keys(genes).filter(k=>(this.traits[k]||0)<(k==='split'?1:2))
      this.options=[]
      while(this.options.length<3) this.options.push(keys.splice(Math.floor(this.rng()*keys.length),1)[0])
      this.emit('growth',this.player)
    }
  }
  // Patchy nutrients. Each cell samples a local gradient, then competes for
  // the patch. Metabolism trades sustained swimming speed for reproduction.
  ecology(dt){
    const t=this.time, r=this.rng, p=this.player
    const turn=this.clock++%6
    let gold=0, ripe=null
    for(let i=this.cells.length-1;i>=0;i--){
      const c=this.cells[i]
      c.age+=dt
      c.pull=Math.max(0,c.pull-dt)
      if(!c.gold && i%6===turn){
        let closest=Infinity, patch
        for(const f of this.food){
          const d=(f.x-c.x)**2+(f.y-c.y)**2
          if(d<closest){closest=d;patch=f}
        }
        if(closest<22500) c.angle=Math.atan2(patch.y-c.y,patch.x-c.x)
        if(closest<(10+c.size*6)**2){
          c.energy+=.38
          Object.assign(patch,this.spot())
        }
      }
      c.angle+=Math.sin(t*2+c.phase)*dt*2.5
      const speed=(15+c.speed*46)*(c.gold?.5:1)
      let vx=Math.cos(c.angle)*speed,vy=Math.sin(c.angle)*speed
      vx+=this.streamX(c.y)
      vy+=this.streamY(c.x)
      if(c.gold && this.state==='play'){
        const d=distance(p,c)
        if(d<39){
          this.cells.splice(i,1)
          this.absorb(c)
          if(this.state!=='play') return
          continue
        }
        if(d<62+45*(this.traits.reach||0) || c.pull>0){
          const factor=(c.pull?970:390)/d
          vx=(p.x-c.x)*factor
          vy=(p.y-c.y)*factor
        }
      }
      const drag=1-Math.exp(-dt*(c.pull?25:5))
      c.vx+=(vx-c.vx)*drag
      c.vy+=(vy-c.vy)*drag
      c.x+=dt*c.vx
      c.y+=dt*c.vy
      contain(c,this.w,this.h,c.gold?35:5)
      if(c.gold){gold++;continue}
      c.energy+=dt*(.027-.017*c.speed)
      if(c.age>50+25*c.size || (this.cells.length>440 && c.age>12 && r()<dt*.13)){
        this.cells.splice(i,1)
        continue
      }
      if(c.energy>=1 && this.cells.length<460){
        c.energy=.14
        const child=this.birth(c)
        child.angle=c.angle+Math.PI
        child.vx=-c.vx*3
        child.vy=-c.vy*3
        this.divisions++
        if(this.state==='play' && r()<.14) this.emit('divide',c)
      }
      if((!p || (c.x-p.x)**2+(c.y-p.y)**2>155**2) && (!ripe || c.energy>ripe.energy)) ripe=c
    }
    // Pigmentation marks a mature, edible cell. Regulate availability even
    // if predators graze the colony faster than it can divide.
    if(ripe && gold<11){
      ripe.gold=true
      ripe.energy=1
    }
    while(this.cells.length<280) this.birth()
  }
  streamX(y){
    if(this.level===1) return 94*Math.sin(y*.009+this.time*.8)
    if(this.level===3) return (this.h/2-y)*.39
    return 0
  }
  streamY(x){
    return this.level===3?(x-this.w/2)*.39:0
  }
  hunt(dt){
    const p=this.player
    for(const h of this.hunters){
      const d=distance(h,p), boss=h.type==='matrix'
      h.stun=Math.max(0,h.stun-dt)
      if(h.stun>0){
        h.vx*=Math.exp(-5*dt)
        h.vy*=Math.exp(-5*dt)
      } else {
        h.timer-=dt
        let target=p, best=d*(this.level===0?2.5:1.26)
        if(h.type==='grazer'){
          for(const cell of this.cells){
            if(!cell.gold) continue
            const gap=distance(cell,h)
            if(gap<best){best=gap;target=cell}
          }
          if(target!==p && best<h.r+8){
            this.cells.splice(this.cells.indexOf(target),1)
            if(this.level===4) h.r=Math.min(56,h.r+4)
            this.eaten++
            this.emit('prey',target)
          }
        }
        if(boss && h.timer<=0){
          h.timer=6.2
          this.rings.push({x:h.x,y:h.y,r:h.r})
        }
        let speed=boss?77:63+this.level*12
        if(this.level>=4 && d<200) speed*=1.22
        if(h.type==='needle' && h.timer<=0){
          h.timer=3.9
          h.charge=.54
        }
        if(h.charge>0){
          speed=605
          h.charge-=dt
        }else if(h.type==='needle' && h.timer<.82) speed=0
        else h.angle=Math.atan2(target.y-h.y,target.x-h.x)
        h.vx=Math.cos(h.angle)*speed
        h.vy=Math.sin(h.angle)*speed
      }
      h.x+=h.vx*dt
      h.y+=h.vy*dt
      contain(h,this.w,this.h,h.r)
      if(!h.stun && distance(h,p)<h.r+21 && this.elapsed>1.8) this.hurt(h)
    }
    for(const ring of this.rings){
      ring.r+=145*dt
      if(Math.abs(distance(p,ring)-ring.r)<21) this.hurt(ring)
    }
    this.rings=this.rings.filter(r=>r.r<Math.hypot(this.w,this.h))
  }
  step(dt,dx=0,dy=0){
    if(this.state!=='idle' && this.state!=='play') return
    this.time+=dt
    if(this.state==='play'){
      this.elapsed+=dt
      this.shield=Math.max(0,this.shield-dt)
      this.delay=Math.max(0,this.delay-dt)
      this.chain=Math.max(0,this.chain-dt)
      if(!this.chain) this.combo=0
      const p=this.player, drag=1-Math.exp(-dt*13)
      const scale=this.speed/Math.max(1,Math.hypot(dx,dy))
      p.vx+=(dx*scale-p.vx)*drag
      p.vy+=(dy*scale-p.vy)*drag
      p.x+=dt*(p.vx+this.streamX(p.y)*.4)
      p.y+=dt*(p.vy+this.streamY(p.x)*.4)
      if(Math.hypot(p.vx,p.vy)>12){
        const diff=Math.atan2(p.vy,p.vx)-p.angle
        p.angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*16))
      }
      contain(p,this.w,this.h,28)
    }
    this.ecology(dt)
    if(this.state==='play') this.hunt(dt)
  }
}
