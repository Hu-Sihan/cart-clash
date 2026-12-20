import {createGameClient} from '@iuiu-game/sdk'
import {createRound,step,move,seat,names,sale} from './game.js'
import {draw,icon} from './art.js'
const config=/* PUBLIC_CONFIG */{}
const play='https://11i.xyz/hu-sihan/cart-clash'
const $=s=>document.querySelector(s)
const params=new URLSearchParams(location.search)
const zh=(params.get('lang')||navigator.language).startsWith('zh')
const tr=(en,cn)=>zh?cn:en
document.documentElement.lang=zh?'zh-CN':'en'
const slots=[...document.querySelectorAll('.list span')]
slots.forEach((s,i)=>icon(s.firstChild,i))
;['#mascot','#top canvas','#sound canvas','#logo'].forEach((s,i)=>icon($(s),i+4))
$('#invite span').textContent=tr('INVITE','邀请好友')
$('#order').textContent=tr('LIST','清单')
$('#scoreLabel').textContent=tr('SCORE','得分')
$('#move').textContent=tr('Move','移动')
$('#ram').textContent=tr('Dash','冲刺')
$('#dash').textContent=tr('DASH','冲刺')
$('#rule').textContent=tr('Collect all 3 → Checkout • Dash into rivals to steal!','集齐三件 → 到顶部结账 · 冲刺撞车可抢货！')
const people=Array.from({length:4},(_,i)=>{
 const el=document.createElement('span')
 el.style.setProperty('--c',['#ff7891','#a1b5ff','#ffbc4e','#50ebc0'][i])
 el.innerHTML='<em></em><label></label><b></b>';$('.people').append(el);return el
})
let g=createRound(),myId='local',me,room,client,offline=false,online=false,seq=0
seat(g,[myId]);me=g.p[0]
let padX=0,padY=0,press=0,keys=new Set(),ready=false,muted=false,audio,toastAt,mode=''
const input=()=>({x:padX+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),
 y:padY+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp')),d:press,ready})
function notice(s){
 $('#notice').hidden=false;$('#notice').textContent=s
 clearTimeout(toastAt);toastAt=setTimeout(()=>$('#notice').hidden=true,1900)
}
function tone(f,d=.08,wait=0){
 if(muted||!audio)return
 const o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime+wait
 o.type='square';o.frequency.value=f;o.connect(a);a.connect(audio.destination)
 a.gain.setValueAtTime(.035,t);a.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.start(t);o.stop(t+d)
}
function engage(){
 ready=true
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
}
function dash(){engage();press++;if(!me.cd)tone(150)}
$('#sound').onclick=()=>{muted=!muted;$('#sound').classList.toggle('off',muted);$('#sound').ariaPressed=String(!muted);if(!muted){try{audio??=new AudioContext()}catch{}tone(600)}}
const panel=$('#panel'),content=$('#content')
function clear(){keys.clear();padX=padY=0;$('#pad i').style.transform=''}
window.addEventListener('blur',clear)
window.addEventListener('keydown',e=>{
 if(panel.open)return
 if(!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft'].includes(e.code))return
 e.preventDefault()
 if(e.repeat)return
 if(e.code==='Space'||e.code==='ShiftLeft')dash()
 else{engage();keys.add(e.code)}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
$('#dash').onpointerdown=e=>{e.preventDefault();dash()}
function joystick(el,center){
 let id,x,y
 function point(e){
   if(e.pointerId!==id)return
   const dx=e.clientX-x,dy=e.clientY-y,len=Math.max(26,Math.hypot(dx,dy))
   padX=dx/len;padY=dy/len
   $('#pad i').style.transform='translate('+padX*24+'px,'+padY*24+'px)'
 }
 el.onpointerdown=e=>{
   if(id!=null)return
   engage();id=e.pointerId;el.setPointerCapture(id)
   const r=el.getBoundingClientRect();x=center?r.left+r.width/2:e.clientX;y=center?r.top+r.height/2:e.clientY;point(e)
 }
 el.onpointermove=point
 el.onlostpointercapture=e=>{if(id===e.pointerId){id=null;clear()}}
}
joystick($('#pad'),true);joystick($('#board'),false)
$('#board').ondblclick=dash
function show(type,title,close=tr('CLOSE','关闭')){
 mode=type;clear();panel.querySelector('h2').textContent=title;content.replaceChildren();$('#close').textContent=close
 if(!panel.open)panel.showModal()
}
function para(msg){const el=document.createElement('p');el.textContent=msg;content.append(el);return el}
function line(left,right){
 const div=document.createElement('div');div.className='line'
 for(const t of [left,right]){let node=document.createElement('span');node.textContent=t;div.append(node)}
 content.append(div)
}
$('#close').onclick=()=>panel.close()
panel.onclose=()=>{mode='';if(offline&&g.t>=60)reset()}
function label(p){return p.id===myId?tr('YOU','你'):p.id.startsWith('cpu')?names[p.i]:room?.players.find(q=>q.playerId===p.id)?.displayName?.slice(0,9)||'P'+(p.i+1)}
$('#invite').onclick=async()=>{
 if(!room?.connected){notice(tr('No connection • Tap to retry','未联网 · 正在重试'));if(offline)connect();return}
 const url=play+'?room='+encodeURIComponent(room.roomCode)
 show('invite',tr('ROOM ','房间 ')+room.roomCode)
 para(tr('Share this link to race together.','发送链接，好友点击即可加入。'))
 const field=document.createElement('input');field.id='link';field.readOnly=true;field.value=url;field.onclick=()=>field.select();content.append(field)
 const button=document.createElement('button');button.className='yellow';button.textContent=tr('COPY LINK','复制邀请')
 button.onclick=async()=>{try{await navigator.clipboard.writeText(url)}catch{field.select();if(!document.execCommand('copy'))return}button.textContent=tr('COPIED!','已复制！')}
 content.append(button);button.onclick()
}
$('#top').onclick=async()=>{
 show('top',tr('HIGH SCORES','全球排行榜'));para('…')
 try{
   const res=await client.leaderboards.getTop('global',{limit:20})
   if(mode!=='top')return
   content.replaceChildren()
   const entries=res.entries.filter(e=>!/^VerifyBot-[AB]$/.test(e.displayName)).slice(0,8)
   entries.forEach((e,i)=>line((i+1)+'. '+e.displayName,e.score))
   if(!entries.length)para(tr('Be the first to cash out!','等你来拿首个高分！'))
 }catch{if(mode==='top')content.textContent=tr('Scores unavailable offline.','暂时无法获取榜单。')}
}
let run=null,finished=false,rest=0,sendAt=0,recvAt=0,previous,latest,roomPlayers=[],syncAt=0
const control=new Map()
function reset(){
 g=createRound(g.n+1);seat(g,offline?[myId]:roomPlayers);seq=0;rest=0;finished=false;run=null;previous=latest=null;me=g.p.find(p=>p.id===myId)||g.p[0]
 if(mode==='finish')panel.close()
}
function snapshot(){
 return {n:g.n,t:+g.t.toFixed(3),p:g.p.map(({next,to,...p})=>p),cd:g.items.map(o=>+o.cd.toFixed(2)),events:g.events,seq:g.seq}
}
function receive(s){
 if(!s||room.isHost||s.p?.length!==4||s.cd?.length!==g.items.length||!Number.isFinite(s.t)||s.t<0||s.t>60)return
 if(g.n!==s.n){reset();g.n=s.n}
 if(latest&&s.t<latest.t)return
 previous=latest;latest=s;recvAt=performance.now()
 g.t=s.t;g.seq=s.seq;g.events=s.events;g.items.forEach((o,i)=>o.cd=s.cd[i])
 const old=g.p.find(p=>p.id===myId)
 g.p=s.p.map(p=>({...p}));me=g.p.find(p=>p.id===myId)||g.p[0]
 if(old&&me.id===myId&&Math.hypot(old.x-me.x,old.y-me.y)<32&&!me.stun){
   me.x=old.x*.72+me.x*.28;me.y=old.y*.72+me.y*.28
 }
}
function joinCode(){
 const query=p=>new URLSearchParams(p).get('room')
 let code=query(location.search)||window.iuiu?.channel?.context?.autoRoomCode||window.IUIU_CONFIG?.roomCode||client.debug?.roomCode
 try{code||=query(window.top.location.search)}catch{}
 try{if(document.referrer)code||=query(new URL(document.referrer).search)}catch{}
 return /^[a-z0-9_-]{3,20}$/i.test(code||'')?code.toUpperCase():''
}
async function connect(){
 offline=false;online=false
 try{
   const initialSession=await Promise.race([Promise.resolve(window.iuiu?.getSession?.()).catch(()=>null),new Promise(r=>setTimeout(r,1200))])
   client=createGameClient({...config,initialSession})
   await client.auth.ensureSession()
   const code=joinCode()
   const opts={initialPlayerState:{x:0,y:0,d:0,ready:false},stateThrottleMs:50,autoReconnect:true}
   if(code)room=await client.rooms.join(code,opts)
   else{
     const list=await client.rooms.listPublic()
     const open=list.find(r=>r.name==='Cart Clash'&&r.playerCount>0&&r.playerCount<4)
     room=open?await client.rooms.join(open.roomCode,opts):await client.rooms.create({name:'Cart Clash',maxPlayers:4,isPublic:true},opts)
   }
   online=room.connected;myId=room.myPlayerId
   g=createRound();seat(g,[myId]);me=g.p[0];seq=0;finished=false;run=null;latest=previous=null
   room.onStatusChange(status=>{online=status==='connected'})
   room.onPlayersChange(list=>{
     roomPlayers=list.filter(q=>q.connected!==false&&!q.isBot).map(q=>q.playerId)
     if(!roomPlayers.includes(myId))roomPlayers.push(myId)
     control.clear()
     for(const q of list)control.set(q.playerId,q.state||{})
     if(room.isHost)seat(g,roomPlayers)
   })
   room.onStateChange(state=>receive(state.match))
   room.onHostChange((id,host)=>{if(host){seat(g,roomPlayers);syncAt=0}})
   window.iuiu?.channel?.lifecycle?.gameReady?.()
 }catch(e){
   console.warn('Room connection failed',e.message)
   offline=true;online=false;myId='local';room?.leave();room=null;reset()
   if(params.has('room'))notice(tr('Room unavailable • Practice','房间不可用 · 练习模式'))
 }
}
function startRun(){
 const n=g.n
 run=client.leaderboards.startRun('global').then(r=>g.n===n?r.token:null).catch(()=>null)
}
async function finish(){
 finished=true;rest=0
 const podium=g.p.slice().sort((a,b)=>b.score-a.score)
 show('finish',podium[0].score===me.score&&me.score>0?tr('YOU WIN!','你赢了！'):tr('TIME UP!','时间到！'),offline?tr('REPLAY','再来一局'):tr('OK','确定'))
 podium.forEach((p,i)=>line((i+1)+'. '+label(p),p.score))
 const msg=para(offline?tr('Practice round','练习赛'):tr('Next round in 7s','7 秒后下一局'))
 tone(523,.2);tone(659,.2,.14);tone(784,.35,.28)
 const score=me.score,token=await run
 if(token&&online&&score>0&&Number.isSafeInteger(score)&&score<=15000&&score%25===0){
   try{
     const result=await client.leaderboards.submit('global',score,{runToken:token,metadata:{room:room.roomCode}})
     if(result.accepted&&!result.flagged)msg.textContent+=tr(' • Saved',' · 已上榜')
   }catch{msg.textContent+=tr(' • Not saved',' · 未上传')}
 }
}
function update(dt,now){
 const local=input()
 if(online&&now>=sendAt){
   room.setMyState(local);sendAt=now+52
 }
 if(offline||online&&room.isHost){
   control.set(myId,local)
   if(g.t>0||ready||[...control.values()].some(v=>v.ready)){
     step(g,control,dt)
   }
   me=g.p.find(p=>p.id===myId)||g.p[0]
   if(online&&now>=syncAt){room.setRoomState({match:snapshot()});syncAt=now+85}
   if(online&&g.t>=60&&(rest+=dt)>7)reset()
 }else if(online&&latest&&g.t<60){
   if(me.id===myId&&g.t>0)move(me,local,dt)
   const a=Math.min(1,(now-recvAt)/90)
   if(previous)for(const p of g.p)if(p!==me&&previous.p[p.i].id===p.id){
     for(const k of ['x','y'])p[k]=previous.p[p.i][k]*(1-a)+latest.p[p.i][k]*a
   }
 }
 if(online&&!run&&g.t>0&&g.t<56&&me.id===myId)startRun()
 for(const e of g.events)if(e.id>seq&&e.i===me.i){
   if(e.kind==='pick')tone([523,659,784][e.val])
   else if(e.kind==='pay'){tone(880,.16);tone(1320,.2,.09)}
   else{tone(196,.15);tone(392,.18,.08)}
 }
 seq=g.seq
 if(!finished&&g.t>=60)finish()
}
let shown=''
function hud(){
 const t=Math.ceil(60-g.t),bonus=sale(g.t)
 const text=JSON.stringify([g.t>0,t,me.i,me.bag,...g.p.map(p=>p.id+p.score),online,offline,Math.ceil(me.cd*10)])
 if(text===shown)return
 shown=text
 $('#timer').textContent=t===60?'1:00':'0:'+('0'+t).slice(-2)
 $('.time').style.color=t<=10?'#ff7888':''
 $('#score').textContent=String(me.score).padStart(4,'0')
 slots.forEach((s,i)=>s.classList.toggle('got',!!(me.bag&1<<i)))
 g.p.forEach((p,i)=>{const el=people[i];el.children[1].textContent=label(p);el.lastChild.textContent=p.score})
 $('#status').textContent=online?'● '+room.roomCode+' · '+roomPlayers.length+'/4':offline?tr('PRACTICE','离线练习'):tr('CONNECTING…','连接中…')
 const hint=$('#hint')
 hint.hidden=g.t>0&&me.bag!==7&&!bonus
 hint.innerHTML=g.t===0?tr('<b>MOVE</b> TO START  •  GRAB ALL 3!','<b>移动开局</b> · 抢齐三件商品！'):me.bag===7?tr('<b>↑ CHECKOUT</b> AT THE TOP!','<b>↑ 去顶部收银台结账！</b>'):tr('<b>2× SALE!</b> DOUBLE POINTS','<b>限时促销！</b> 结账双倍积分')
 $('#dash').textContent=me.cd?me.cd.toFixed(1):tr('DASH','冲刺')
 $('#dash').style.background=me.cd?'#65517f':''
}
let last=performance.now(),lag=0
function frame(now){
 lag+=Math.max(0,Math.min(.2,(now-last)/1000));last=now
 while(lag>=1/60){update(1/60,now);lag-=1/60}
 draw($('#board'),g,me,now/1000,sale(g.t));hud();requestAnimationFrame(frame)
}
if(params.has('practice'))offline=true
else connect()
window.addEventListener('pagehide',()=>room?.leave())
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
// Keep time advancing if the host switches tabs to share the invitation.
setInterval(()=>{
 if(!document.hidden||!online||!room?.isHost)return
 const now=performance.now()
 lag+=Math.min(1.5,(now-last)/1000);last=now
 while(lag>=1/60){update(1/60,now);lag-=1/60}
},100)
frame(performance.now())
