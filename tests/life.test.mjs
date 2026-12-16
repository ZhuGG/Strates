import test from 'node:test'
import assert from 'node:assert/strict'
import {Slide,distance,genes,strata} from '../life.mjs'

function specimen(level=0,seed=12){
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const s=new Slide(1350,755,rand)
  s.level=level
  s.start()
  return s
}
const tick=(s,n=1)=>{for(let i=0;i<n;i++) s.step(1/60)}
test('Une population vivante reste bornée et se renouvelle',()=>{
  const s=new Slide(1350,755)
  assert.equal(s.cells.length,360)
  for(let i=0;i<60*90;i++){
    tick(s)
    assert.ok(s.cells.length>=280 && s.cells.length<=460)
  }
  assert.ok(s.divisions>500 && s.cells.some(c=>c.generation>2))
  assert.ok(s.cells.every(c=>c.x>=0 && c.x<=s.w && c.y>=0 && c.y<=s.h))
})
test('Les caractères hérités varient légèrement',()=>{
  const s=specimen(),c=s.cells[0],d=s.birth(c)
  for(const trait of ['size','speed','tint']){
    assert.ok(Math.abs(c[trait]-d[trait])<=.12)
    assert.notEqual(c[trait],d[trait])
  }
  assert.equal(d.generation,c.generation+1)
})
test('Pas de prise offerte au départ',()=>{
  const s=specimen()
  const food=s.cells.filter(c=>c.gold)
  assert.ok(food.length>=2 && food.every(c=>distance(c,s.player)>100))
  tick(s)
  assert.equal(s.count,0)
})
test('Déplacement diagonal, limites du terrain et changement de format',()=>{
  const s=specimen()
  s.step(1/60,1,-1)
  assert.ok(s.player.x>s.w/2 && s.player.y<s.h/2)
  s.resize(650,1220)
  for(let i=0;i<205;i++) s.step(1/60,1,-1)
  assert.equal(s.player.x,622)
  assert.equal(s.player.y,28)
  assert.ok(s.cells.every(c=>c.x<=650 && c.y<=1220))
})
test('Une onde attire les proies, paralyse les prédateurs et se recharge',()=>{
  const s=specimen(),h=s.hunters[0]
  Object.assign(h,{x:s.player.x+80,y:s.player.y})
  s.pulse()
  assert.ok(h.stun>0 && h.vx>0)
  const first=s.delay
  tick(s,30)
  assert.ok(s.count>0)
  s.pulse()
  assert.ok(s.delay<first)
  tick(s,180)
  assert.equal(s.delay,0)
})
test('Un prédateur consomme réellement la même proie',()=>{
  const s=specimen(4),h=s.hunters[0],c=s.cells.find(c=>c.gold)
  Object.assign(c,{x:h.x,y:h.y})
  s.hunt(1/60)
  assert.ok(!s.cells.includes(c) && h.r>26)
  assert.equal(s.count,0)
})
test('Les charges sont précédées par une immobilisation',()=>{
  const s=specimen(2),needle=s.hunters.find(h=>h.type==='needle')
  needle.timer=.6
  tick(s)
  assert.equal(Math.hypot(needle.vx,needle.vy),0)
  tick(s,40)
  assert.ok(needle.charge>0)
})
test('Une onde annule un anneau hostile à proximité',()=>{
  const s=specimen(5)
  s.hunters[0].timer=.01
  tick(s)
  assert.equal(s.rings.length,1)
  const ring=s.rings[0]
  ring.r=distance(ring,s.player)
  s.pulse()
  assert.equal(s.rings.length,0)
})
test('Les dégâts respectent la protection et la mort fige le jeu',()=>{
  const s=specimen()
  s.hurt({})
  s.hurt({})
  assert.equal(s.hp,2)
  for(let i=0;i<2;i++){s.shield=0;s.hurt({})}
  assert.equal(s.state,'lost')
  tick(s)
  assert.equal(s.time,0)
})
test('Les séries expirent et la symbiose rapporte une prise supplémentaire',()=>{
  const s=specimen()
  s.traits.split=1
  for(let i=0;i<4;i++) s.absorb(s.player)
  assert.equal(s.count,5)
  assert.equal(s.score,140)
  tick(s,160)
  assert.equal(s.combo,0)
})
test('Six strates et cinq mutations, sans perte de la colonie',()=>{
  const s=specimen(),original=s.cells[0]
  for(let i=0;i<strata.length;i++){
    assert.equal(s.level,i)
    assert.equal(s.state,'play')
    assert.equal(s.count,0)
    for(let j=0;j<s.goal && s.state==='play';j++) s.absorb(s.player)
    if(i===5) break
    assert.equal(s.state,'choice')
    assert.equal(new Set(s.options).size,3)
    assert.ok(s.options.every(key=>genes[key]))
    s.evolve('invalid')
    assert.equal(s.state,'choice')
    s.evolve(s.options[0])
    assert.equal(s.cells[0],original)
  }
  assert.equal(s.state,'won')
  assert.equal(Object.values(s.traits).reduce((a,b)=>a+b),5)
})
test('Partie jouée de bout en bout avec déplacements et ondes uniquement',()=>{
  const s=specimen()
  for(let i=0;i<60*180 && s.state==='play';i++){
    const p=s.player
    let food,nearest=Infinity
    for(const c of s.cells)if(c.gold){
      let d=distance(c,p)
      if(s.hunters.some(h=>!h.stun && distance(c,h)<130)) d+=350
      if(d<nearest){food=c;nearest=d}
    }
    if(s.hunters.some(h=>!h.stun && distance(p,h)<150) ||
       s.rings.some(r=>Math.abs(distance(p,r)-r.r)<85)) s.pulse()
    s.step(1/60,food?food.x-p.x:1,food?food.y-p.y:0)
    if(s.state==='choice'){
      const pick=['shell','reach','wave','fins','heart','split','toxin'].find(k=>s.options.includes(k))
      s.evolve(pick)
    }
  }
  assert.equal(s.state,'won','Fin en strate '+(s.level+1)+' après '+s.count+' prises')
  assert.ok(s.score>0 && s.eaten>0 && s.divisions>0)
})
