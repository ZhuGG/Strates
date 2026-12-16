import {W,H,BAND,D,NX,NY,depth,clamp,tile,radius,hunter,builder,traits,regions,opens} from './life.mjs'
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


const slides=['lame','spirale','fievre'].map(name=>{
  const img=new Image()
  img.src=new URL('./assets/'+name+'.webp',import.meta.url)
  return img
})
const colors={heat:'#ff5629',light:'#ffdd78',gravity:'#9edaff',time:'#deb0ff',rift:'#ffe0a4',purge:'#ff4322',mutate:'#db9bff',chorus:'#ecff9b',hurt:red,reef:'#f7bafe'}
export const layers={normal:'Vivant',food:'Nutriments',air:'Oxygène',temp:'Température',glow:'Lumière',genes:'Lignées'}
export function scaleText(z){return '×'+Math.round(10**z).toLocaleString('fr-FR')}

// Radial chambers, nuclei, cilia and filaments are drawn at specimen scale.
// At colony scale simplified geometry keeps several thousand cells legible.
function organism(g,c,l,r,t,close=false){
  const [speed,size,photo,,bond,feel]=c.genes
  const p=hunter(c),sym=builder(c)
  const tone=l.color
  const phase=c.phase+t*.04
  g.save()
  g.globalCompositeOperation='screen'
  if(c.line===0 && close){
    anatomy(g,r,t,traits(c),true)
    g.restore()
    return
  }
  g.scale(r,r)
  if(p || c.line===0 || c.line===1){
    g.imageSmoothingQuality='medium'
    const src=p?parasite:c.line===0?image:pollen
    if(src.naturalWidth && (p||c.line===0||c.line===1)){
      const s=p?1.38:1.04
      g.drawImage(src,-s,-s,2*s,2*s)
      if(!close && c.line!==0){g.restore();return}
    }
  }
  if(!p && speed>.38){
    const n=close?Math.ceil(speed*6):1
    for(let i=0;i<n;i++){
      const v=sin(t*4+c.phase*.2+i*1.1)
      g.beginPath()
      g.moveTo(-.6,0)
      g.bezierCurveTo(-1.35,.8*v,-1.7,-v,-1.5-speed*1.3,1-(i+1)*2/(n+1)+v*.42)
      g.lineWidth=close?.018:.09
      g.strokeStyle=tone+'a6'
      g.stroke()
    }
  }
  if(!p && c.line!==0 && c.line!==1){
    const lobes=3+Math.round(bond*6)
    g.scale(1,.55+.4*size)
    g.beginPath()
    const n=close?100:24
    for(let i=0;i<n;i++){
      const a=i*tau/n, d=.91+.115*sin(a*lobes+phase)+.055*cos(a*3+phase)
      g.lineTo(cos(a)*d,sin(a)*d)
    }
    g.closePath()
    g.fillStyle=tone+'31'
    g.fill()
    g.lineWidth=close?.025:.104
    g.strokeStyle=tone
    g.stroke()
    if(close){
      for(let j=0;j<lobes;j++){
        g.save()
        g.rotate(tau*j/lobes)
        for(let side of [-1,1]){
          g.beginPath()
          g.moveTo(.23,0)
          g.bezierCurveTo(.36,side*.4,.66,side*.18,.9+.06*sin(phase+j),0)
          g.strokeStyle=tone+'9c';g.lineWidth=.014;g.stroke()
        }
        for(let k=0;k<8;k++) circle(g,.39+k*.066,.048*sin(phase*.6+k+j),.016+.009*sin(k*9),tone+'aa')
        g.restore()
      }
      for(let j=0;j<94;j++){
        const a=j*2.4, r=.14+.7*Math.sqrt((j*23%97)/97)
        const x=r*cos(a+t*.06), y=r*sin(a+t*.06)
        circle(g,x,y,.007+.015*(.5+.5*cos(j*71)),j%7?tone+'7a':gold)
      }
      halo(g,.05,0,.54,tone+'76')
    }
    if(size>.75) circle(g,0,0,1.08,tone,.054)
    for(let i=0;i<lobes;i++){
      const a=i*tau/lobes
      circle(g,.69*cos(a),.69*sin(a),.115+.07*photo,tone+'ad',close?.035:0)
      if(sym) line(g,.12*cos(a),.12*sin(a),1.25*cos(a),1.25*sin(a),tone+'aa',.047)
    }
    circle(g,.05,0,.32+.04*sin(phase),(photo>.72?gold:tone)+(close?'a6':'ff'))
    circle(g,.13,-.08,.12,'#fff9d6')
  }
  if(close){
    const n=25+Math.floor(feel*57)
    for(let i=0;i<n;i++){
      const a=tau*i/n, ll=1.09+.18*feel+.13*sin(i*74)
      const b=a+.07*sin(5*t+i*.38)
      const x=ll*cos(b),y=ll*sin(b)
      line(g,.88*cos(a),.88*sin(a),x,y,tone+'ad',.009)
      if(i%4===0) circle(g,x,y,.022,tone)
      const u=a+t*.18, f=.28+.38*(.5+.5*sin(i*38+phase*.6))
      circle(g,cos(u)*f,sin(u)*f,.025+.016*sin(i*8),i%4?tone:gold,.009)
    }
    if(speed>.8) circle(g,0,0,1.2,tone+'50',.018)
    halo(g,0,0,1.28,tone+'45')
  }
  g.restore()
}
export function portrait(canvas,c,l,t=0){
  const g=canvas.getContext('2d')
  g.clearRect(0,0,canvas.width,canvas.height)
  g.save()
  g.translate(canvas.width*.53,canvas.height*.5)
  g.rotate(-.43)
  organism(g,c,l,Math.min(canvas.width,canvas.height)*.353,t,true)
  g.restore()
}

function mineral(g,f,t){
  g.save()
  g.translate(f.x,f.y)
  const size=clamp((t-f.born)*.08,.16,1)
  g.scale(size,size)
  halo(g,0,0,70,'#c38ffa39')
  for(let i=0;i<17;i++){
    const a=2.4*i,r=12+(i*37%32)
    const x=r*cos(a),y=r*sin(a)
    line(g,0,0,x,y,'#b2bafb87',1.8)
    circle(g,x,y,5+i%5,'#cbb6ed97',1.1)
    circle(g,x,y,3,'#ecddfe8c')
  }
  g.restore()
}
function barrier(g,s,n,px){
  const y=BAND*n
  g.save()
  g.translate(0,y)
  for(let i=0;i<240;i++){
    const x=i*6
    if(opens(s,x,y-1,x,y+1)) continue
    const a=8+14*(.5+.5*sin(i*.27+n))+9*cos(i*63)
    line(g,x,-a,x,a*.82,'#1b302e',7)
    line(g,x,-a,x,-a+5,'#86b4a577',5)
    circle(g,x,cos(i*13)*a*.6,3+i%5,'#a4cdb64a',1)
  }
  for(const x of s.gates[n-1]){
    halo(g,x,0,100,'#82fae33d')
    for(let i=-1;i<=1;i+=2){
      line(g,x-9,i*21,x,i*31,mint,1.8*px)
      line(g,x+9,i*21,x,i*31,mint,1.8*px)
    }
  }
  g.restore()
}

export class Lens{
  constructor(canvas){
    this.canvas=canvas
    this.g=canvas.getContext('2d')
    this.aim=0
    this.layer='normal'
    this.effects=[]
    this.field=document.createElement('canvas')
    this.field.width=NX
    this.field.height=NY
    this.fieldContext=this.field.getContext('2d')
    this.reset()
    this.resize()
  }
  reset(){
    this.x=this.tx=W/2
    this.y=this.ty=BAND/2
    this.z=this.tz=1.12
    this.follow=0
    this.effects=[]
    this.lastField=''
  }
  resize(){
    this.w=innerWidth;this.h=innerHeight
    this.dpr=Math.min(devicePixelRatio,1.6)
    this.canvas.width=this.w*this.dpr
    this.canvas.height=this.h*this.dpr
    this.s=this.scale(this.z)
  }
  scale(z){
    const full=Math.min(this.w/W,Math.max(120,this.h-166)/H)
    const band=Math.max(this.w/W,(this.h-100)/BAND)
    return z<1?full*(band/full)**z:band*3**(z-1)
  }
  get overview(){return clamp(1-this.z/.68,0,1)}
  get cx(){return this.w*.5-this.overview*(this.w<700?this.w*.21:80)}
  get cy(){return this.h*(.478+this.overview*.04)}
  screen(p){return {x:(p.x-this.x)*this.s+this.cx,y:(p.y-this.y)*this.s+this.cy}}
  world(x,y){return {x:(x-this.cx)/this.s+this.x,y:(y-this.cy)/this.s+this.y}}
  go(x,y,z=this.tz){
    this.tz=clamp(z,0,4)
    this.tx=clamp(x,0,W)
    this.ty=clamp(y,0,H)
    if(this.tz<.05){this.tx=W/2;this.ty=H/2}
  }
  zoom(amount,x=this.w/2,y=this.cy){
    const focus=this.world(x,y)
    const z=clamp(this.tz+amount,0,4)
    this.go(focus.x-(x-this.w/2)/this.scale(z),focus.y-(y-this.cy)/this.scale(z),z)
  }
  camera(s,dt,alpha){
    const p=s.host || s.index.get(this.follow)
    if(p){
      const offset=s.host?0:(this.w>780?115:0)/this.scale(this.tz)
      this.tx=p.px+(p.x-p.px)*alpha+offset
      this.ty=p.py+(p.y-p.py)*alpha+(this.w<=780 && !s.host?(this.tz>3?22:this.h*.23)/this.scale(this.tz):0)
    }
    const a=reduced?1:1-Math.exp(-dt*(p?15+this.z*4:10))
    this.z+=(this.tz-this.z)*a
    this.s=this.scale(this.z)
    const edge=Math.min(W/2,this.w*.37/this.s)
    const end=Math.min(H/2,this.h*.28/this.s)
    this.x+=(clamp(this.tx,edge,W-edge)-this.x)*a
    this.y+=(clamp(this.ty,end,H-end)-this.y)*a
  }
  title(t){
    const {g,dpr,w,h}=this
    g.setTransform(dpr,0,0,dpr,0,0)
    g.clearRect(0,0,w,h)
    if(reduced)t=0
    for(let i=0;i<280;i++){
      const x=((i*.618+t*.004*(1+i%3))%1)*w,y=((i*.3377+t*.006)%1)*h
      circle(g,x,y,1+i%4,'#bcfff22d',.7)
      circle(g,x+.5,y,.8,'#ffe59766')
    }
    specimen(g,w,h,t,this.aim)
  }
  chemical(s){
    const key=this.layer+Math.floor(s.tick/3)
    if(key!==this.lastField){
      const ctx=this.fieldContext
      this.lastField=key
      ctx.clearRect(0,0,NX,NY)
      for(let i=0;i<NX*NY;i++){
        let v=s[this.layer][i]
        if(this.layer==='temp') v=(v-8)/42
        ctx.fillStyle='hsla('+clamp(235-v*205,0,230)+',84%,48%,.40)'
        ctx.fillRect(i%NX,Math.floor(i/NX),1,1)
      }
    }
    this.g.drawImage(this.field,0,0,W,H)
  }  draw(s,dt,alpha,selected,aim){
    this.camera(s,dt,alpha)
    const {g,dpr,w,h}=this, px=1/this.s
    const t=reduced?0:s.time+alpha*.1
    g.setTransform(dpr,0,0,dpr,0,0)
    g.fillStyle='#020b0b'
    g.fillRect(0,0,w,h)
    g.save()
    g.translate(this.cx,this.cy)
    g.scale(this.s,this.s)
    g.translate(-this.x,-this.y)
    const tl=this.world(-60,-60),br=this.world(w+60,h+60)
    const visible=(c,r=0)=>c.x>=tl.x-r&&c.x<=br.x+r&&c.y>=tl.y-r&&c.y<=br.y+r
    for(let n=depth(tl.y);n<=depth(br.y);n++){
      const y=BAND*n,bg=slides[Math.floor(n/2)],tone=regions[n][3]
      g.fillStyle='#031010'
      g.fillRect(0,y,W,BAND)
      g.globalAlpha=.55
      if(bg.naturalWidth) g.drawImage(bg,0,y,W,BAND)
      g.globalAlpha=1
      g.fillStyle=tone+'0e'
      g.fillRect(0,y,W,BAND)
      for(let j=0;j<9;j++){
        const x=75+(j*797+231*n)%1290,py=y+110+(j*571+117*n)%620
        halo(g,x,py,270,tone+'0d')
      }
    }
    if(!['genes','normal'].includes(this.layer)) this.chemical(s)
    for(const f of s.zones){
      if(!visible(f,f.r)) continue
      const color=colors[f.type],a=Math.min(1,(f.end-s.time)/3)
      g.globalAlpha=a
      halo(g,f.x,f.y,f.r,color+'61')
      circle(g,f.x,f.y,f.r,color+'6e',px)
      for(let i=0;i<42;i++){
        const u=(i*.618+t*.25)%1,ang=i*11+t*(f.type==='gravity'?1:0)
        const r=f.r*(f.type==='gravity'?1-u:u)
        circle(g,f.x+r*cos(ang),f.y+r*sin(ang),1.3+sin(i),color+'a6')
      }
      circle(g,f.x,f.y,9+sin(4*t),color)
      circle(g,f.x,f.y,14,color,1.3*px)
      g.globalAlpha=1
    }
    for(let n=1;n<6;n++) if(n*BAND>tl.y && n*BAND<br.y) barrier(g,s,n,px)
    for(const f of s.reefs) if(visible(f,70)) mineral(g,f,s.time)
    for(const f of s.grains){
      if(!visible(f))continue
      const x=(f.px??f.x)*(1-alpha)+f.x*alpha,y=(f.py??f.y)*(1-alpha)+f.y*alpha
      const r=s.body?7:4
      halo(g,x,y,r*3.1,'#ffb52998')
      circle(g,x,y,r,gold)
      circle(g,x,y,r*.54,'#fffada')
      if(s.body) circle(g,x,y,r*1.56,'#ffda6487',px)
    }
    for(const c of s.cells){
      if(!visible(c) || !c.link || this.s<.4) continue
      const b=s.index.get(c.link)
      if(!b || Math.abs(c.x-b.x)>93 || Math.abs(c.y-b.y)>93) continue
      line(g,c.x,c.y,b.x,b.y,'#dab8f270',Math.min(1.45,3*px))
    }
    const special=s.body||selected
    const drawCell=c=>{
      const x=c.px+(c.x-c.px)*alpha,y=c.py+(c.y-c.py)*alpha
      const l=s.lines[c.line],r=radius(c),real=r*this.s
      const focus=s.tracked===c.line && (selected || this.layer==='genes' || this.follow)
      if((this.layer==='genes' && real<25 && c.id!==special)||real<4){
        circle(g,x,y,Math.max(1.05*px,r*.68),l.color)
      }else{
        g.save()
        g.translate(x,y)
        const a=c.pose??c.angle
        const diff=c.angle-a
        c.pose=a+Math.atan2(sin(diff),cos(diff))*Math.min(1,dt*11)
        g.rotate(c.pose)
        if(c.stun) g.globalAlpha=.45
        else if(s.body && c.id!==s.body && !hunter(c)) g.globalAlpha=.54
        organism(g,c,l,r,t,real>31)
        g.restore()
      }
      if(c.charge>0) halo(g,x,y,r*(2.5+.85*sin(c.phase)),'#c7ff63ba')
      if(focus && !s.body) circle(g,x,y,r+3.5*px,l.color+'c0',px)
      if(c.id===special){
        if(c.id===s.body){
          halo(g,x,y,r*2.1,'#adfff94e')
          if(!c.cool){
            g.setLineDash([3*px,9*px])
            circle(g,x,y,172+c.genes[5]*58,'#bafff762',px)
            g.setLineDash([])
          }
        }
        const ring=r+10*px
        circle(g,x,y,ring,c.protect>0?'#fffbd9':mint,1.5*px)
        for(let i=0;i<4;i++){
          const a=i*PI/2
          line(g,x+cos(a)*(ring-4*px),y+sin(a)*(ring-4*px),x+cos(a)*(ring+7*px),y+sin(a)*(ring+7*px),mint,1.6*px)
        }
      }
    }
    for(const c of s.cells) if(visible(c,28) && c.id!==special) drawCell(c)
    const c=s.index.get(special)
    if(c && !s.host && this.z>2.65){
      g.fillStyle='rgba(2,13,15,'+Math.min(.78,(this.z-2.65)*.75)+')'
      g.fillRect(tl.x,tl.y,br.x-tl.x,br.y-tl.y)
    }
    if(c){
      drawCell(c)
      if(this.z>=3.33 && !s.host){
        const r=radius(c),u=c.px+(c.x-c.px)*alpha,v=c.py+(c.y-c.py)*alpha
        const large=w>780
        g.font=(12*px)+'px Plex'
        const points=[['Noyau',0,0,.58,-.38],['Membrane',-.78,.13,-.94,.76],['Cils',-.65,-.78,-.96,-1.06]]
        for(const [text,x,y,tx,ty] of points){
          const xx=u+x*r,yy=v+y*r
          const bx=clamp(u+tx*r,this.x-(w/2-70)*px,this.x+(w/2-70)*px)
          const by=clamp(v+ty*r,this.y-(this.cy-85)*px,this.y+(h-this.cy-(large?164:204))*px)
          line(g,xx,yy,bx,by,'#d4fff8c7',px)
          circle(g,xx,yy,2.4*px,mint)
          const strip=g.measureText(text).width+14*px
          g.fillStyle='#061413ed'
          g.fillRect(bx-strip/2,by-11*px,strip,21*px)
          g.fillStyle=mint
          g.textAlign='center'
          g.fillText(text,bx,by+4*px)
        }
      }
    }
    for(const e of this.effects){
      e.age+=dt
      const u=e.age/(e.type==='pulse'?.59:1)
      if(u>1 || !visible(e,300)) continue
      const color=colors[e.type]||mint
      const r=e.radius||({division:31,death:17,meal:23,chorus:315}[e.type]??126)
      g.globalAlpha=1-u
      circle(g,e.x,e.y,r*(1-(1-u)**3),color,px*1.6)
      if(!reduced && e.type!=='death')for(let j=0;j<12;j++){
        const a=j*2.4, d=r*u*(1+j*.035)
        circle(g,e.x+d*cos(a),e.y+d*sin(a),1.8*px,color)
      }
      g.globalAlpha=1
    }
    this.effects=this.effects.filter(e=>e.age<1)
    if(aim && !s.host && aim.r){
      circle(g,aim.x,aim.y,aim.r,colors[aim.type]||mint,px)
      circle(g,aim.x,aim.y,aim.r,(colors[aim.type]||mint)+'19')
    }
    g.restore()
    if(this.z>=.69 && !['genes','normal'].includes(this.layer)){
      const sample=aim||{x:this.x,y:this.y}
      const i=tile(sample.x,sample.y), q=this.screen(sample)
      const value=this.layer==='temp'?s.temp[i].toFixed(1)+' °C':Math.round(s[this.layer][i]*100)+' %'
      const bx=clamp(q.x+22,10,w-160), by=clamp(q.y-56,64,h-100)
      circle(g,q.x,q.y,9,mint,1)
      line(g,q.x-14,q.y,q.x+14,q.y,mint,1)
      line(g,q.x,q.y-14,q.x,q.y+14,mint,1)
      g.fillStyle='#061413ed'
      g.fillRect(bx,by,148,46)
      g.font='12px Plex'
      g.textAlign='left'
      g.fillStyle=mint
      g.fillText(layers[this.layer]+' · '+value,bx+7,by+17)
      g.fillStyle='#effcea'
      g.fillText('Flux '+Math.round(Math.hypot(s.vx[i],s.vy[i]))+' µm/s',bx+7,by+34)
    }
    if(this.z<.69){
      g.font='12px Plex'
      g.textAlign='left'
      for(let i=0;i<6;i++){
        const p=this.screen({x:W,y:(i+.5)*BAND})
        const left=Math.min(p.x+14,w-153)
        g.fillStyle='#061413ed'
        g.fillRect(left-5,p.y-21,156,40)
        g.fillStyle=regions[i][3]
        g.fillText('0'+(i+1)+'   '+s.counts[i],left,p.y-4)
        g.fillStyle='#f6f2de'
        g.fillText(regions[i][0],left,p.y+14)
      }
    }
  }
}
