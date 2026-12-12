;(()=>{
const loom=$('beads'),ctx=loom.getContext('2d'),size=1100,TAU=Math.PI*2
if(phone.matches){loom.width=loom.height=660;ctx.scale(.6,.6)}
const colors=['#e22d42','#fbf2dc','#177fd4','#12af81','#182331','#ffc454','#74ceff']
const beads=[],pointer={x:0,y:0,inside:false}
let page='',stage='',last=0,animation=0,seed=400,elapsed=0,change=0
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const images=colors.map(c=>{
 const tile=document.createElement('canvas');tile.width=tile.height=48
 const g=tile.getContext('2d')
 g.fillStyle=c;g.beginPath();g.roundRect(3,4,42,40,15);g.fill()
 let shine=g.createRadialGradient(14,10,1,22,18,26)
 shine.addColorStop(0,'#ffffffa8');shine.addColorStop(.27,'#ffffff1c');shine.addColorStop(.56,'#00000000');shine.addColorStop(.89,'#060d2090');shine.addColorStop(1,'#000313df')
 g.fillStyle=shine;g.fill()
 g.fillStyle='#06122e99';g.beginPath();g.arc(25,23,4,0,TAU);g.fill()
 return tile
})
for(let i=0;i<2352;i++)beads.push({x:550,y:550,vx:0,vy:0,r:0,t:random()*TAU})
function design(){
 let i=0
 const add=(x,y,r,c,a=0)=>Object.assign(beads[i++],{tx:x,ty:y,tr:r,col:c,angle:a})
 if(page==='journey'){
  for(let j=0;j<28;j++)for(let k=0;k<84;k++){
   const u=k/83,peak=190+Math.max(0,Math.abs(u-.54)-.095)*780+18*Math.sin(u*14)+6*Math.cos(u*86)
   const y=peak+(905-peak)*j/28+Math.sin(u*11+j*.19)*14
   let c=j<4+Math.cos(u*55)*1.2?1:j<12?2:j<18?3:j<23?4:0
   if(j===17||j===23)c=1
   if(Math.abs(k-45-Math.sin(j*.56)*j*.74)<1.5)c=5
   add(68+k*11.6,y,12.7,c)
  }
 }else if(page==='agency'){
  for(let j=0;j<28;j++)for(let k=0;k<84;k++){
   const u=(k+1)/84,r=24+u**.72*458,a=TAU*j/28+u*2.95
   add(550+Math.cos(a)*r,550+Math.sin(a)*r,6+u*12,k%20===0?5:[0,1,2,3,1,0,4][j%7],a)
  }
 }else if(page==='potential'){
  let tier=+$('pyramid').dataset.tier
  for(let j=0;j<48;j++)for(let k=0;k<2*j+2;k++){
   const level=Math.min(4,Math.floor(j/9.6)),sel=level===tier
   add(550+(k-j-.5)*10,75+j*18+(level-tier)*8,sel?15:12,[0,2,3,5,1][level],0)
   beads[i-1].dim=!sel
  }
 }else{
  const v=+$('compress').value/100
  for(let j=0;j<28;j++)for(let k=0;k<84;k++){
   const u=k/83,m=(j-13.5)/13.5,b=(u-.75+.65*v)/(.25+.65*v),f=Math.max(0,b)
   const y=550+m*(155+288*f*f*(.3+.7*v))+28*Math.sin(u*8)+f*37*Math.sin(7*m)
   add(72+k*11.5,y,12.7,b<0?((j%7===0)?1:0):[1,2,3,5][Math.floor(j/7)],0)
  }
 }
}
function tick(t){
 animation=0
 if(active!=='beliefs'||document.hidden)return
 const dt=Math.min(1.6,(t-last)/16.67)||1;last=t
 const next=document.body.dataset.view||'journey',key=next+$('pyramid').dataset.tier+$('compress').value
 if(stage!==key){
  if(page!==next){change=t;pointer.x=pointer.y=550}
  page=next;stage=key
  design()
 }
 ctx.clearRect(0,0,size,size)
 if(!reduced)elapsed+=dt*.006
 const spin=page==='agency'?elapsed*.09:0
 const co=Math.cos(spin),si=Math.sin(spin)
 let n=0
 for(const b of beads){
  const wave=page==='journey'?Math.sin(b.tx*.01+elapsed*3)*5:0
  let x=550+(b.tx-550)*co-(b.ty-550)*si,y=550+(b.tx-550)*si+(b.ty-550)*co+wave
  let glow=0
  if(!reduced){
   if(page==='journey'&&b.col===5){
    const row=Math.floor(n/84),progress=step?27-step*9:27-((t-change)/220%34)
    glow=Math.exp(-((row-progress)**2)/5)*(step?1.2+.4*Math.sin(elapsed*9):1)
   }else if(page==='agency'){
    const d=Math.hypot(x-pointer.x,y-pointer.y),front=(t-change)*.46
    glow=Math.exp(-((d-front)**2)/5400)
    x+=glow*(x-pointer.x)*42/(1+d);y+=glow*(y-pointer.y)*42/(1+d)
   }else if(page==='time'){
    glow=Math.exp(-((n%84-(elapsed*36%100))**2)/20)*.52
   }else if(page==='potential'&&!b.dim){
    glow=.22*(1+Math.sin(elapsed*4-b.tx*.006))
   }
  }
  if(reduced){b.x=x;b.y=y;b.r=b.tr}
  else{
   const k=.038+.009*Math.sin(b.t)
   b.vx=(b.vx+(x-b.x)*k*dt)*Math.pow(.808,dt);b.vy=(b.vy+(y-b.y)*k*dt)*Math.pow(.808,dt)
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=(b.tr-b.r)*.14*dt
  }
  ctx.globalAlpha=page==='potential'&&b.dim?.52:1
  const r=b.r*.5*(1+glow*.83)
  ctx.drawImage(images[glow>.72?1:b.col],b.x-r,b.y-r,r*2,r*2)
  n++
 }
 if(!reduced)animation=requestAnimationFrame(tick)
}
function wake(){if(!animation&&active==='beliefs')animation=requestAnimationFrame(tick)}
const observer=new MutationObserver(wake)
observer.observe(document.body,{attributes:true,attributeFilter:['data-page']})
observer.observe($('pyramid'),{attributes:true})
$('compress').addEventListener('input',wake)
document.addEventListener('visibilitychange',wake)
let step=0
function reveal(el){
 if(!reduced)el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340})
 wake()
}
const chapters=[$('hike').innerHTML,
 '<p>I went to a Brazilian jiu-jitsu class. The wrestling coach kept asking me to join in. I had one year left at Queen’s and I wanted to compete in something.</p>',
 '<p>I spent the summer lifting and showing up to practice. By the time I tried out, I’d already spent months doing the thing I was hoping I’d get to do.</p>',
 '<p>I made the team. I got to compete in a few tournaments before I got hurt near the end of the season. And here I am telling you about the guy who invited me to practice.</p>']
$('trail').onclick=()=>{
 step=(step+1)%4
 $('hike').innerHTML=chapters[step]
 $('trail').textContent=['Follow the trail ↑','The summer ↑','The team ↑','Back to the start ↺'][step]
 change=performance.now()
 reveal($('hike'))
}
function chooseTime(e){
 const r=loom.getBoundingClientRect()
 $('compress').value=Math.round(100*(e.clientX-r.left)/r.width)
 $('compress').dispatchEvent(new Event('input'))
}
loom.onpointermove=e=>{if(page==='time'&&loom.hasPointerCapture(e.pointerId))chooseTime(e)}
loom.onpointerdown=e=>{
 const rect=loom.getBoundingClientRect()
 pointer.x=(e.clientX-rect.left)/rect.width*size
 pointer.y=(e.clientY-rect.top)/rect.height*size
 if(page==='time'){loom.setPointerCapture(e.pointerId);chooseTime(e);return}
 if(page==='journey')return $('trail').click()

 change=performance.now()
 wake()
}
wake()
})()
