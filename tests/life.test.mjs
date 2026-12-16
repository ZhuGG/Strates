import test from 'node:test'
import assert from 'node:assert/strict'
import {World,W,H,D,NX,BAND,depth,tile,opens,dist,builder,hunter,expressed,paired,halfTide} from '../life.mjs'

const run=(w,n)=>{for(let i=0;i<n;i++){w.events=[];w.step()}}
const sum=a=>a.reduce((x,y)=>x+y,0)
const sunlight=w=>{
  const c=w.cells.find(a=>a.line===1 && a.energy>.9)
  w.cast('light',c)
  run(w,60)
  return c
}

test('Même graine, même colonie dans les six milieux',()=>{
  const a=new World(22), b=new World(22)
  assert.equal(a.cells.length,2178)
  assert.ok(a.counts.every(n=>n>300))
  run(a,3)
  run(b,3)
  assert.equal(a.save(),b.save())
})
test('Diffusion et courants conservent les quantités avant les apports et les pertes',()=>{
  const w=new World(1)
  w.environment()
  const n=sum(w.food)
  w.transport(w.food,.055,true)
  assert.ok(Math.abs(n-sum(w.food))<.001)
})
test('La fracture ouvre le même passage aux organismes et aux nutriments',()=>{
  const w=new World(6)
  const p={x:18.5*D,y:BAND-3}
  const i=tile(p.x,p.y)
  w.food.fill(0);w.food[i]=1
  w.transport(w.food,.05)
  assert.equal(w.food[i+NX],0)
  w.move(p,0,9)
  assert.equal(depth(p.y),0)
  w.cast('rift',p)
  assert.ok(opens(w,p.x,p.y,p.x,BAND+7))
  assert.ok(!opens(w,2,p.y,2,BAND+7))
  w.transport(w.food,.05)
  assert.ok(w.food[i+NX]>0)
  w.move(p,0,9)
  assert.equal(depth(p.y),1)
})
test('Surchauffe, oxygène, gravité et temps local',()=>{
  const w=new World(7)
  const p={x:620,y:380},i=tile(p.x,p.y)
  assert.equal(w.cast('time',p),false)
  w.era=3
  for(const tool of ['time','heat']) w.cast(tool,p)
  for(let n=0;n<24;n++) w.environment()
  assert.ok(w.temp[i]>40 && w.air[i]<.4)
  const before=w.air[i]
  w.cast('gravity',p)
  for(let n=0;n<10;n++) w.environment()
  assert.ok(w.air[i]>before,'Le courant apporte de l’oxygène')
  assert.ok(w.clock[i]>3 && w.vx[i-2]>0 && w.vx[i+2]<0)
  w.time=46;w.environment()
  assert.equal(w.zones.length,0)
  assert.equal(w.clock[i],1)
})
test('Génome, parenté et dispersion des descendants',()=>{
  const w=new World(16),c=w.cells.find(a=>a.line===0)
  assert.equal(w.mutate(c,2),undefined)
  w.era=1
  w.mutate(c,2)
  assert.deepEqual(w.lines[c.line].parents,[0])
  w.divide(c,true)
  const d=w.cells.at(-1)
  assert.equal(d.generation,c.generation+1)
  assert.ok(dist(d,c)<19)
  assert.ok(d.genes[2]>.94)
  assert.notDeepEqual(d.genes,c.genes)
})
test('La mort de l’hôte rend le contrôle au monde sans interrompre la simulation',()=>{
  const w=new World(123)
  const c=w.cells[0]
  w.inhabit(c)
  w.step({x:1,y:0})
  assert.ok(c.x>c.px)
  w.die(c)
  assert.equal(w.body,0)
  assert.ok(w.events.some(e=>e.type==='release'))
  run(w,20)
  assert.ok(!w.index.has(c.id) && w.time>2 && w.divisions>0)
})
test('Le prédateur et le joueur partagent des proies réelles',()=>{
  const w=new World(17),p=w.cells.find(hunter),c=w.cells.find(a=>a.line===1)
  Object.assign(p,{x:c.x+8,y:c.y})
  w.inhabit(c)
  w.pulse()
  assert.ok(p.stun>0)
  assert.ok(!w.pulse())
  w.leave()
  c.protect=0
  w.attack(p,c)
  assert.ok(c.dead && p.meal===1 && w.kills===1)
})
test('Extinction et réensemencement restent locaux',()=>{
  const w=new World(11),p={...w.cells[0]}
  w.era=5
  const n=w.cells.length
  w.cast('purge',p)
  assert.ok(w.cells.length<n && w.cells.length>0)
  assert.ok(w.bone[tile(p.x,p.y)]>=1)
  const after=w.cells.length
  w.cast('seed',p)
  assert.equal(w.cells.length,after+36)
})
test('Les sept découvertes par des interventions dans le même monde',()=>{
  const w=new World(42)
  sunlight(w)
  assert.equal(w.era,1)
  const c=w.cells.find(a=>a.line===0)
  w.mutate(c,4)
  assert.equal(w.era,2)
  w.inhabit(c)
  for(const f of w.grains.slice(0,4)){f.x=c.x+75;f.y=c.y}
  w.pulse()
  run(w,10)
  assert.ok(w.meals>=3 && w.era===3)
  w.leave()
  w.cast('rift',{x:W/2,y:BAND})
  const traveler=w.cells[0]
  traveler.x=W/2;traveler.y=BAND-3
  w.move(traveler,0,8)
  assert.equal(w.era,4)
  const partner=w.cells.find(a=>a.line===1)
  w.fuse(c,partner)
  assert.equal(w.era,5)
  assert.ok(builder(c) && w.lines[c.line].parents.length===2)
  w.cast('seed',c)
  w.cast('light',c)
  run(w,60)
  assert.equal(w.era,6)
  const h=w.cells.find(a=>builder(a)&&w.reefs.some(f=>dist(a,f)<110))
  assert.ok(h)
  w.inhabit(h);w.pulse()
  assert.equal(w.era,7)
  assert.ok(w.cells.filter(a=>a.charge>0).length>=5)
  const t=w.time
  run(w,5)
  assert.ok(w.time>t)
})
test('Rechargement du monde incarné, avec hérédité, grille et passages',()=>{
  const w=new World(7)
  w.cast('rift',{x:682,y:BAND+5})
  w.cast('light',w.cells[0])
  run(w,40)
  w.inhabit(w.cells[23])
  const data=w.save(), r=World.load(data)
  assert.ok(data.length<2200000)
  assert.deepEqual(w.gates,r.gates)
  assert.deepEqual(r.above,w.above)
  assert.equal(r.host.id,w.host.id)
  assert.equal(r.state,w.state)
  assert.equal(r.cells.length,w.cells.length)
  assert.equal(r.divisions,w.divisions)
  assert.deepEqual(r.flags,w.flags)
  assert.ok(Math.abs(r.food[0]-w.food[0])<.001)
  run(r,5)
  assert.ok(r.time>w.time)
  assert.throws(()=>World.load('{}'))
})
test('La population se renouvelle sans sortir de la coupe ni dépasser le plafond',()=>{
  const w=new World(701)
  run(w,950)
  assert.ok(w.cells.length>1500 && w.cells.length<=3800)
  assert.ok(w.cells.every(c=>c.x>=0&&c.x<=W&&c.y>=0&&c.y<=H&&Number.isFinite(c.energy)))
  assert.ok(w.divisions>500 && w.kills>0 && w.lines.slice(0,6).every(l=>l.count))
})

test('Le phyto s’étend sous lumière et modifie les ressources',()=>{
  const w=new World(22),p={x:660,y:H-360},i=tile(p.x,p.y)
  assert.equal(w.cover[5],0)
  w.cast('phyto',p)
  const seeded=w.cover[5],dark=World.load(w.save())
  const bare=new World(22)
  w.cast('light',p);bare.cast('light',p)
  for(let n=0;n<65;n++){w.environment();dark.environment();bare.environment()}
  w.census();dark.census()
  assert.ok(w.cover[5]>seeded && w.cover[5]>dark.cover[5])
  assert.ok(w.phyto[i]>dark.phyto[i])
  assert.ok(w.air[i]>dark.air[i])
  assert.ok(w.food[i]<bare.food[i])
  assert.ok(w.glow[i]<bare.glow[i])
  assert.ok(w.air[i]>bare.air[i])
})
test('Les marées inversent le passage et sa fermeture bloque les spores',()=>{
  const w=new World(3),p={x:660,y:BAND-4},i=tile(p.x,p.y)
  w.time=halfTide*.5
  w.cast('rift',p)
  w.environment()
  assert.ok(w.vy[i]>50)
  w.spores.fill(0);w.spores[i]=1
  w.transport(w.spores,.06,true)
  assert.ok(w.spores[i+NX]>.12)
  w.time=halfTide*1.5
  w.environment()
  assert.ok(w.vy[i]<-50)
  w.cast('rift',p)
  assert.equal(w.gates[0].length,0)
  w.spores.fill(0);w.spores[i]=1
  w.transport(w.spores,.06,true)
  assert.equal(w.spores[i+NX],0)
  w.move(p,0,9)
  assert.equal(depth(p.y),0)
})
test('Les deux lignées transmettent leurs adaptations et la forme reste identifiable',()=>{
  const w=new World(82),a=w.cells.find(c=>c.line===4),b=w.cells[0]
  w.era=4
  w.mutate(a,11);w.mutate(b,5)
  w.fuse(a,b)
  const l=w.lines[a.line]
  assert.equal(l.form,4)
  assert.ok(paired(l,5))
  assert.equal(a.genes.length,6)
  assert.equal(w.mutate(a,5),undefined)
  w.divide(a,false)
  const child=w.cells.at(-1)
  assert.ok(expressed(w.lines[child.line],11))
  w.inhabit(a);w.pulse()
  assert.equal(a.cool,1.4)
  assert.ok(w.events.find(e=>e.type==='pulse').radius>300)
  const r=World.load(w.save())
  assert.equal(r.lines[r.host.line].mods,l.mods)
})
test('Broutage, transport par voile et éclairage de la strate abyssale',()=>{
  const w=new World(1),c=w.cells.at(-1)
  w.era=1
  c.x=620;c.y=H-220
  for(const key of [9,10,8,2]) w.mutate(c,key)
  const i=tile(c.x,c.y)
  w.environment()
  assert.ok(w.glow[i-1]>.5)
  w.cast('phyto',c)
  const before=w.phyto[i]
  w.physiology(c,.1,i,1)
  assert.ok(w.phyto[i]<before && c.cargo>.3)
  w.physiology(c,.1,i+5,1)
  assert.ok(w.spores[i+5]>0)
})
test('Les sauvegardes 2.0 retrouvent les textures et les jardins sans changer la population',()=>{
  const w=new World(401)
  w.era=1
  w.mutate(w.cells[0],3)
  const data=JSON.parse(w.save()),s=data.state
  for(const k of ['cover','blooms','phyto','spores']) delete s[k]
  for(const l of s.lines){delete l.mods;delete l.form}
  const r=World.load(JSON.stringify(data))
  assert.deepEqual(r.counts,w.counts)
  assert.equal(r.lines.at(-1).form,w.lines.at(-1).form)
  assert.ok(expressed(r.lines.at(-1),3))
  assert.ok(r.cover[0]>0 && r.cover[1]>0)
  run(r,5)
})
