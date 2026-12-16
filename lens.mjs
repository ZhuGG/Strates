import {W,H,BAND,D,NX,NY,depth,clamp,tile,radius,hunter,builder,traits,regions,opens,mutations,expressed,tideAt,frond} from './life.mjs'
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


function texture(name){
  const img=new Image()
  img.src=new URL('./assets/'+name+'.webp',import.meta.url)
  return img
}
const sprites=[image,pollen,parasite,...['tisseuse','nacree','mousse'].map(texture)]
export const slides=['lagune','jardin','spirale','sediment','prisme','fievre'].map(texture)
const colors={phyto:'#b6ff78',heat:'#ff5629',light:'#ffdd78',gravity:'#9edaff',time:'#deb0ff',rift:'#ffe0a4',purge:'#ff4322',mutate:'#db9bff',chorus:'#ecff9b',hurt:red,reef:'#f7bafe'}
export const layers={normal:'Vivant',phyto:'Phyto',spores:'Spores',food:'Nutriments',air:'Oxygène',temp:'Température',glow:'Lumière',flow:'Courants',genes:'Lignées'}
// Domain, colour stops, units and a short interpretation for the layer tray.
export const scales={
  phyto:[0,1,'#101528','#167351','#cbff5c','%','Tapis fixés · la densité augmente vers le jaune.'],
  spores:[0,.5,'#160d32','#803495','#ffcbf0','%','Spores mobiles · les courants transportent les foyers.'],
  food:[0,1.5,'#100d24','#a9572d','#ffe77b','%','Nutriments dissous · alimente les colonies.'],
  air:[0,1,'#6e173c','#17396a','#5cfff7','%','Oxygène · les poches roses épuisent les cellules.'],
  temp:[8,48,'#2252e4','#812c50','#ffbd41','°C','Température · le stress thermique commence à 35 °C.'],
  glow:[0,2,'#0e122d','#78538d','#fff8a5','%','Éclairement · dépasse 100 % près des sources.'],
  flow:[0,100,'#131630','#156195','#9cffff','µm/s','Vitesse de l’eau · les flèches indiquent la dérive.']
}
export const reading=(k,v)=>Math.round(v*(scales[k][5]==='%'?100:1))+' '+scales[k][5]
function sampleAt(s,k,i){return k==='flow'?Math.hypot(s.vx[i],s.vy[i]):s[k][i]}
const ramps={}
for(const [k,scale] of Object.entries(scales)){
  const stops=scale.slice(2,5).map(hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16)))
  ramps[k]=Array.from({length:101},(_,n)=>{
    const a=n<50?0:1,u=n/50-a
    return 'rgb('+stops[a].map((v,j)=>Math.round(v*(1-u)+stops[a+1][j]*u)).join(',')+')'
  })
}
export function scaleText(z){return '×'+Math.round(10**z).toLocaleString('fr-FR')}

// Appendages are anchored to the swimming axis, independently of the
// rotating inner chambers. Low magnifications keep the same silhouette.
function organs(g,l,t,close){
  const has=k=>expressed(l,k)
  const w=close?.025:.095
  const curve=(x,y,b,c,d,e,f,h,col,width=w)=>{
    g.beginPath();g.moveTo(x,y);g.bezierCurveTo(b,c,d,e,f,h)
    g.lineWidth=width;g.strokeStyle=col;g.stroke()
  }
  g.lineCap='round'
  if(has(1)) for(let j=0;j<8;j++){
    const a=j*PI/4
    g.beginPath();g.arc(0,0,1.14,a,a+.72)
    g.lineWidth=.11;g.strokeStyle='#ddfffdc9';g.stroke()
  }
  if(has(2)) for(let j=0;j<9;j++){
    const a=j*tau/9+t*.17
    g.beginPath();g.ellipse(.89*cos(a),.89*sin(a),.086,.21,a,0,tau)
    g.fillStyle='#ffdc45';g.fill()
  }
  for(const s of [-1,1]){
    const breath=.11*sin(t*3)
    if(has(0)) for(let i=0;i<3;i++){
      const v=.65*sin(t*5-i*.84)
      curve(-.54,s*.2,-1.62,s*(.42+v),-1.9,s*(.4-v),-3.1+i*.36,s*(.19+v*.63+i*.21),'#89e9ff')
    }
    if(has(3)){
      const jaw=s*(.25+breath)
      curve(.7,s*.48,1.2,s*.73,1.59,jaw,1.49,jaw*.43,'#ff5537',.17)
      for(let j=0;j<4;j++) line(g,.91+j*.13,s*(.49-j*.05),1.01+j*.12,s*(.28-j*.04),'#ffe2ce',w)
    }
    if(has(4)) for(let j=0;j<3;j++){
      const a=s*(1.9+j*.35)+breath
      const x=1.38*cos(a),y=1.38*sin(a)
      line(g,x*.53,y*.53,x,y,'#ecc0ff',w)
      circle(g,x,y,.127,'#f1bdff',.065)
    }
    if(has(5)){
      curve(.52,s*.46,.89,s*.72,.87,s*1.6,1.92,s*(1.3+breath),'#6bffbf')
      circle(g,1.92,s*(1.3+breath),.105,'#77ffc7')
    }
    if(has(6)) for(let j=0;j<6;j++){
      const x=.29-j*.13
      curve(x,s*.67,x+.25,s*1.21,x-.33,s*1.54,x-.47,s*(1.25+breath),'#58daff',w*1.27)
    }
    if(has(7)) for(let j=0;j<7;j++){
      const a=s*(.28+j*.4)
      line(g,.76*cos(a),.76*sin(a),1.28*cos(a),1.28*sin(a),'#ff8237',.075)
      circle(g,1.25*cos(a),1.25*sin(a),.073,'#ffb465')
    }
    if(has(9)) for(let j=0;j<6;j++){
      const y=s*(.04+j*.083)
      curve(.72,y,1.04,y,1.1,y*1.45,1.27+breath,y*1.47,'#9bff54',w)
    }
    if(has(10)){
      g.beginPath();g.moveTo(.4,s*.51)
      g.bezierCurveTo(-.52,s*2.35,-1.39,s*(1.25+breath),-1.9,s*1.63)
      g.quadraticCurveTo(-1,s*.14,.4,s*.51)
      g.fillStyle='#d465ff66';g.fill();g.strokeStyle='#eda4ff';g.lineWidth=w;g.stroke()
      for(let j=0;j<7;j++) line(g,0,s*.56,-.44-.144*j,s*(1.31+breath),'#f4cbff8f',w*.55)
    }
    if(has(11)){
      circle(g,-.45,s*.45,.45,'#ffb3a966')
      circle(g,-.45,s*.45,.45,'#ffe7df',w*1.3)
      circle(g,-.31,s*.44,.14,'#fff7dd')
    }
  }
  if(has(8)){
    const x=1+.18*sin(t*2)
    curve(.2,-.55,.33,-2.14,1.1,-2.18,x,-1.58,'#bbee91',w)
    halo(g,x,-1.58,1.37,'#bcff32d4')
    circle(g,x,-1.58,.22,'#edff89')
  }
}
function organism(g,c,l,r,t,close=false){
  const id=l.form??c.line, src=sprites[id], phase=c.phase+t*.04
  g.save()
  g.globalCompositeOperation='screen'
  if(id===0 && close) anatomy(g,r,t,traits(c),true)
  g.scale(r,r)
  if(id!==0 || !close){
    const s=[1.05,1.1,1.36,1.45,1.38,1.32][id]
    g.save()
    if(id===3 || id===5) g.rotate(.22*sin(phase*.4))
    if(src?.naturalWidth) g.drawImage(src,-s,-s,2*s,2*s)
    else circle(g,0,0,.85,l.color)
    g.restore()
    if(close){
      const n=28+Math.floor(c.genes[5]*37)
      for(let i=0;i<n;i++){
        const a=tau*i/n, d=.24+.57*(.5+.5*sin(i*38+phase*.6))
        const b=a+t*.18
        circle(g,cos(b)*d,sin(b)*d,.017+.009*sin(i*8),i%4?l.color:gold,.009)
        if(id===4 || id===2 || id===0){
          const q=a+.13*sin(t*4+i*.44)
          line(g,.84*cos(a),.66*sin(a),1.18*cos(q),.91*sin(q),l.color+'a1',.012)
        }
      }
      halo(g,0,0,1.21,l.color+'33')
    }
    if((id===0||id===4||id===2) && !expressed(l,0)){
      const v=sin(t*4+phase)
      g.beginPath();g.moveTo(-.68,0)
      g.bezierCurveTo(-1.35,.8*v,-1.79,-v,-1.86-c.genes[0]*.74,v*.39)
      g.lineWidth=close?.026:.074;g.strokeStyle=l.color+'a6';g.stroke()
    }
  }
  if(l.mods) organs(g,l,t+phase*.1,close)
  g.restore()
}
export function portrait(canvas,c,l,t=0){
  const g=canvas.getContext('2d')
  g.clearRect(0,0,canvas.width,canvas.height)
  g.save()
  g.translate(canvas.width*.54,canvas.height*(expressed(l,8)?.60:.5))
  g.rotate(l.mods?-.12:-.43)
  organism(g,c,l,Math.min(canvas.width,canvas.height)*(l.mods?.262:.347),t,true)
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
function water(g,s,n,t,px,tl,br){
  const y=BAND*n,tone=regions[n][3]
  if(px>2.5) return
  // Rising vesicles and suspended matter cross the focal plane at different speeds.
  for(let k=0;k<117;k++){
    const u=(k*.618+t*(.006+.002*(k%5)))%1
    const a=18+(k*359.7+n*191)%1400+11*cos(k+u*8)
    const b=y+BAND*(1-u)
    if(a<tl.x || b<tl.y || a>br.x || b>br.y) continue
    const size=k%8?.68+k%3*.45:2+k%7
    circle(g,a,b,size,tone+'47',.55)
    circle(g,a-size*.34,b-size*.44,size*.22,'#cdfbff99')
  }
}
function garden(g,s,t,px,tl,br){
  const start=Math.max(0,Math.floor(tl.y/D)-2), end=Math.min(NY,Math.ceil(br.y/D)+2)
  const left=Math.max(0,Math.floor(tl.x/D)-2),right=Math.min(NX,Math.ceil(br.x/D)+2)
  g.save()
  g.globalCompositeOperation='screen'
  for(let row=start;row<end;row++){
    const z=depth(row*D)
    for(let col=left;col<right;col++){
      const i=row*NX+col, b=s.phyto[i],sp=s.spores[i]
      if(b<.06 && sp<.035) continue
      const x=(col+.5)*D+10*sin(i*463),y=(row+.5)*D+9*cos(i*15)
      if(sp>.035 && px<2) for(let j=0;j<Math.ceil(sp*7);j++){
        const a=t*.9+i*15+j*57
        circle(g,x+14*cos(a)+s.vx[i]*.16,y+17*sin(a)+s.vy[i]*.16,1.35,'#cfff74b0')
      }
      if(b<.06) continue
      g.globalAlpha=Math.min(.76,b*(.94+.28*cos(i*83)))
      if(px>2.5){circle(g,x,y,23,'#99ec58ab');continue}
      const lime=z===1?'#ccfc5a':z>2?'#eec451':'#6dff88'
      halo(g,x,y,18+b*42,lime+'52')
      if(b>=frond){
        const d=z===1?1:-1
        for(let k=0;k<(b>.46 && i%4===0?3:2);k++){
          const length=(23+18*cos(i*192+k*42)+51*b)
          const swing=sin(t*1.45+i+k)*.15+s.vx[i]*.009+.31*cos(i*15)
          const v=d*length, u=length*((k-.95)*.49+swing)
          g.beginPath();g.moveTo(x,y)
          g.quadraticCurveTo(x+u*.36+5,y+v*.78,x+u,y+v)
          g.strokeStyle=lime+'ab';g.lineWidth=.85+b;g.stroke()
          const leaves=px>1.7?3:4+i%4
          for(let a=1;a<=leaves;a++){
            const l=a/leaves
            const ax=x+(u*.72+10)*l*(1-l)+u*l*l,ay=y+v*l*(1.56-.56*l)
            const side=a%2?1:-1
            g.beginPath()
            g.ellipse(ax+side*2,ay,1+b*1.6,i%5?2+5*b:1+b*2,side*.83+swing,0,tau)
            g.fillStyle=lime+(a%2?'7e':'bc');g.fill()
            if(px<.65){g.strokeStyle=lime;g.lineWidth=.36;g.stroke();circle(g,ax,ay,1,lime)}
          }
        }
      }
      g.globalAlpha=1
    }
  }
  g.restore()
}
function barrier(g,s,n,px,t){
  const y=BAND*n, a=regions[n-1][3],b=regions[n][3]
  g.save()
  g.translate(0,y)
  const bed=g.createLinearGradient(0,-24,0,24)
  for(const [v,col] of [[0,a+'a3'],[.21,a+'40'],[.5,'#02080c'],[.8,b+'45'],[1,b+'a0']]) bed.addColorStop(v,col)
  const height=x=>16+6*sin(x*.034+n)+4*cos(x*.075)+2*sin(t*.4+x*.02)
  for(let i=0;i<240;i++){
    const x=i*6,u=height(x),v=height(x+6)
    if(opens(s,x+3,y-1,x+3,y+1)) continue
    g.fillStyle='#061216'
    g.fillRect(x,-u,6.4,2*u)
    g.fillStyle=bed;g.fillRect(x,-u,6.4,2*u)
    line(g,x,-u,x+6,-v,a+'c9',1.65)
    line(g,x,u,x+6,v,b+'c9',1.65)
    if(i%2===0){
      const offset=cos(i*13)*u*.5
      circle(g,x+3,offset,3+i%5,(i%4?a:b)+'88',1)
      circle(g,x+1,offset-2,1.6,(i%4?a:b)+'ad')
    }
    if(i%5===0) line(g,x,-u,x+8,-u-9-9*sin(i),a+'88',1)
  }
  const flux=tideAt(s.time), dir=flux>=0?1:-1
  for(const x of s.gates[n-1]){
    halo(g,x,0,125,dir>0?'#abff7a56':'#ffb4515c')
    for(let j=0;j<52;j++){
      const v=dir*(((t*.5+j*.618)%1)*168-84), u=x+84*sin(j*915)+6*cos(v*.06)
      line(g,u,v,u,v-dir*(3+11*Math.abs(flux)),dir>0?'#c3ff7494':'#ffcc6bb4',1.6)
    }
    for(let i=-1;i<=1;i++){
      line(g,x-9,i*21,x,i*21+dir*9,mint,1.75*px)
      line(g,x+9,i*21,x,i*21+dir*9,mint,1.75*px)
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
    this.opacity=.72
    this.split=.5
    this.reset()
    this.resize()
  }
  reset(){
    this.x=this.tx=W/2
    this.y=this.ty=BAND/2
    this.z=this.tz=1.01
    this.follow=0
    this.effects=[]
    this.fields={}
    this.compare=null
    this.probe=null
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
      this.ty=p.py+(p.y-p.py)*alpha+(!s.host?(this.tz>3?20:this.w<=780?this.h*.23:0)/this.scale(this.tz):0)
    }
    const a=reduced?1:1-Math.exp(-dt*(p?15+this.z*4:10))
    this.z+=(this.tz-this.z)*a
    this.s=this.scale(this.z)
    if(p && !s.host && this.z>3){
      // Fit the whole specimen, including long acquired appendages.
      const fit=Math.min(this.h-266,this.w-(this.w>780?465:81))*.5
      const peak=Math.max(2,fit/((s.lines[p.line].mods?2.16:1.55)*radius(p)))
      this.s+=(Math.min(this.s,peak)-this.s)*clamp((this.z-3)*2,0,1)
      this.tx=p.px+(p.x-p.px)*alpha+(this.w>780?143:0)/this.s
      this.ty=p.py+(p.y-p.py)*alpha+23/this.s
    }
    const edge=Math.min(W/2,this.w*.37/this.s)
    const end=Math.min(H/2,this.h*.28/this.s)
    const followDetail=p&&!s.host&&this.z>3
    this.x+=((followDetail?this.tx:clamp(this.tx,edge,W-edge))-this.x)*a
    this.y+=((followDetail?this.ty:clamp(this.ty,end,H-end))-this.y)*a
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
  chemical(s,k,tl,br,px,t,right){
    const edge=this.world(this.w*this.split,0).x
    const g=this.g
    g.save()
    if(this.compare){
      g.beginPath();g.rect(right?edge:tl.x,tl.y,right?br.x-edge:edge-tl.x,br.y-tl.y);g.clip()
    }
    if(!this.fields[k]){
      const canvas=document.createElement('canvas')
      canvas.width=NX;canvas.height=NY
      this.fields[k]={canvas,ctx:canvas.getContext('2d')}
    }
    const field=this.fields[k],frame=Math.floor(s.tick/3)
    if(field.frame!==frame){
      field.frame=frame
      const [low,high]=scales[k]
      for(let i=0;i<NX*NY;i++){
        const level=clamp(Math.round(100*(sampleAt(s,k,i)-low)/(high-low)),0,100)
        field.ctx.fillStyle=ramps[k][level]
        field.ctx.fillRect(i%NX,Math.floor(i/NX),1,1)
      }
    }
    g.globalAlpha=this.opacity
    g.drawImage(field.canvas,0,0,W,H)
    g.globalAlpha=1
    if(k==='flow' && px<2.6){
      for(let i=0;i<NX*NY;i++){
        const x=(i%NX+.5)*D,y=(Math.floor(i/NX)+.5)*D
        if(x<tl.x || x>br.x || y<tl.y || y>br.y) continue
        const v=sampleAt(s,k,i)
        if(v<1) continue
        const a=Math.atan2(s.vy[i],s.vx[i]),dx=cos(a),dy=sin(a)
        const r=Math.min(16,6+v*.14),u=((t*(.55+v*.013)+i*.61)%1-.5)*8
        const xx=x+dx*(r+u),yy=y+dy*(r+u)
        line(g,x+dx*(u-r),y+dy*(u-r),xx,yy,'#e1ffffbd',1.25)
        for(const d of [-1,1])line(g,xx,yy,xx-dx*5+dy*d*4,yy-dy*5-dx*d*4,'#edffff',1.4)
      }
    }
    g.restore()
  }
  draw(s,dt,alpha,selected,aim){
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
      const y=BAND*n,bg=slides[n],tone=regions[n][3]
      g.fillStyle='#031010'
      g.fillRect(0,y,W,BAND)
      g.globalAlpha=.91
      if(bg.naturalWidth) g.drawImage(bg,0,y,W,BAND)
      g.globalAlpha=1
      g.fillStyle=tone+'08'
      g.fillRect(0,y,W,BAND)
      water(g,s,n,t,px,tl,br)
      for(let j=0;j<9;j++){
        const x=75+(j*797+231*n)%1290,py=y+110+(j*571+117*n)%620
        halo(g,x,py,270,tone+'0d')
      }
    }
    garden(g,s,t,px,tl,br)
    const overlay=!!scales[this.layer]
    if(overlay){
      this.chemical(s,this.layer,tl,br,px,t,false)
      if(this.compare) this.chemical(s,this.compare,tl,br,px,t,true)
    }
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
    for(let n=1;n<6;n++) if(n*BAND>tl.y && n*BAND<br.y) barrier(g,s,n,px,t)
    for(const f of s.reefs) if(visible(f,70)) mineral(g,f,s.time)
    for(const f of s.grains){
      if(!visible(f))continue
      const x=(f.px??f.x)*(1-alpha)+f.x*alpha,y=(f.py??f.y)*(1-alpha)+f.y*alpha
      const r=s.body?7:3.4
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
      g.globalAlpha=overlay && c.id!==special?.46:this.layer==='genes' && s.tracked>=0 && !focus?.19:1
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
        else if(!overlay && !focus && c.id!==special && real<14) g.globalAlpha=.84
        organism(g,c,l,r,t,real>31)
        g.restore()
      }
      g.globalAlpha=1
      if(c.charge>0) halo(g,x,y,r*(2.5+.85*sin(c.phase)),'#c7ff63ba')
      if(focus && !s.body) circle(g,x,y,r+3.5*px,l.color+'c0',px)
      if(c.id===special){
        if(c.id===s.body){
          halo(g,x,y,r*2.1,'#adfff94e')
          if(!c.cool){
            g.setLineDash([3*px,9*px])
            circle(g,x,y,172+c.genes[5]*58+(expressed(l,11)?105:0),'#bafff762',px)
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
        const l=s.lines[c.line],a=c.pose??c.angle
        const points=[['Noyau',l.form===4?.72:0,0,1.14,-.38],['Membrane',-.65,.4,-1.16,.85]]
        const mod=mutations.findLastIndex((_,k)=>expressed(l,k))
        if(mod>=0){
          const anchors=[[-2,.3],[0,-1.14],[0,-.89],[1.32,.37],[-1.02,.92],[1.92,-1.3],[0,-1.2],[0,-1.25],[1,-1.58],[1.18,.23],[-.81,-1.06],[-.45,.45]]
          points.push([mutations[mod][0],...anchors[mod],-1.09,-1.12])
        }
        for(const [text,x,y,tx,ty] of points){
          const xx=u+(x*cos(a)-y*sin(a))*r,yy=v+(x*sin(a)+y*cos(a))*r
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
    if(overlay && this.compare){
      const x=w*this.split
      line(g,x,0,x,h,'#ffffffaa',1)
      for(const [side,k] of [[-1,this.layer],[1,this.compare]]){
        g.fillStyle='#061413f0';g.fillRect(x+(side<0?-101:2),h*.27,99,23)
        g.font='11px Plex';g.textAlign='center';g.fillStyle='white'
        g.fillText(layers[k],x+side*51,h*.27+15)
      }
    }
    if(this.z>=.69 && overlay){
      const sample=this.probe||aim||{x:this.x,y:this.y}
      const i=tile(sample.x,sample.y),q=this.screen(sample)
      if(q.x<0||q.y<0||q.x>w||q.y>h||sample.x<0||sample.x>W||sample.y<0||sample.y>H)return
      const bx=clamp(q.x+(q.x>w*.59?-198:22),8,w-179), by=clamp(q.y-66,68,h-150)
      circle(g,q.x,q.y,9,mint,1)
      line(g,q.x-14,q.y,q.x+14,q.y,mint,1)
      line(g,q.x,q.y-14,q.x,q.y+14,mint,1)
      g.fillStyle='#061413ee';g.fillRect(bx,by,173,48)
      g.font='11px Plex';g.textAlign='left'
      const other=this.compare||(this.layer==='flow'?'spores':'flow')
      for(const [n,k] of [this.layer,other].entries()){
        g.fillStyle=scales[k][4]
        g.fillText(layers[k]+'  '+reading(k,sampleAt(s,k,i)),bx+9,by+18+18*n)
      }
    }
    if(this.z<.69){
      g.font='12px Plex'
      g.textAlign='left'
      for(let i=0;i<6;i++){
        const p=this.screen({x:W,y:(i+.5)*BAND})
        const left=Math.min(p.x+14,w-164)
        g.fillStyle='#061413ed'
        g.fillRect(left-5,p.y-25,172,54)
        g.fillStyle=regions[i][3]
        g.fillText('0'+(i+1)+'   '+s.counts[i]+' org.',left,p.y-10)
        g.fillStyle='#f6f2de'
        g.fillText(regions[i][0],left,p.y+5)
        g.fillStyle='#beea94'
        g.fillText('Phyto '+s.cover[i]+' % · '+regions[i][1]+' °C',left,p.y+21)
      }
    }
  }
}
