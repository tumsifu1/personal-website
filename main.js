const $=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const story=[
['Tarakea','Tanzania','Under Kilimanjaro','In Tanzania, people call me Tumsifu. That’s my name. I was born in Tarakea, right below Mount Kilimanjaro.','I’m Chagga and Maasai. For the first seven years of my life, I spoke Swahili.'],
['Delaware','United States','School in Delaware','I spent part of elementary school in Delaware.','For me, finishing a semester often meant packing up and going to school in a different country.'],
['New Brunswick','Canada','Back and forth','One semester in Delaware, one semester in New Brunswick.','I went back and forth like that until grade six, when we moved across Canada.'],
['Vancouver','British Columbia','All the way west','In grade six I moved to Mount Pleasant in Vancouver. Grade seven was in Osoyoos. In grade eight I landed on Salt Spring Island, where I stayed through high school.'],
['Queen’s','Kingston · 2020 to 2025','I googled “top 10 majors.”','That’s honestly how I started. I knew I was ambitious. My logic was pretty simple. Pick the hardest thing and figure the rest out later.','I studied computer engineering in the Innovation Stream at Queen’s. I designed a RISC CPU, worked on a robotic foosball table for capstone and studied how to start a company. I was also the IT lead for our National Society of Black Engineers chapter.'],
['Ericsson','Ottawa · 2023 to 2024','Sixteen months in 5G','At Ericsson I wrote Java, built an API and worked on how we ran jobs across a bunch of machines. I spent a lot of time trying to keep our Jenkins pipelines running.','A couple of years later, I’d be talking to engineers about that exact problem for a living.'],
['The jacket','Campus Equipment Outfitters · 2024 to 2025','Thirty people and a lot of jackets','I ran Campus Equipment Outfitters, a university-owned, student-run clothing business at Queen’s. We had a team of 30 and did over CA$500,000 in revenue.','My favourite part was planning a jacket pickup. Where do people walk in? Where’s the line going to back up? How do you get everyone through without it turning into chaos? I loved thinking about that stuff.'],
['Wrestling','Queen’s varsity · 82 kg','One year left. Why not?','I played basketball and volleyball in high school. Going into my last year of university I wanted to compete again. I’d never wrestled.','I was doing Brazilian jiu-jitsu when the wrestling coach started asking me to join in. I kept showing up all summer, lifted, tried out and made the team. I got to compete in several tournaments. Sadly, I got injured near the end of the season.'],
['Redo','Salt Lake City · 2025 to 2026','Four suitcases','After graduation, I packed my life into four suitcases and moved to Utah to join a startup called Redo. I wanted more opportunity. I started as a sales engineer, became a founding account executive and eventually worked in partnerships with agencies and technology companies in the Shopify ecosystem.','I’m technical and I’m a people person. I didn’t sit down one day and decide I was going into sales. It almost felt like the market pulled me into it.'],
['Namespace','Founding account executive · 2026 to now','Back to builds','At Namespace I talk to engineering teams about how much time they spend waiting for their software to build and their tests to run. I remember being on the other side of that conversation at Ericsson.','I want to start a company of my own one day. Right now, I’m learning as much as I can.']]
const phone=matchMedia('(max-width:850px)')
history.scrollRestoration='manual'
let index=0
const pad=n=>String(n).padStart(2,'0')
const palette=['#b71830','#17489b','#006543','#151d23']
function show(n,direction=1){
 index=(n+story.length)%story.length
 const [label,place,title,...body]=story[index],el=$('chapter')
 el.innerHTML='<div class="label">'+pad(index+1)+' / '+label+'</div><h3>'+title+'</h3>'+body.map(p=>'<p>'+p+'</p>').join('')+'<small>'+place+'</small>'
 el.style.backgroundColor=palette[index%4]
 document.querySelector('.behind').style.background=palette[(index+1)%4]
 if(!reduced)el.animate([{transform:'translateX('+direction*75+'px) rotate('+direction*6+'deg)',opacity:0},{transform:'none',opacity:1}],{duration:370,easing:'ease-out'})
 window.cardPlay?.(index,el)
 if(innerWidth<=850&&activeStory()){
  const list=$('chapters'),current=list.children[index]
  list.scrollTo({left:current.offsetLeft-list.offsetLeft-(list.clientWidth-current.offsetWidth)/2,behavior:reduced?'instant':'smooth'})
 }
 function activeStory(){return !$('story').hidden}
 $('count').textContent=pad(index+1)+' / '+story.length
 Array.from($('chapters').children).forEach((b,i)=>b.setAttribute('aria-pressed',index===i))
}
story.forEach(([label],i)=>{let el=document.createElement('button');el.className='chapter';el.textContent=label;el.onclick=()=>show(i,i<index?-1:1);$('chapters').append(el)})
show(0);$('next').onclick=()=>show(index+1);$('prev').onclick=()=>show(index-1,-1)
const card=$('chapter')
let down=null
card.onpointerdown=e=>{if(e.target.closest('button,a,input'))return;down=e.clientX;card.setPointerCapture(e.pointerId)}
card.onpointermove=e=>{if(down===null||reduced)return;let v=e.clientX-down;card.style.transform='translateX('+v+'px) rotate('+v/26+'deg)'}
card.onpointerup=e=>{if(down===null)return;let diff=e.clientX-down;card.style.transform='';if(down!==null&&Math.abs(diff)>42){let d=diff<0?1:-1;show(index+d,d)}down=null}
card.onpointercancel=()=>{down=null;card.style.transform=''}
const pages=[...document.querySelectorAll('.page')]
let active='home'
function route(){
 let name=location.hash.slice(1)||'home'
 if(name==='beliefs')name='journey'
 const sub=[...document.querySelectorAll('.sub')].find(e=>e.dataset.id===name)
 let target=sub?.closest('.page')||pages.find(e=>e.id===name)||$('home')
 const dir=pages.indexOf(target)>=pages.indexOf($(active))?1:-1
 active=target.id
 pages.forEach(el=>el.hidden=el!==target)
 target.querySelectorAll('.sub').forEach(el=>el.hidden=el!==sub)
 document.querySelectorAll('nav a,.subnav a').forEach(el=>{if(el.hash==='#'+(el.closest('nav')?active:name))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')})
 $('pyramid').hidden=name!=='potential'
 $('trail').hidden=name!=='journey'

 $('beads').dataset.view=name
 if(name==='world')window.openGlobe?.()
 document.body.dataset.page=active;document.body.dataset.view=name
 $('links').classList.remove('open');$('menu').setAttribute('aria-expanded','false')
 window.scrollTo({top:0,left:0,behavior:'instant'})
 if(!reduced&&!phone.matches&&(sub||target).animate)(sub||target).animate([{opacity:.1,transform:'translateX('+dir*50+'px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'})
 if(active==='home'){resize();if(!skyFrame&&!reduced)skyFrame=requestAnimationFrame(flock);else if(reduced)flock(0)}
}
document.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();history.pushState(null,'',a.hash);route()})
window.onpopstate=route
window.addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT'||$('radio').open||location.hash==='#table'&&e.key.startsWith('Arrow'))return
 if(e.target.tagName==='INPUT'||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'){location.hash='home';return}
 if(!['ArrowRight','ArrowLeft'].includes(e.key))return
 let d=e.key==='ArrowRight'?1:-1
 if(e.target.closest('.animal'))return
 if(active==='now')return document.querySelectorAll('#stops button')[(Array.from(document.querySelectorAll('#stops button')).findIndex(b=>b.getAttribute('aria-pressed')==='true')+d+5)%5].click()
 if(active==='story')return show(index+d,d)
 const tabs=[...$(active).querySelectorAll('.subnav a')]
 if(tabs.length)tabs[(tabs.findIndex(a=>a.hash===location.hash)+d+tabs.length)%tabs.length].click()
 else if(active==='home'&&d>0)document.querySelector('#links a').click()
})
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('links').classList.toggle('open'))
$('links').onclick=()=>{$('links').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}
let phase=1,goal=1,transition=0,stamp=0
const twilight=document.querySelector('.dusk'),sky=document.querySelector('.night'),moon=document.querySelector('.moon')
function smooth(a,b,x){
 const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)
}
function light(t){
 const delta=Math.min(64,t-stamp)/3400;stamp=t
 phase=reduced||active!=='home'?goal:phase+Math.sign(goal-phase)*Math.min(Math.abs(goal-phase),delta)
 const evening=smooth(0,.45,phase),midnight=smooth(.48,1,phase)
 twilight.style.opacity=evening
 sky.style.opacity=midnight
 sky.style.setProperty('--horizon',(-40+160*smooth(.34,.96,phase))+'%')
 moon.style.opacity=smooth(.63,.9,phase)
 moon.style.transform='translate('+((1-midnight)*-13)+'vw,'+((1-midnight)*27)+'vh) rotate('+(-28+midnight*42)+'deg)'
 document.documentElement.classList.toggle('dark',phase>=.6)
 document.body.classList.toggle('evening',phase>.27)
 transition=phase===goal?0:requestAnimationFrame(light);if(reduced)flock(t)
}
$('theme').onclick=()=>{
 document.body.classList.remove('firstNight')
 goal=1-goal
 const label=goal?'Switch to day':'Switch to night'
 $('theme').title=label;$('theme').setAttribute('aria-label',label)
 $('theme').textContent=goal?'☀︎':'☾'
 if(!transition){stamp=performance.now();light(stamp)}
}
const pinpoints=Array.from({length:phone.matches?95:210},()=>[Math.random(),Math.random()*.44,Math.random()*6.28,Math.random()*2.4+.6])
const glints=Array.from({length:phone.matches?16:44},()=>[Math.random(),.71+Math.random()*.145,Math.random()*6.28])
function starfield(t){
 const dark=smooth(.51,.98,phase)
 if(!dark)return
 const w=cv.width,h=cv.height
 p.save();p.fillStyle='#fffce7'
 for(const [u,v,k,r] of pinpoints){
  const m=.5+.5*Math.sin(t*.00145+k+v*14)
  p.globalAlpha=dark*m*m*.9
  p.beginPath();p.arc(u*w,v*h,r,0,7);p.fill()
  if(r>2.7&&m>.9){p.fillRect(u*w-9,v*h-1,18,2);p.fillRect(u*w-1,v*h-9,2,18)}
 }
 if(!reduced){
  function meteor(pass,u,v,direction){
   if(pass<0||pass>1)return
   const x=w*(u+direction*.28*pass),y=h*(v+.18*pass)
   p.globalAlpha=dark*Math.sin(pass*Math.PI)
   const tailX=x-direction*w*.11,tailY=y-h*.071
   const trail=p.createLinearGradient(x,y,tailX,tailY)
   trail.addColorStop(0,'white');trail.addColorStop(1,'#fff0')
   p.strokeStyle=trail;p.lineWidth=2.3;p.beginPath();p.moveTo(x,y);p.lineTo(tailX,tailY);p.stroke()
   p.beginPath();p.arc(x,y,3,0,7);p.fill()
  }
  meteor((t%12100)/1250,.79,.05,-1)
  for(let i=showers.length-1;i>=0;i--){
   const [start,u,v]=showers[i],progress=(t-start)/1000
   if(progress>1)showers.splice(i,1)
   else meteor(progress,u,v,u>.5?-1:1)
  }
 }
 p.fillStyle='#fff1a1';p.shadowColor='#e9ff60';p.shadowBlur=10
 for(const [u,v,k] of glints){
  p.globalAlpha=dark*Math.pow(.5+.5*Math.sin(t*.0018+k*6),4)
  p.beginPath();p.arc(u*w+12*Math.cos(t*.0007+k),v*h+14*Math.sin(t*.0009+k),2.8,0,7);p.fill()
 }
 p.restore()
}
let cv=$('birds'),p=cv.getContext('2d'),dx=0,dy=0
let skyFrame=0,starScale=2,lastSky=-100
function resize(){
 if(active!=='home')return
 starScale=phone.matches?1.35:Math.min(2,devicePixelRatio||1)
 const w=Math.round(cv.clientWidth*starScale),h=Math.round(cv.clientHeight*starScale)
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;lastSky=-100}
}
resize();addEventListener('resize',resize)
if(!reduced){$('home').onpointermove=e=>{if(dragPeak||e.pointerType==='touch')return;dx=(e.clientX/innerWidth-.5)*12;dy=(e.clientY/innerHeight-.5)*9;document.querySelector('.scene').style.transform='translate('+dx+'px,'+dy+'px) scale(1.02)'}}
const showers=[],birds=[];function flock(t){
 if(active==="home" && scrollY<cv.clientHeight&&(reduced||t-lastSky>=30)){
 lastSky=t
 p.clearRect(0,0,cv.width,cv.height);starfield(t);p.globalAlpha=1-smooth(.29,.64,phase);p.strokeStyle=getComputedStyle(document.body).color;p.lineWidth=2.6
 for(let j=birds.length-1;j>=0;j--){
 const [x,y,start,u,v]=birds[j],age=(t-start)/4
 if(age>1200){birds.splice(j,1);continue}
 let a=x+age*u,b=y-age*v,h=Math.cos(age*.035+j)*10
 p.beginPath();p.moveTo(a-13,b-h);p.quadraticCurveTo(a-7,b-h-5,a,b);p.quadraticCurveTo(a+7,b-h-5,a+13,b-h);p.stroke()
}
for(let i=0;i<7;i++){
 let a=(.655+.037*i+.037*Math.sin(t/13000)+.015*Math.cos(i*65))*cv.width,b=(.426-.021*i+.034*Math.sin(i*7.1))*cv.height
 if(innerWidth<650){a-=cv.width*.12;b+=cv.height*.02}
 let l=8+6*Math.cos(7*i)+innerWidth*.004,h=l*(.36+.35*Math.sin(t/370+5*i))
 p.beginPath();p.moveTo(a-l,b-h);p.quadraticCurveTo(a-l*.45,b-h-3,a,b);p.quadraticCurveTo(a+l*.46,b-h-4,a+l,b-h);p.stroke()
 }p.globalAlpha=1}
 if(!reduced&&active==='home')skyFrame=requestAnimationFrame(flock);else skyFrame=0
}route();light(0)

$('home').addEventListener('click',e=>{
 if(e.target.closest('a,.onAir,.animal,#summit,#ridge,#alias,h1')||reduced)return
 if(phase>.55){
  showers.push([performance.now(),e.clientX/cv.clientWidth,Math.min(.29,e.clientY/cv.clientHeight)])
  if(showers.length>12)showers.shift()
  return
 }
 for(let i=0;i<7;i++)birds.push([e.clientX*starScale,e.clientY*starScale,performance.now(),Math.random()*4-2,Math.random()*1.5+.4])
 if(birds.length>56)birds.splice(0,birds.length-56)
})
const observe=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)))
for(const [name,fill] of [['English',100],['Français',60],['Español',25],['Kiswahili',15]]){
 $('bars').insertAdjacentHTML('beforeend',name+'<div class="bar"><div style="width:'+fill+'%"></div></div>');observe.observe($('bars').lastChild)
}
const needs=[
['Self-actualization','You know how intense you are as a kid when you talk about what you’re going to do when you grow up? I’ve never lost that curiosity. I’m fortunate to be able to pursue it. I want to be great and I know I will be great.'],
['Esteem','I like doing something hard enough that I’m genuinely unsure whether I can pull it off. That’s where a lot of my confidence comes from.'],
['Love & belonging','The people I love and the people I meet along the way are a huge part of why the journey matters to me.'],
['Safety','Having somewhere stable to come back to makes taking a chance a lot easier.'],
['Physiological needs','Sleep, food, water. I’m reminded pretty quickly in the gym when I’ve neglected one of those.']]
needs.forEach(([title,text],i)=>{
 const b=document.createElement('button');b.innerHTML='<span>'+title+'</span>';b.setAttribute('aria-label',title)
 b.onclick=()=>{$('pyramid').dataset.tier=i;$('tier').textContent=title;$('meaning').textContent=text;Array.from($('pyramid').children).forEach(el=>el.setAttribute('aria-pressed',el===b))}
 $('pyramid').appendChild(b)
})
$('pyramid').firstChild.click()

// The same globe seen in World rises over the snow line.
let dragPeak=null
;(()=>{
 const summit=$('summit'),home=$('home'),world=document.querySelector('#links a[href="#world"]')
 const limit=(v,max)=>max*Math.tanh(v/max)
 for(const [from,to] of [[summit,world],[world,summit]]){
  from.addEventListener('mouseenter',()=>to.classList.add('paired'))
  from.addEventListener('mouseleave',()=>to.classList.remove('paired'))
 }
 summit.onpointerdown=e=>{
  if(e.button||dragPeak)return
  dragPeak={x:e.clientX,y:e.clientY,id:e.pointerId}
  summit.setPointerCapture(e.pointerId)
 }
 summit.onpointermove=e=>{
  if(!dragPeak||dragPeak.id!==e.pointerId)return
  let x=e.clientX-dragPeak.x,y=e.clientY-dragPeak.y
  if(!dragPeak.moved&&Math.hypot(x,y)<6)return
  dragPeak.moved=true
  if(reduced)return
  home.classList.add('pulling')
  const w=home.clientWidth,h=home.clientHeight
  home.style.setProperty('--zoomPeak','1.08')
  home.style.setProperty('--mx',limit(x*.35,w*.032)+'px')
  home.style.setProperty('--my',limit(y*.35,h*.032)+'px')
 }
 function release(e){
  if(!dragPeak||dragPeak.id!==e.pointerId)return
  const open=!dragPeak.moved&&e.type==='pointerup'
  dragPeak=null
  home.classList.remove('pulling')
  for(const prop of ['--mx','--my','--zoomPeak'])home.style.removeProperty(prop)
  if(open)world.click()
 }
 summit.onpointerup=summit.onpointercancel=summit.onlostpointercapture=release
 summit.onclick=e=>{if(!e.detail)world.click()}
 let flight
 world.addEventListener('click',e=>{
  if(active!=='home'||phone.matches||reduced||e.metaKey||e.ctrlKey||flight)return
  e.stopPropagation();e.preventDefault()
  openGlobe()
  const earth=$('earth'),globe=document.createElement('canvas')
  globe.id='summitGlobe';globe.width=earth.width;globe.height=earth.height
  globe.getContext('2d').drawImage(earth,0,0)
  const base=Math.min(innerWidth*.7,innerHeight*.53),x=innerWidth/2,y=home.clientHeight*.47-scrollY
  globe.style.cssText='width:'+base+'px;left:'+(x-base/2)+'px;top:'+(y-base/2)+'px'
  document.body.append(globe)
  const rise='translateY(-12vh) scale(.78)'
  flight=globe.animate([{transform:'scale(.015)',opacity:0},{opacity:1,offset:.23},{transform:rise}],{duration:590,easing:'cubic-bezier(.24,.65,.28,1)',fill:'forwards'})
  home.animate([{opacity:1},{opacity:0,transform:'scale(1.12)'}],{duration:610,easing:'ease-in'})
  flight.onfinish=()=>{
   if(active!=='home'){globe.remove();flight=null;return}
   history.pushState(null,'','#world');route()
   document.querySelector('.sub[data-id=world]').getAnimations().forEach(a=>a.cancel())
   const r=earth.getBoundingClientRect()
   earth.style.opacity='0'
   const land='translate('+(r.x+r.width/2-x)+'px,'+(r.y+r.height/2-y)+'px) scale('+r.width/base+')'
   flight=globe.animate([{transform:rise},{transform:land}],{duration:590,easing:'cubic-bezier(.32,0,.12,1)',fill:'forwards'})
   flight.onfinish=()=>{earth.style.opacity='';globe.remove();flight=null}
  }
 })
})()
