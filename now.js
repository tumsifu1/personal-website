;(()=>{
function mount(){
 observer.disconnect()
const stops=[
 ['Snow','The moment between turns.','There’s a split second when my snowboard goes flat between edges. I’m trying to make that moment feel effortless.'],
 ['Work','Work.','A founding account executive helping build a startup.'],
 ['Languages','Two conversations at once.','I’m reading L’Étranger in French. In Spanish, I’d love to get through a conversation without spending half of it rehearsing what I’m going to say next.'],
 ['Strength','Strength.','I go to the gym because it’s the foundation for everything else. You’ve got to take care of yourself before you can take care of the rest.'],
 ['New York','June 2027, if all goes to plan.','I’m moving to New York for the people I haven’t met yet. What I’ll miss most about Utah is right here in the background.']
]
const skies=[['#81bded','#f4f1df'],['#f5ab87','#ffe8bc'],['#9ab4dc','#ffcebf'],['#5d6eb0','#ffbd82'],['#1f3260','#f5958a']]
let seed=388
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
let peaks='',trees='',stars=''
for(let i=0;i<120;i++)stars+='<circle cx="'+rnd()*1200+'" cy="'+rnd()*175+'" r="'+(rnd()*1.45+.3)+'"/>'
for(let [x,y,w] of [[80,87,259],[370,60,250],[710,94,241],[1110,67,284],[510,140,305],[920,131,381],[150,167,409]]){
 let edge='M'+x+' '+y,cap=edge
 for(let j=1;j<=22;j++)edge+='L'+(x+j*w/22)+' '+(y+j*9+rnd()*22)
 edge+='V400H'+(x-w)+'V'+(y+220)
 for(let j=22;j>0;j--)edge+='L'+(x-j*w/22)+' '+(y+j*9+rnd()*22)
 for(let j=1;j<13;j++)cap+='L'+(x+j*w/44)+' '+(y+j*5+rnd()*8)
 cap+='l-26 -10 0 10 -29 -25 7 24 -26 -30 -19 6 -3 19 -25 0 -35 30 4 -18 -34 21Z'
 peaks+='<path fill="url(#face)" d="'+edge+'Z"/><path fill="#224770" opacity=".68" d="M'+x+' '+y+'l-30 83 25 -12 -34 87 32 -18 -37 175H'+(x+w)+'Z"/><path d="'+cap+'" fill="#edfaff"/>'
}
for(let j=0;j<3;j++){
 let color=['#386882','#1c435f','#0a273e'][j],height=x=>239+42*j+Math.sin(x/232+j*1.8)*34
 let ridge='M-10 355'
 for(let x=-10;x<=1220;x+=phone.matches?12:5){
  const y=height(x),h=(.4+rnd())*(13+14*j)
  ridge+='L'+x+' '+y
  trees+='<path fill="'+color+'" transform="translate('+x+' '+y+') scale('+h/100+')" d="M0 -100L-16 -57H-9L-23 -29H-14L-29 3H29L14 -29H23L9 -57H16Z"/>'
 }
 trees+='<path fill="'+color+'" d="'+ridge+'V360Z"/>'
}
$('peaks').innerHTML=peaks;$('pines').innerHTML=trees;$('starsNow').innerHTML=stars
const input=$('ride'),car=$('car'),note=$('note')
let silhouette=''
for(let i=0;i<33;i++){
 const x=722+i*15,h=34+rnd()*86+Math.sin(i*.85)*20
 silhouette+='<rect x="'+x+'" y="'+(341-h)+'" width="16" height="'+h+'" fill="#0e2138"/>'
 for(let j=1;j<h/8;j++)if(rnd()>.35)silhouette+='<rect x="'+(x+3)+'" y="'+(342-h+j*7)+'" width="6" height="1.2" fill="#ffcd7b"/>'
}
$('city').innerHTML=silhouette+'<path fill="#09192c" d="M850 340V203H856V182H861V162H865V145H872L874 87 876 145H883V162H887V182H892V203H898V340ZM1068 340L1073 144H1083L1085 85 1087 144H1097L1102 340Z"/><path stroke="#ffd487" stroke-dasharray="3 4" stroke-width="2" d="M866 187V315M874 187V315M882 187V315M1080 151V315M1090 151V315"/>'
const snow=$('snowfall'),ctx=snow.getContext('2d'),flakes=Array.from({length:phone.matches?44:100},()=>[rnd(),rnd(),.2+rnd()*.75])
let snowFrame
function fall(t){
 snowFrame=null
 if(active!=='now'||document.hidden||reduced)return
 const w=snow.width,h=snow.height
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff'
 for(const [u,v,s] of flakes){
  ctx.globalAlpha=s*.85;ctx.beginPath();ctx.arc((u*w+t*.014*s+Math.sin(t*.001+u*10)*18)%w,(v*h+t*.075*s)%h,3*s,0,Math.PI*2);ctx.fill()
 }
 snowFrame=requestAnimationFrame(fall)
}
snow.width=phone.matches?760:1400;snow.height=phone.matches?390:500
function wake(){if(!snowFrame&&active==='now')snowFrame=requestAnimationFrame(fall)}
new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:['data-page']})
document.addEventListener('visibilitychange',wake);wake()
let current=-1,position=0,frame=0
function slide(t){
 position=t
 car.style.left=t*100+'%';car.style.top=(57+324*t-364*t*t)/340*100+'%'
}
function glide(t){
 cancelAnimationFrame(frame)
 if(reduced||$('range').classList.contains('tracking'))return slide(t)
 const from=position,start=performance.now()
 function step(time){
  const f=Math.max(0,Math.min(1,(time-start)/700))
  slide(from+(t-from)*(.5-.5*Math.cos(Math.PI*f)))
  if(f<1)frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
function update(value){
 const n=Math.round(value/100),t=.1+value*.002
 glide(t)
 $('mountains').style.transform='translateX('+(-41.16*value/400)+'%)'
 $('city').style.opacity=Math.max(0,(value-300)/100)
 $('pines').style.transform='translateX('+(1-2*t)+'%)'
 if(n===current)return
 current=n
 $('stopCount').textContent=pad(n+1)+' / 05'
 $('range').style.setProperty('--skyA',skies[n][0]);$('range').style.setProperty('--skyB',skies[n][1])
 $('carNum').textContent=pad(n+1)
 input.setAttribute('aria-valuetext',stops[n][0])
 note.children[0].textContent=stops[n][1];note.children[1].textContent=stops[n][2]
 if(!reduced&&!phone.matches)note.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:340})
 Array.from($('stops').children).forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
}
function select(n){
 $('range').classList.remove('tracking')
 input.value=Math.min(4,Math.max(n,0))*100
 update(+input.value)
}
stops.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.dataset.num=pad(i+1);b.onclick=()=>select(i);$('stops').append(b)
})
const range=$('range')
$('backStop').onclick=()=>select((current+4)%5)
$('nextStop').onclick=()=>select((current+1)%5)
let pointer=null
function track(e){
 const rect=range.getBoundingClientRect()
 input.value=((e.clientX-rect.left)/rect.width-.1)*500
 update(+input.value)
}
range.onpointerdown=e=>{
 if(pointer!==null||e.button!==0)return
 e.preventDefault();input.focus({preventScroll:true})
 pointer=e.pointerId;range.setPointerCapture(pointer)
 range.classList.add('tracking');track(e)
}
range.onpointermove=e=>{if(pointer===e.pointerId)track(e)}
range.onpointerup=range.onpointercancel=range.onlostpointercapture=e=>{
 if(pointer!==e.pointerId)return
 pointer=null;select(current)
}
input.oninput=()=>update(+input.value)
input.onchange=()=>select(current)
input.onkeydown=e=>{
 if(/^Arrow/.test(e.key)){e.preventDefault();select(current+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1))}
}
select(0)
}
const observer=new MutationObserver(()=>{if(active==='now')mount()})
if(active==='now')mount()
else observer.observe(document.body,{attributes:true,attributeFilter:['data-page']})
})()
