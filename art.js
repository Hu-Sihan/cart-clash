// Original sprites. Each character in a sprite is a single pixel.
const ink='#241c42',paper='#fff6da',gold='#ffdb53',pink='#ff5471',mint='#44e5b1'
const colors=[pink,'#8897ff','#ffb442',mint]
const palette={X:ink,w:paper,r:'#fa3e56',R:'#b42347',p:'#ff9380',g:'#77db54',G:'#249555',y:gold,o:'#f89733',O:'#b95936',b:'#55c5ff',B:'#4262bd',a:'#9385ac',A:'#544567',t:'#ffc28e',T:'#da7c54',k:'#40314f',m:mint}
const food=[
 ['....X.X....','..XXgXgXX..','..XgGgGgX..','.XrrrGrrrX.','XrpwrrrrrRX','XrwrryrrrRX','XrryrrryrRX','.XrrrrrrRX.','.XryrryrRX.','..XrrrrRX..','...XRRRX...','....XXX....'],
 ['..XXXXXXX..','..XbbbbbX..','..XwwwwBX..','.XwwwwXbbX.','XwwwwXbbbBX','XXXXXXXBBBX','XwwwwwXbbwX','XwbbbwXbbbX','XwbbbwXbbbX','XwwwwwXbbbX','XbbbbbXBBBX','XXXXXXXXXXX'],
 ['.........XXX.','.......XXyyOX','......XyywyOX','.....XywoyoOX','....XyyoooyX.','...XyywyyoX..','..XyyoyyoX...','.XyyooyoX....','XywyoyoX.....','XoyyooX......','XoooXX.......','.XXX.........']
]
const pets=[
 ['.XX.......XX.','.XoXX...XXoX.','.XopoXXXopoX.','.XoooooooooX.','XoooooyoooooX','XoXXoooooXXoX','XoXXowwwoXXoX','XppwwXwXwwppX','.XwwwXXXwwwX.','..XXXXXXXXX..'],
 ['.XXX.....XXX.','.XwX.....XwX.','.XpwX...XwpX.','.XpwX...XwpX.','..XwwXXXwwX..','.XwwwwwwwwwX.','XwwwwwwwwwwwX','XwwXXwwwXXwwX','XwwXXwwwXXwwX','XppwwwrwwwppX','.XwwwwwwwwwX.','..XXXXXXXXX..'],
 ['.XXX.....XXX.','XkkkXXXXXkkkX','XkkwwwwwwwkkX','.XwwwwwwwwwX.','XwwAAwwwAAwwX','XwAXXAaAXXAwX','XwAXXAaAXXAwX','XppwwXXXwwppX','.XwwwwkwwwwX.','..XXXXXXXXX..'],
 ['..XXX...XXX..','.XgggXXXgggX.','.XwXwgggwXwX.','.XwXwgggwXwX.','XgggggggggggX','XgggggggggggX','XppgXgggXgppX','XggggXXXggggX','.XgggggggggX.','..XXXXXXXXX..']
]
const glyphs='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?+.-:/$×'.split('')
const rows=['0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f','1f10101e101010','0f10101711110f','1111111f111111','1f04040404041f','0702020212120c','11121418141211','1010101010101f','111b1515111111','11191915131311','0e11111111110e','1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404','1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404','1f01020408101f','0e11131519110e','040c040404040e','1e01010e10101f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e','04040404040004','0e110102040004','0004041f040400','00000000000606','0000001f000000','00060000000600','01010204081010','040f140e051e04','000a0a040a0a00']
const glyph=Object.fromEntries(glyphs.map((k,i)=>[k,rows[i].match(/../g).map(h=>parseInt(h,16))]))
let c
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function box(x,y,w,h,col,b=1){rect(x,y,w,h,ink);rect(x+b,y+b,w-b*2,h-b*2,col)}
function sprite(s,x,y,z=1){s.forEach((line,j)=>[...line].forEach((v,i)=>{if(palette[v])rect(x+i*z,y+j*z,z,z,palette[v])}))}
function word(s,x,y,col=paper,z=1,align='center'){
 s=String(s).toUpperCase()
 if(align==='center')x-=Math.floor((s.length*6-1)*z/2)
 ;[...s].forEach((v,i)=>glyph[v]?.forEach((row,j)=>{for(let a=0;a<5;a++)if(row&(16>>a))rect(x+(i*6+a)*z,y+j*z,z,z,col)}))
}
function sparkle(x,y,col){rect(x-2,y,5,1,col);rect(x,y-2,1,5,col);rect(x,y,1,1,paper)}
function shadow(x,y,w){rect(x-w/2,y,w,4,'#41326042');rect(x-w/2+3,y+4,w-6,1,'#41326042')}
function cart(x,y,i,bounce=0){
 const col=colors[i]
 shadow(x,y+6,27)
 for(const a of [-8,5]){box(x+a,y+6,5,5,'#7f729e');rect(x+a+2,y+7,2,1,paper)}
 box(x-13,y-9,26,14,col,2)
 sprite(pets[i],x-13,y+1-pets[i].length*2+bounce,2)
 box(x-13,y-3,26,5,col);box(x-11,y+1,22,7,col)
 rect(x-11,y-2,22,1,paper)
 for(let a=-8;a<10;a+=4)rect(x+a,y+2,2,3,ink)
 rect(x-9,y+6,18,1,'#33255366')
}
function counter(x,y,i){
 rect(x+3,y+5,110,27,'#47335d44')
 box(x,y,108,28,'#77435a',2)
 rect(x+2,y+19,104,5,'#c36559')
 rect(x+2,y+18,104,2,'#ffce87')
 for(let a=0;a<5;a++){rect(x+7+21*a,y+21,9,3,paper);rect(x+8+21*a,y+22,3,1,'#ac6474')}
 box(x,y-6,108,24,'#ec9961',2)
 for(let j=0;j<3;j++){
   const X=x+3+j*34
   box(X,y-4,34,20,'#6c3850')
   for(let row=0;row<2;row++)for(let k=0;k<5;k++){
     let Y=y-5+row*9,u=X+2+6*k,kind=(i*3+j)%6
     const base=['#f94b59','#82cf49','#ffb637','#f6eebe','#5fb9ec','#ba85dc'][kind]
     if(i<2){
       rect(u-1,Y+1,7,7,'#542e52');rect(u,Y+1,5,6,base);rect(u+1,Y,3,8,base);rect(u+2,Y-1,3,2,'#228453');rect(u+1,Y+2,2,2,paper)
     }else{
       rect(u-1,Y,7,9,'#542e52');rect(u,Y,5,8,base);rect(u+1,Y-1,3,1,paper)
       rect(u,Y+3,5,3,i===2?'#ff624b':paper);rect(u+1,Y+1,1,5,'#ffffff88')
     }
   }
   rect(X+1,y+13,32,2,'#efac62')
 }
}
function decor(){
 for(let j=0;j<16;j++)for(let i=0;i<25;i++){
   let x=i*20,y=j*20
   rect(x,y,20,20,(i+j)%2?'#f3e6c8':'#fff2d6')
   rect(x,y,20,1,'#b4765525');rect(x,y,1,20,'#b4765525')
   if((j*41+i*13)%9===0){rect(x+3,y+14,4,1,'#e9cba7');rect(x+6,y+12,3,1,'#e9cba7')}
 }
 for(const x of [0,468]){
   box(x,0,12,300,'#6a5281',2)
   for(let y=0;y<298;y+=18){box(x+1,y,10,16,'#96769c');rect(x+3,y+2,6,2,'#cf9eb1')}
 }
 for(const x of [10,294]){
   rect(x,0,176,33,'#59436855');box(x,0,176,29,'#684367',2)
   for(let a=x+4;a<x+170;a+=21){
     box(a,5,20,21,'#539ea9')
     for(let j=0;j<3;j++){rect(a+2+j*6,15,4,9,['#ff835f','#ffda70','#fff8df'][j]);rect(a+3+j*6,13,2,3,'#5b477d')}
     rect(a+2,6,4,16,'#ffffff66')
   }
   for(let a=0;a<16;a++){
     rect(x+a*11,0,11,10,a%2?'#ff4c67':paper);rect(x+a*11+1,10,9,3,a%2?'#c23155':'#e8ac83')
   }
 }
 for(const [x,y,i] of shelves.map((s,i)=>[...s,i]))counter(x,y,i)
 for(let x=10;x<470;x+=20){box(x,290,20,11,'#614574');rect(x+1,291,18,3,'#b488a1')}
 for(const x of [13,447]){
   for(const y of [74,180,263]){
     box(x,y,20,17,'#bc775d');rect(x+2,y+3,16,2,'#ffcd8a')
     for(let a=0;a<3;a++){rect(x+1+a*6,y-7-(a%2)*4,6,12,'#256b57');rect(x+1+a*6,y-7-(a%2)*4,4,8,'#77be45');rect(x+2+a*6,y-6-(a%2)*4,2,3,'#bfeb52')}
   }
 }
}
let bg
export function draw(canvas,g,me,now,bonus){
 c=canvas.getContext('2d')
 if(!bg){
   bg=document.createElement('canvas');bg.width=480;bg.height=300;c=bg.getContext('2d');decor();c=canvas.getContext('2d')
 }
 c.drawImage(bg,0,0)
 const full=me.bag===7
 rect(199,10,82,45,full?'#57eba3':'#90dabb')
 for(let i=0;i<8;i++){rect(199+i*10,52,6,3,ink)}
 box(184,0,112,35,'#386276',2);box(187,2,106,25,bonus?pink:'#207968',2)
 rect(190,5,100,2,'#ffffff5c');rect(188,28,104,4,'#81eaba')
 word(bonus?'2X SALE!':'CHECKOUT',240,10,paper,2)
 for(const x of [182,282]){
   box(x,22,16,18,'#4f3d6a',2);box(x+2,19,12,10,full?gold:mint,2);rect(x+4,32,8,2,paper)
 }
 for(const x of [216,240,264])for(let a=0;a<4;a++)rect(x-1-a,38+a+Math.floor(Math.sin(now*5)+1),3+2*a,1,full?ink:'#32937f')
 for(let i=0;i<g.items.length;i++){
   const o=g.items[i]
   if(o.cd>0){rect(o.x-4,o.y+5,8,2,'#805b6a42');rect(o.x-4,o.y+5,Math.round(8-o.cd*8/4.7),2,'#89697677');continue}
   const y=o.y-9+Math.round(1.5*Math.sin(now*3+i))
   shadow(o.x,o.y+5,15)
   const dim=me.bag&(1<<o.k)
   if(dim)c.globalAlpha=.45
   sprite(food[o.k],o.x-6,y)
   if(!dim&&Math.sin(now*4+i*9)>.45)sparkle(o.x+7,y+1,'#e69038')
   c.globalAlpha=1
 }
 for(const p of [...g.p].sort((a,b)=>a.y-b.y)){
   let x=Math.round(p.x),y=Math.round(p.y)
   if(p.dash)for(let a=1;a<=5;a++)rect(x-8-p.dx*a*6,y-3-p.dy*a*6,15,6,colors[p.i]+'99')
   if(p===me){
     rect(x-15,y+9,30,3,ink);rect(x-13,y+10,Math.round(26*(1-p.cd/2.3)),1,mint)
   }
   if(p.shield&&Math.sin(now*33)>.3)c.globalAlpha=.55
   cart(x,y,p.i,Math.hypot(p.vx,p.vy)>20?Math.round(Math.sin(now*21)):0)
   c.globalAlpha=1
   const name=p.stun?'!!':p===me?'YOU':p.id.startsWith('cpu')?['MOCHI','PIP','BAO','KIKI'][p.i]:'P'+(p.i+1)
   let w=name.length*6+6,Y=y-36
   box(x-w/2,Y,w,11,p===me?gold:colors[p.i]);word(name,x,Y+2,ink)
   rect(x-2,Y+11,5,2,ink);rect(x-1,Y+13,3,1,ink)
   for(let i=0;i<3;i++)if(p.bag&1<<i)rect(x-6+i*5,y+2,3,3,gold)
   if(p===me&&full){
     for(let i=0;i<5;i++)rect(x-2-i,y-46+i,5+i*2,1,'#138753')
   }
 }
 for(const e of g.events){
   let t=Math.max(0,g.t-e.t),x=Math.round(e.x),y=Math.round(e.y-t*34)
   c.globalAlpha=Math.max(0,1-t*1.3)
   for(let i=0;i<7;i++)rect(x+Math.cos(i*5)*(11+t*18),y+Math.sin(i*5)*(11+t*18),3,3,i%2?pink:gold)
   if(e.kind!=='pick'){
     const title=e.kind==='pay'?'+'+e.val:e.kind==='steal'?'YOINK!':'BAM!'
     const Y=Math.max(7,y-18)
     word(title,x,Y+2,ink,2);word(title,x,Y,gold,2)
   }
   c.globalAlpha=1
 }
}
export function icon(canvas,id){
 c=canvas.getContext('2d')
 if(id<3){sprite(food[id],1,1);return}
 if(id===3){rect(0,0,40,40,ink);cart(20,25,0);return}
 if(id===4){cart(15,21,0);return}
 if(id===5){box(0,1,16,7,gold);box(3,0,10,10,gold);rect(5,1,2,6,paper);rect(7,10,2,3,gold);rect(4,13,8,2,gold);return}
 if(id===6){
   for(let i=0;i<5;i++)rect(5-i,2+i,2,12-2*i,paper)
   rect(0,6,3,4,paper);rect(9,5,2,6,paper);rect(12,3,2,10,paper)
   return
 }
 word('CART',0,0,paper,3,'left');word('CLASH',79,0,gold,3,'left')
}
