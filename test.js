import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRound,seat,step,move} from './game.js'
function fresh(){
 const g=createRound()
 seat(g,['a','b','c','d'])
 return g
}
test('All three goods required and double points during sale',()=>{
 const g=fresh(),p=g.p[0],advance=()=>step(g,new Map(),1/60)
 p.x=240;p.y=43;p.bag=6;advance();assert.equal(p.score,0)
 p.bag=7;advance();assert.equal(p.score,100);assert.equal(p.bag,0)
 g.t=23;p.bag=7;advance();assert.equal(p.score,300)
 g.t=26;p.bag=7;advance();assert.equal(p.score,550)
})
test('Dash steals only one missing item and respects cooldown',()=>{
 const g=fresh(),[p,q]=g.p
 q.x=p.x+20;p.bag=1;q.bag=7
 step(g,new Map([['a',{x:1,d:1}]]),1/60)
 assert.equal(p.bag,3);assert.equal(q.bag,5)
 for(let i=0;i<45;i++)move(p,{x:1,d:2},1/60)
 assert.equal(p.dash,0);assert.ok(p.cd>0)
})
test('A full-speed dash stops at a shelf',()=>{
 const p=fresh().p[0];p.x=40;p.y=105
 for(let i=0;i<45;i++)move(p,{x:1,d:1},1/60)
 assert.equal(p.x,62)
})
test('New arrivals do not inherit bot scores, remaining players keep cargo',()=>{
 const g=fresh();g.p[1].bag=3;g.p[0].score=250
 seat(g,['b','c','d']);assert.equal(g.p[0].id,'cpu0')
 seat(g,['b','c','d','e']);assert.equal(g.p[0].score,0);assert.equal(g.p[1].bag,3)
})
test('All AI racers check out, then clock and simulation stop',()=>{
 let g=createRound()
 for(let i=0;i<3601;i++)step(g,new Map(),1/60)
 assert.equal(g.t,60);assert.ok(g.p.every(p=>p.score>0))
 const snap=JSON.stringify(g);step(g,new Map(),1);assert.equal(JSON.stringify(g),snap)
})
