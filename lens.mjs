const tau=Math.PI*2
const {cos,sin,PI}=Math
const image=new Image()
image.src=new URL('./assets/vitreola.webp',import.meta.url)
const parasite=new Image(), pollen=new Image()
parasite.src=new URL('./assets/parasite.webp',import.meta.url)
pollen.src=new URL('./assets/proie.webp',import.meta.url)
const mint='#bcfff2', red='#ff493e', gold='#ffcc48'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

function circle(g,x,y,r,color,line=0){
  g.beginPath()
  g.arc(x,y,r,0,tau)
  if(line){g.strokeStyle=color;g.lineWidth=line;g.stroke()}
  else {g.fillStyle=color;g.fill()}
}
function line(g,ax,ay,bx,by,color,width=1){
  g.strokeStyle=color
  g.lineWidth=width
  g.beginPath()
  g.moveTo(ax,ay)
  g.lineTo(bx,by)
  g.stroke()
}
function halo(g,x,y,r,color){
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color)
  grad.addColorStop(1,color.slice(0,7)+'00')
  circle(g,x,y,r,grad)
}

// Ciliary beat travels around the body. Longer flagella swim in opposing
// phases. Branching tentacles, membranes and symbionts reflect the genotype.
function anatomy(g,r,t,traits,macro=false){
  const n=macro?164:36
  const pad=traits.shell||0
  g.save()
  g.scale(r,r)
  g.globalCompositeOperation='screen'
  halo(g,0,0,1.42,'#55ddd02c')
  for(let i=0;i<n;i++){
    const a=i*tau/n, len=.97+.06*sin(i*125)+.09*sin(3*a+1)
    const b=a+.07*sin(8*a-t*3)+.04
    const l=len+.18+.1*sin(i*47)+.25*(traits.reach||0)
    const x=cos(b)*l,y=sin(b)*l
    g.strokeStyle=i%5?'#baf9f26e':'#ffb961a6'
    g.lineWidth=macro?.0026:.018
    g.beginPath()
    g.moveTo(.76*cos(a),.76*sin(a))
    g.quadraticCurveTo(len*cos(a),len*sin(a),x,y)
    g.stroke()
    if(i%5===0) circle(g,x,y,macro?.006:.026,mint)
  }
  for(let k=0;k<3+3*(traits.fins||0);k++){
    const a=PI+(k-1)*.14
    g.beginPath()
    for(let i=0;i<=36;i++){
      const s=i/36, u=.73+s*(.98+.51*(traits.fins||0)+k*.06)
      const v=.23*s*sin(t*3-6*s+k*.87)
      g.lineTo(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a))
    }
    g.strokeStyle=k%2?'#7ee2c984':'#ffd58f8a'
    g.lineWidth=macro?.005:.036
    g.stroke()
  }
  for(let i=0;i<pad;i++) circle(g,0,0,1.04+i*.12,'#b3feffb0',.045)
  for(let i=0;i<(traits.wave||0)*2;i++) circle(g,0,0,1.28+i*.1+.06*sin(t*5),'#d0fffa91',.023)
  if(traits.toxin) for(let j=0;j<8*traits.toxin;j++){
    const a=j*tau/(8*traits.toxin)
    line(g,cos(a)*.8,sin(a)*.8,cos(a)*1.36,sin(a)*1.36,'#cf88ff',.065)
    circle(g,cos(a)*1.36,sin(a)*1.36,.06,'#dca6ff')
  }
  if(image.naturalWidth){
    g.imageSmoothingQuality='high'
    g.drawImage(image,-1,-1,2,2)
  }
  else {circle(g,0,0,.84,mint,.09);circle(g,0,0,.55,'#1c9a89')}
  const beat=1+.1*sin(4*t)+.06*sin(8*t)
  halo(g,.16,-.05,.42*beat,'#ff632c99')
  if(macro){
    for(let i=0;i<80;i++){
      const a=i*51+t*.19, d=.3+.44*(.5+.5*sin(i*7+t*.52))
      const x=d*cos(a),y=d*sin(a)
      circle(g,x,y,.005+.004*cos(i*63),i%4?'#ffbf7394':'#afffffbc')
      if(i%7===0) circle(g,x,y,.036+.01*sin(a),'#ffb35a9a',.003)
    }
  }else{
    circle(g,.16,-.05,.21*beat,'#ff7634')
    circle(g,0,0,.89,'#dbfff5cc',.05)
  }
  for(let i=0;i<(traits.heart||0);i++) circle(g,-.34,.42-i*.7,.15,'#ff571f')
  if(traits.split){
    const x=1.48*cos(t*2),y=1.48*sin(t*2)
    circle(g,x,y,.24,mint,.05)
    circle(g,x,y,.14,gold)
  }
  g.restore()
}

export function preview(canvas,key,traits){
  const g=canvas.getContext('2d')
  g.translate(canvas.width/2,canvas.height/2)
  anatomy(g,70,1.45,key?{...traits,[key]:(traits[key]||0)+1}:traits)
}

function prey(g,c,t){
  const flicker=.5+.5*sin(t*4+c.phase)
  g.save()
  g.translate(c.x,c.y)
  g.rotate(c.angle)
  halo(g,0,0,36+flicker*6,'#ffb11199')
  if(pollen.naturalWidth){
    g.globalCompositeOperation='screen'
    g.rotate(t*.33)
    const r=17+1.5*flicker
    g.drawImage(pollen,-r,-r,r*2,r*2)
    g.restore()
    return
  }
  for(let i=0;i<9;i++){
    const a=t*.65+i*tau/9
    circle(g,cos(a)*12,sin(a)*12,2+1.5*sin(a*3+t*4),'#ffdc6b')
  }
  circle(g,0,0,10,gold)
  circle(g,0,0,7,'#fff6b0')
  circle(g,2,0,3,'#ffac24')
  g.restore()
}

function predator(g,h,t){
  g.save()
  g.translate(h.x,h.y)
  g.rotate(h.angle)
  if(h.stun) g.globalAlpha=.38
  const needle=h.type==='needle'
  if(needle && h.timer<.82 && !h.stun){
    line(g,0,0,350,0,'#ff392c3f',14)
    g.setLineDash([6,8])
    line(g,0,0,350,0,'#ffa889',2)
    g.setLineDash([])
  }
  const r=h.r
  g.scale(r*(needle?1.32:1),r*(needle?.73:1))
  halo(g,0,0,2,'#ff192474')
  if(parasite.naturalWidth){
    g.globalCompositeOperation='screen'
    if(needle){
      line(g,-.7,.3,-1.7,.5*sin(6*t),'#ff484b',.065)
      line(g,-.7,-.3,-1.7,-.5*sin(6*t),'#ff484b',.065)
      line(g,.52,0,1.47,0,'#ffcbc1',.1)
    }else g.rotate(t*.9+h.phase-h.angle)
    if(h.type==='matrix'){
      for(let j=0;j<20;j++){
        g.rotate(tau/20)
        g.beginPath()
        g.moveTo(.6,0)
        g.quadraticCurveTo(1.3,sin(j+t*3)*.52,1.56,cos(j+t*3)*.19)
        g.strokeStyle='#ff544e'
        g.lineWidth=.016
        g.stroke()
      }
    }
    g.drawImage(parasite,-1.34,-1.34,2.68,2.68)
    circle(g,0,0,.24+.025*sin(7*t),'#ff7162',.034)
    g.restore()
    return
  }
  const n=h.type==='matrix'?32:15
  g.beginPath()
  for(let i=0;i<n*2;i++){
    const a=i*PI/n
    const d=i%2?.77:1.16+.2*cos(i*81+t*4)
    g.lineTo(cos(a)*d,sin(a)*d)
  }
  g.closePath()
  g.fillStyle='#750c24'
  g.fill()
  g.strokeStyle=red
  g.lineWidth=.07
  g.stroke()
  circle(g,0,0,.75,'#fd3a46',.09)
  for(let i=0;i<n;i++){
    const a=i*tau/n+t*.5
    circle(g,.58*cos(a),.58*sin(a),.09+.04*sin(t*5+i),'#ff9576')
  }
  circle(g,.07,0,.38,'#ff422d')
  circle(g,.09,0,.21,'#21040e')
  if(needle) line(g,.52,0,1.47,0,'#ffcbc1',.1)
  g.restore()
}

const cellColors=['#78c4d2','#89ccaa','#9092ca','#d4c195']
function microbes(g,s,t,home){
  for(const f of s.food) circle(g,f.x,f.y,1.2,'#fcffe08c')
  for(const c of s.cells){
    if(c.gold && !home) continue
    const a=c.angle+sin(c.phase+t*4)*.18
    const size=2+c.size*5
    const tint=cellColors[Math.floor(c.tint*3.99)]
    g.save()
    g.translate(c.x,c.y)
    g.rotate(a)
    g.scale(size,size*(.4+c.tint*.56))
    g.globalAlpha=home?.19:.36
    circle(g,0,0,1,tint,.19)
    circle(g,.31,0,.45,tint)
    if(c.tint>.4) circle(g,-.5,0,.22,tint)
    if(c.speed>.43){
      g.beginPath()
      g.moveTo(-1,0)
      g.quadraticCurveTo(-1.7,sin(t*6+c.phase),-2.5,0)
      g.strokeStyle=tint
      g.lineWidth=.16
      g.stroke()
    }
    g.restore()
  }
}

function specimen(g,w,h,t,aim){
  const tall=w<=h
  const r=tall?Math.min(w*.285,h*(h<690?.132:.153)):Math.min(w*.184,h*.324)
  const x=w*(tall?.5:.716)+r*.032*sin(t*.71)
  const y=h*(tall?.288:.49)+r*.042*cos(t*.85)
  g.save()
  g.translate(x,y)
  const dial=r*1.25
  circle(g,0,0,dial,'#c7eadd38',1)
  for(let i=0;i<120;i++){
    const a=i*tau/120,d=dial+(i%5?4:10)
    line(g,cos(a)*dial,sin(a)*dial,cos(a)*d,sin(a)*d,'#c7eadd55')
  }
  for(let i=0;i<4;i++){
    g.rotate(PI/2)
    line(g,dial-6,0,dial+15,0,'#e6f4d0')
    line(g,dial,-6,dial,6,'#e6f4d0')
  }
  g.rotate(-.43+.23*sin(t*.27)+aim*.07)
  anatomy(g,r,t,{},true)
  g.restore()
}

export class Lens{
  constructor(canvas){
    this.canvas=canvas
    this.g=canvas.getContext('2d')
    this.effects=[]
    this.trail=[]
    this.aim=0
    this.resize()
  }
  resize(){
    this.trail=[]
    this.w=innerWidth
    this.h=innerHeight
    this.dpr=Math.min(2,devicePixelRatio)
    this.canvas.width=this.w*this.dpr
    this.canvas.height=this.h*this.dpr
    this.margin=Math.min(80,this.h*.16)
    this.zoom=Math.min(Math.sqrt(this.w*(this.h-this.margin*2))/1050,this.w/650,(this.h-2*this.margin)/450)
    this.width=this.w/this.zoom
    this.height=(this.h-this.margin*2)/this.zoom
  }
  effectsFor(events){
    for(const e of events){
      e.age=0
      this.effects.push(e)
    }
  }
  draw(s,dt,transition=0){
    const home=s.state==='idle'
    const g=this.g,w=this.w,h=this.h,t=reduced?0:s.time
    g.setTransform(this.dpr,0,0,this.dpr,0,0)
    g.clearRect(0,0,w,h)
    g.save()
    g.translate(0,this.margin)
    g.scale(this.zoom,this.zoom)
    if(!home){
      const colors=['#377c7026','#3a45ad48','#91244438','#9b6b2654','#b8322538','#c62c2945']
      halo(g,s.w*.48,s.h*.53,Math.max(s.w,s.h)*.7,colors[s.level])
      if(s.level===1 || s.level===3){
        for(let i=0;i<220;i++){
          const x=(i*.61803%1)*s.w, y=(i*.913123%1)*s.h
          const v=s.streamX(y),u=s.streamY(x)
          const f=((i*.785+t*.6)%1)-.5
          line(g,x+v*f,y+u*f,x+v*(f+.18),y+u*(f+.18),'#9ce0ff2b',1.3)
        }
      }
    }
    microbes(g,s,t,home)
    if(home){
      g.restore()
      specimen(g,w,h,t,this.aim)
      return
    }
    for(const c of s.cells) if(c.gold) prey(g,c,t)
    for(const a of s.rings) {
      circle(g,a.x,a.y,a.r,'#ff4c3640',16)
      circle(g,a.x,a.y,a.r,'#ff5538',3)
    }
    for(const hunter of s.hunters) predator(g,hunter,t)
    const p=s.player
    if(!reduced){
      for(const pt of this.trail){
        pt.age+=dt
        const a=pt.age/.55
        if(a>=1) continue
        circle(g,pt.x,pt.y,(1-a)*6,'#aaffee66',1.4)
      }
      this.trail=this.trail.filter(pt=>pt.age<.55)
      if(Math.hypot(p.vx,p.vy)>80 && this.trail.length<30){
        this.trail.push({x:p.x-30*cos(p.angle)+9*sin(t*34),y:p.y-30*sin(p.angle)+9*cos(t*34),age:0})
      }
    }
    g.save()
    g.translate(p.x,p.y)
    if(!s.delay && s.elapsed<3 && s.level===0){
      g.setLineDash([3,8])
      circle(g,0,0,s.range,'#a8ffe657',1.5)
      g.setLineDash([])
    }
    if(s.shield>0) circle(g,0,0,48+3*cos(t*15),'#efffffc4',2)
    if(s.elapsed<2.8){
      circle(g,0,0,56,mint,1)
      g.fillStyle=mint
      g.font='18px Plex'
      g.textAlign='center'
      g.fillText('VOUS',0,p.y<85?80:-67)
    }
    g.rotate(p.angle)
    if(transition){
      const u=1-transition/.68, lost=s.state==='lost'
      g.globalAlpha=1-u
      const color=lost?red:mint
      for(let j=0;j<90;j++){
        const angle=j*2.4, d=32+Math.sqrt(u)*((j*79)%260)
        circle(g,cos(angle)*d,sin(angle)*d,1+j%5,j%3?color:gold)
      }
      circle(g,0,0,40+u*360,color,2)
      if(!lost) g.globalAlpha=1
    }
    anatomy(g,42+5*s.count/s.goal,t,s.traits)
    g.restore()
    for(const e of this.effects){
      e.age+=dt
      const u=e.age/.63
      if(u>1) continue
      const color={meal:gold,hurt:red,prey:red}[e.kind]||mint
      g.globalAlpha=1-u
      if(e.kind==='hurt'){
        g.strokeStyle='#ff472dcc'
        g.lineWidth=28
        g.strokeRect(0,-this.margin/this.zoom,s.w,h/this.zoom)
      }
      if(e.kind==='pulse'){
        circle(g,e.x,e.y,e.radius*(1-(1-u)**4),mint,3)
        circle(g,e.x,e.y,e.radius*(1-(1-u)**3),'#bcfff233',16)
      } else {
        const d=(e.kind==='divide'?14:57)*Math.sqrt(u)
        circle(g,e.x,e.y,d,color,1.5)
        if(!reduced) for(let j=0;j<12;j++){
          const a=j*2.4, l=d*(.5+j*.06)
          circle(g,e.x+l*cos(a),e.y+l*sin(a),2.6,color)
        }
        if(e.combo>1){
          g.font='bold 22px Plex'
          g.fillStyle=gold
          g.fillText('×'+e.combo,e.x+20,e.y-25-40*u)
        }
      }
      g.globalAlpha=1
    }
    this.effects=this.effects.filter(e=>e.age<.63)
    g.restore()
  }
}
