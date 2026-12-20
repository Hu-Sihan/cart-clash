// All game coordinates use the same 480 x 300 pixel grid as the renderer.
export const shelves = [[72,89],[300,89],[72,193],[300,193]]
export const starts = [[203,154],[277,154],[240,239],[240,80]]
const spots = [
 [43,61,0],[121,55,1],[192,63,2],[288,63,0],[360,55,2],[437,61,1],
 [45,144,2],[112,152,0],[169,143,1],[311,143,2],[368,152,1],[435,144,0],
 [40,235,1],[97,261,2],[165,248,0],[315,248,1],[383,261,0],[440,235,2],
 [213,206,2],[267,206,0],[240,108,1]
]
export const names=['Mochi','Pip','Bao','Kiki']
export function racer(i,id='cpu'+i) {
 const [x,y]=starts[i]
 return {x,y,i,id,vx:0,vy:0,bag:0,score:0,cd:0,dash:0,stun:0,shield:0,last:0,combo:0,dx:0,dy:-1}
}
export function createRound(n=1) {
 return {n,t:0,p:starts.map((_,i)=>racer(i)),items:spots.map(([x,y,k])=>({x,y,k,cd:0})),events:[],seq:0}
}
export function seat(g,ids) {
 ids=ids.slice(0,4)
 for(let i=0;i<4;i++) {
   const p=g.p[i]
   if(!p.id.startsWith('cpu')&&!ids.includes(p.id))g.p[i]=racer(i)
 }
 for(const id of ids) if(!g.p.some(p=>p.id===id)){
   const i=g.p.findIndex(p=>p.id.startsWith('cpu'))
   if(i>=0)g.p[i]=racer(i,id)
 }
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const clamp=(v,a,b)=>Math.min(b,Math.max(v,a))
export function move(p,input,dt) {
 for(const k of ['cd','dash','stun','shield'])p[k]=Math.max(0,p[k]-dt)
 let x=clamp(+input?.x||0,-1,1),y=clamp(+input?.y||0,-1,1)
 const len=Math.hypot(x,y)
 if(len>.05&&p.dash<=0&&p.stun<=0){p.dx=x/len;p.dy=y/len}
 if(input?.d && p.last!==input.d){
   p.last=input.d
   if(!p.cd&&!p.stun){p.cd=2.3;p.dash=.21}
 }
 if(p.dash>0){p.vx=p.dx*360;p.vy=p.dy*360}
 else {
   const speed=(p.id.startsWith('cpu')?62+p.i*3:103)/Math.max(1,len)
   const friction=Math.min(1,dt*(p.stun>0?6:18))
   p.vx+=((p.stun?0:x*speed)-p.vx)*friction
   p.vy+=((p.stun?0:y*speed)-p.vy)*friction
 }
 for(const a of ['x','y']){
   p[a]+=p['v'+a]*dt
   p.x=clamp(p.x,23,457);p.y=clamp(p.y,38,280)
   for(const [sx,sy] of shelves){
     if(p.x>sx-10&&p.x<sx+118&&p.y>sy-9&&p.y<sy+36){
       if(a==='x')p.x=p.x<sx+54?sx-10:sx+118
       else p.y=p.y<sy+13?sy-9:sy+36
       p['v'+a]=0
     }
   }
 }
}
function event(g,p,kind,val=0){
 g.events.push({id:++g.seq,t:g.t,x:p.x,y:p.y,i:p.i,kind,val})
}
export const sale=t=>t>=50||(t>=22&&t<30)
export function step(g,inputs,dt){
 if(g.t>=60)return
 g.t=Math.min(60,g.t+dt)
 g.events=g.events.filter(e=>g.t-e.t<.8)
 for(const item of g.items)item.cd=Math.max(0,item.cd-dt)
 for(const p of g.p){
   const input=p.id.startsWith('cpu')?bot(g,p):inputs.get(p.id)
   move(p,input,dt)
   if(p.stun)continue
   for(const q of g.p){
     if(q===p||q.shield||!p.dash||dist(p,q)>22)continue
     let dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1
     if(p.dx*dx+p.dy*dy<-3)continue
     q.vx=dx/L*290;q.vy=dy/L*290;q.dash=0;q.stun=.32;q.shield=1.4
     const mask=q.bag&~p.bag,bit=mask&-mask
     p.bag|=bit;q.bag^=bit
     event(g,p,bit?'steal':'bump',q.i)
   }
   for(const item of g.items){
     const bit=1<<item.k
     if(!item.cd&&!(p.bag&bit)&&dist(p,item)<15){
       item.cd=4.7;p.bag|=bit;event(g,p,'pick',item.k)
     }
   }
   if(p.bag===7&&p.y<=54&&Math.abs(p.x-240)<42){
     p.bag=0;p.combo=(p.paidAt&&g.t-p.paidAt<9)?Math.min(3,p.combo+1):1
     const points=(100+(p.combo-1)*25)*(sale(g.t)?2:1)
     p.score+=points;p.paidAt=g.t;event(g,p,'pay',points)
   }
 }
}
// Shortest visible route around the four counters, using their expanded corners.
const corners=shelves.flatMap(([x,y])=>[x-16,x+124].flatMap(X=>[y-15,y+42].map(Y=>({x:X,y:Y}))))
function visible(a,b){
 for(const [x,y] of shelves){
   const dx=b.x-a.x||1e-7,dy=b.y-a.y||1e-7
   const x1=(x-11-a.x)/dx,x2=(x+119-a.x)/dx,y1=(y-10-a.y)/dy,y2=(y+37-a.y)/dy
   if(Math.max(0,Math.min(x1,x2),Math.min(y1,y2))<Math.min(1,Math.max(x1,x2),Math.max(y1,y2)))return false
 }
 return true
}
const routes=corners.map(a=>corners.map(b=>visible(a,b)?dist(a,b):Infinity))
for(let k=0;k<16;k++)for(let i=0;i<16;i++)for(let j=0;j<16;j++)routes[i][j]=Math.min(routes[i][j],routes[i][k]+routes[k][j])
function target(g,p){
 const items=p.bag===7?[{x:240,y:43}]:g.items.filter(o=>!o.cd&&!(p.bag&(1<<o.k)))
 let best=Infinity,to={x:240,y:152}
 const starts=corners.map(c=>visible(p,c)?dist(p,c):Infinity)
 for(const o of items){
   if(visible(p,o)){if(dist(p,o)<best){best=dist(p,o);to=o}continue}
   for(let j=0;j<16;j++)if(visible(o,corners[j])){
     for(let i=0;i<16;i++){
       const d=starts[i]+routes[i][j]+dist(corners[j],o)
       if(d<best){to=corners[i];best=d}
     }
   }
 }
 return to
}
function bot(g,p){
 if(!p.next||p.next<g.t||dist(p,p.to)<4){
   p.to=target(g,p);p.next=g.t+.16
 }
 let d=dist(p,p.to)||1
 const rival=g.p.find(q=>q!==p&&dist(p,q)<49&&(q.bag&~p.bag)&&visible(p,q))
 if(rival&&!p.cd&&g.t>2&&Math.sin(g.t*2+p.i)>.62){
   d=dist(p,rival)||1
   return {x:(rival.x-p.x)/d,y:(rival.y-p.y)/d,d:g.seq+1}
 }
 return {x:(p.to.x-p.x)/d,y:(p.to.y-p.y)/d}
}
