;(()=>{
$('wave').innerHTML=[6,12,19,11,24,14,7,13,21,10,16,8,5].map((h,i)=>'<i style="--h:'+h+'px;--d:-'+(i*.23)+'s"></i>').join('')
const title=document.querySelector('#home h1'),letters=[...title.querySelectorAll('span')],canvas=$('swap'),pen=canvas.getContext('2d')
let other=true,busy=false
function sample(){
 pen.clearRect(0,0,canvas.width,canvas.height)
 const frame=canvas.getBoundingClientRect()
 pen.textBaseline='alphabetic'
 for(const l of letters){
  const r=l.getBoundingClientRect(),s=getComputedStyle(l)
  if(!l.textContent)continue
  pen.font=s.fontStyle+' '+s.fontSize+' Inst'
  const m=pen.measureText('H')
  pen.fillText(l.textContent,r.x-frame.x,r.y-frame.y+(r.height+m.actualBoundingBoxAscent)/2)
 }
 const {width:w,height:h}=canvas,mask=pen.getImageData(0,0,w,h).data,points=[]
 const gap=Math.max(2,Math.ceil(w/410))
 for(let x=0;x<w;x+=gap)for(let y=0;y<h*.52;y+=gap)if(mask[(y*w+x)*4+3]>100)points.push([x,y])
 pen.clearRect(0,0,w,h)
 return points
}
function alias(){
 if(busy)return
 canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight
 const from=sample()
 other=!other
 letters.forEach((l,i)=>l.textContent=(other?'Tumsifu':'AaronMoise')[i]||'')
 title.querySelector('em').style.fontStyle=other?'normal':'italic'
 title.querySelector('em').style.marginLeft=other?'0':''
 title.childNodes[5].textContent=other?'':' '
 title.setAttribute('aria-label',other?'Tumsifu':'Aaron Moise')
 $('alias').firstChild.textContent=other?'Also Aaron Moise':'In Tanzania, I’m Tumsifu'
 const to=sample()
 if(reduced||!to.length||!from.length)return
 busy=true;title.style.opacity=0
 const start=performance.now(),n=Math.max(from.length,to.length),colors=['#db2142','#007651','#084bb6','#fffbdd','#141414']
 function fly(t){
  const u=Math.min(1,(t-start)/1390),e=u*u*(3-2*u),pulse=Math.sin(Math.PI*u)
  pen.clearRect(0,0,canvas.width,canvas.height)
  for(let i=0;i<n;i++){
   const a=from[Math.floor(i*from.length/n)],b=to[Math.floor(i*to.length/n)]
   const x=a[0]*(1-e)+b[0]*e+Math.sin(i*71+u*6)*pulse*canvas.width*.067
   const y=a[1]*(1-e)+b[1]*e+Math.cos(i*31+u*4)*pulse*canvas.height*.105
   pen.fillStyle=colors[i%5];pen.beginPath();pen.arc(x,y,Math.max(1.6,canvas.width/580),0,7);pen.fill()
  }
  title.style.opacity=Math.max(0,1-u*8,u*8-7)
  canvas.style.opacity=Math.min(1,u*9,(1-u)*9)
  if(u<1)requestAnimationFrame(fly)
  else{title.style.opacity='';busy=false}
 }
 requestAnimationFrame(fly)
}
title.onclick=$('alias').onclick=alias
const ideas=[
 ['Swahili',25,20,'Swahili was the first language I spoke. If I learn it again as an adult, how much of it will feel like remembering?'],
 ['Snow',72,16,'There’s a split second on a snowboard when the board goes flat between edges. I could spend an entire day trying to get that one moment right.'],
 ['Technology',77,55,'I want to see things happen in my lifetime that sound ridiculous today. One of my favourite things about technology is watching something go from “there’s no way” to “of course we can do that.”'],
 ['Time',53,81,'I’m convinced the journey is the reward. I’m also in a huge hurry. I think about that a lot.'],
 ['Spanish',20,67,'I started learning Spanish in Salento. My favourite measure of progress is how long I can talk before I have to rehearse the next sentence in my head.'],
 ['Agency',48,43,'I love people who make things happen. Who’s the person in your group who actually gets everyone on the plane?']
]
const map=$('skyMap')
$('dust').innerHTML=Array.from({length:245},(_,i)=>'<circle cx="'+Math.random()*500+'" cy="'+Math.random()*500+'" fill="#fff3d7" opacity="'+Math.random()+'" r="'+(i%7===0?1.4:.65)+'"/>').join('')
let current=0
function constellation(){
 $('threads').setAttribute('d',[0,1,2,3,4,0,5,2,1,5,3].map((j,i)=>(i?'L':'M')+ideas[j][1]*5+' '+(ideas[j][2]*5-10)).join(''))
}
function select(i){
 current=i
 $('wonder').innerHTML='<p>'+ideas[i][3]+'</p>'
 if(!reduced)$('wonder').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320})
 Array.from(map.querySelectorAll('button')).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
ideas.forEach((v,i)=>{
 const b=document.createElement('button');map.append(b);b.textContent=v[0]
 function place(){b.style.left=v[1]+'%';b.style.top=v[2]+'%';constellation()}
 place();b.onclick=()=>select(i)
 b.onpointerdown=e=>b.setPointerCapture(e.pointerId)
 b.onpointermove=e=>{
  if(!b.hasPointerCapture(e.pointerId))return
  const r=map.getBoundingClientRect()
  v[1]=Math.max(16,Math.min(84,(e.clientX-r.left)*100/r.width))
  v[2]=Math.max(10,Math.min(90,(e.clientY-r.top)*100/r.height))
  place()
 }
})
select(3);$('another').onclick=()=>select((current+1)%ideas.length)
let num=128
function bits(value,message){
 num=value&255
 $('carry').textContent='Carry '+(value>>8)
 $('decimal').textContent=num
 $('bitStory').textContent=message
 Array.from($('bits').children).forEach((b,i)=>{
  const weight=128>>i,one=!!(num&weight)
  b.setAttribute('aria-pressed',one);b.setAttribute('aria-label','Bit worth '+weight)
  b.innerHTML=Number(one)+'<small>'+weight+'</small>'
 })
}
for(let i=0;i<8;i++){
 const b=document.createElement('button');$('bits').append(b)
 b.onclick=()=>bits(num^(128>>i),'Each switch adds its value when it’s on. The eight together can hold any number from 0 to 255.')
}
Array.from($('ops').children).forEach((b,i)=>b.onclick=()=>{
 const v=[num+1,num*2,num^255,128][i]
 bits(v,v>255?'That ninth bit goes into Carry. The eight switches keep '+(v&255)+'.':['Add one. Each full bit carries into the next.','Every bit moves one place to the left.','On becomes off. Off becomes on. Try it again.','Try doubling 128. Where does the 1 go?'][i])
})
bits(128,$('bitStory').textContent)
})()

;(()=>{
const pitch=$('pitch'),g=pitch.getContext('2d'),keys=new Set()
let player=360,goal=360,bot=360,red=0,blue=0,live=false,prev=0,raf=0,x=360,y=450,vx=0,vy=0,hit=0
function box(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function circle(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function rod(cx,y,kit){
 box(0,y-7,720,20,0,'#00191850')
 box(0,y-9,720,16,0,'#788989')
 box(0,y-6,720,5,0,'#f9efd8')
 for(const offset of [-224,0,224]){
  const x=cx+offset
  box(x-38,y-29,82,82,15,'#00191860')
  box(x-41,y-40,82,80,14,'#10171c')
  box(x-41,y-36,82,68,12,kit)
  box(x-35,y-33,70,6,3,'#fff7')
  for(const p of [-34,28])box(x+p,y-28,6,56,3,'#fff6df')
  circle(x,y+2,23,'#0007');circle(x,y-3,21,'#eead71');circle(x,y-6,19,'#362024')
 }
}
let vision=false
function bounceX(z){
 const u=((z-19)%1364+1364)%1364
 return 19+Math.min(u,1364-u)
}
function intercept(){
 return vy<0&&y>233?bounceX(x+vx*(233-y)/vy):x
}
$('vision').onclick=()=>{
 vision=!vision;$('vision').textContent=vision?'Hide ball path':'Show ball path';$('prediction').hidden=!vision
 $('vision').setAttribute('aria-pressed',vision);draw()
}
function draw(){
 box(0,0,720,900,0,'#10634f')
 for(let i=0;i<10;i+=2)box(0,i*90,720,90,0,'#ffffff09')
 g.strokeStyle='#fff6da80';g.lineWidth=4;g.strokeRect(22,20,676,860)
 g.strokeRect(165,-5,390,125);g.strokeRect(165,780,390,125)
 g.beginPath();g.arc(360,450,112,0,7);g.stroke();g.fillStyle='#fff6da88';g.fillRect(22,448,676,4)
 for(let p of [0,880])box(240,p,240,20,4,'#061819')
 if(vision){
  const end=vy<0?(y>233?233:19):(y<667?667:881),dx=live?vx/vy:0
  g.save();g.strokeStyle='#ffe58a';g.setLineDash([9,9]);g.beginPath();g.moveTo(x,y)
  for(let i=1;i<=80;i++){const h=y+(end-y)*i/80;g.lineTo(bounceX(x+dx*(h-y)),h)}
  g.stroke();circle(bounceX(x+dx*(end-y)),end,10,'#ffe58a');g.restore()
 }
 rod(bot,174,'#1679ee');rod(player,726,'#e33042')
 circle(x+5,y+9,20,'#00161566');circle(x,y,19,'#bea978');circle(x-1,y-3,17,'#fff7e0');circle(x-5,y-9,6,'white')
}
function stop(msg){
 live=false;keys.clear();$('call').textContent=msg
 $('serve').textContent=Math.max(red,blue)>=3?'Play again':'Serve the ball'
 $('score').textContent=blue+' : '+red
}
function reset(){red=blue=0;bot=goal=player=x=360;y=450;stop('Your serve');draw()}
function step(dt){
 const clamp=v=>Math.max(273,Math.min(447,v))
 if(keys.size)goal=clamp(goal+(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*600*dt)
 const move=v=>Math.sign(v)*Math.min(Math.abs(v),dt*1080)
 let d=move(goal-player);player+=d
 const aim=intercept()*.55+x*.45,target=clamp(aim-224*Math.round((aim-360)/224)+Math.sin(prev*.006)*78)
 const db=Math.max(-130*dt,Math.min(130*dt,target-bot));bot+=db
 x+=vx*dt;y+=vy*dt
 for(const side of [-1,1]){
  const row=side===1?726:174,cx=side===1?player:bot
  if(Math.abs(y-row)>=59)continue
  for(const offset of [-224,0,224]){
   const gap=x-cx-offset,dy=y-row
   const dx=gap-Math.max(-41,Math.min(41,gap)),dyEdge=dy-Math.max(-40,Math.min(40,dy))
   const distance=Math.hypot(dx,dyEdge)
   if(distance>=19||!distance)continue
   const nx=dx/distance,ny=dyEdge/distance,speed=(side===1?d:db)/dt
   x+=nx*(19-distance);y+=ny*(19-distance)
   const approach=(vx-speed)*nx+vy*ny
   if(approach>=0)continue
   vx-=2*approach*nx;vy-=2*approach*ny
   if(Math.abs(ny)>.85){
    vx=gap*7+vx*.32+speed*.25
    vy=ny*Math.max(365,Math.abs(vy)*1.045)
   }
   vx=Math.min(650,Math.max(-650,vx))
   vy=Math.sign(vy||ny||1)*Math.max(145,Math.min(820,Math.abs(vy)))
   hit++;$('call').textContent=hit+' '+(hit===1?'return':'returns')
  }
 }
 if(x<19){x=19;vx=Math.abs(vx)}
 if(x>701){x=701;vx=-Math.abs(vx)}
 if(y<19||y>881){
  if(x>=259&&x<=461){
   const won=y<19
   if(won)red++;else blue++
   stop(red===3?'You beat the machine!':blue===3?'The machine wins.':won?'Your goal!':'Blue scores.')
  }else{vy*=-1;y=Math.max(19,Math.min(y,881))}
 }
}
function loop(t){
 raf=0
 if(location.hash!=='#table'){stop('Paused');return}
 let dt=Math.min(.04,(t-prev)/1000);prev=t
 while(dt>0&&live){const a=Math.min(dt,.003);step(a);dt-=a}
 draw();if(live)raf=requestAnimationFrame(loop)
}
$('fresh').onclick=reset
$('serve').onclick=()=>{
 if(live){stop('Paused');$('serve').textContent='Resume';return}
 if(Math.max(red,blue)>=3)reset()
 if(!$('serve').textContent.startsWith('Resume')){
  x=360;y=450;vx=(Math.random()-.5)*530;vy=405;hit=0
 }
 $('fresh').hidden=false;$('serve').textContent='Pause';$('call').textContent='You’re red'
 live=true;prev=performance.now();if(!raf)raf=requestAnimationFrame(loop)
 pitch.focus({preventScroll:true})
}
function pointer(e){
 const r=pitch.getBoundingClientRect()
 goal=Math.max(273,Math.min(447,360+((e.clientX-r.left)/r.width-.5)*200))
 if(!live){player=goal;draw()}
}
pitch.onpointerdown=e=>{pitch.setPointerCapture(e.pointerId);pointer(e)}
pitch.onpointermove=e=>{if(e.pointerType==='mouse'||pitch.hasPointerCapture(e.pointerId))pointer(e)}
addEventListener('keydown',e=>{
 if(location.hash!=='#table'||$('radio').open||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();keys.add(e.key)
 if(!live){player=goal=e.key==='ArrowLeft'?273:447;draw()}
})
addEventListener('keyup',e=>keys.delete(e.key))
addEventListener('blur',()=>keys.clear())
draw()
})()
