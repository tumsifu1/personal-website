(()=>{
const home=document.getElementById('home'),name=home.querySelector('h1')
const letters=[...name.querySelectorAll('span')].map(el=>({el,x:0,y:0,vx:0,vy:0}))
const herd=[...home.querySelectorAll('.animal')].map(el=>({el,x:0,y:0,vx:0,vy:0}))
let frame=0,last=0,held=null,kick=0
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function measure(){
 for(const o of [...letters,...herd]){
  const r=o.el.getBoundingClientRect()
  o.w=r.width;o.h=r.height;o.cx=r.left+r.width/2-o.x;o.cy=r.top+r.height/2-o.y
 }
}
function animate(){
 if(!frame){measure();last=performance.now();frame=requestAnimationFrame(step)}
}
// Body, neck and head use separate contact circles. The grabbed animal
// follows the pointer, while its neighbours take the impulse.
function circles(a){
 const tall=a.h>a.w,cat=a.el.classList.contains('cat')
 const shape=tall?[[0,0,.25],[.17,-.2,.15],[.32,-.42,.12],[-.17,.21,.11]]:
  [[cat?.15:0,-.06,.17],[cat?.36:-.28,-.12,.15],[cat?-.04:.22,-.08,.13]]
 return shape.map(([u,v,r])=>[a.cx+a.x+a.w*u,a.cy+a.y+a.h*v,r*a.w])
}
function collide(a,b){
 if(Math.abs(a.x)+Math.abs(a.y)+Math.abs(b.x)+Math.abs(b.y)<2)return
 let hit=null,deepest=0
 const one=circles(a),two=circles(b)
 for(const [x,y,r] of one)for(const [u,v,s] of two){
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy),overlap=r+s-d
  if(overlap>deepest){deepest=overlap;hit=d?[dx/d,dy/d]:[1,0]}
 }
 if(!hit)return
 const [nx,ny]=hit,wa=a===held?0:1/a.w,wb=b===held?0:1/b.w
 const approach=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
 const bounce=Math.min(25,Math.max(0,approach)*1.5+deepest*.15)
 for(const [o,k] of [[a,-wa/(wa+wb)],[b,wb/(wa+wb)]]){
  if(!k)continue
  o.x+=nx*deepest*k;o.y+=ny*deepest*k
  o.vx+=nx*bounce*k;o.vy+=ny*bounce*k
  if(approach>3)o.vy-=Math.min(7,approach*.38)
  o.y=Math.min(o.y,o.h*.1)
  o.x=clamp(o.x,-o.cx+o.w*.45,innerWidth-o.cx-o.w*.45)
 }
}
function step(t){
 const dt=clamp((t-last)/16.67,.25,2);last=t;let moving=false
 for(const a of herd){
  if(held!==a){
   a.vx=(a.vx-a.x*.034*dt)*Math.pow(.74,dt)
   a.vy=(a.vy-a.y*.034*dt)*Math.pow(.74,dt)
   a.x+=a.vx*dt;a.y+=a.vy*dt
  }
 }
 for(let i=0;i<herd.length;i++)for(let j=i+1;j<herd.length;j++)collide(herd[i],herd[j])
 if(held){held.vx*=.45;held.vy*=.45}
 for(const a of herd){
  const speed=Math.hypot(a.x,a.y)+Math.hypot(a.vx,a.vy)
  if(speed<.25&&held!==a){a.x=a.y=a.vx=a.vy=0;a.el.style.transform='';a.el.style.zIndex='';continue}
  moving=true
  a.el.style.transform='translate3d('+a.x+'px,'+a.y+'px,0)'
  const tall=a.h>a.w
  const points=tall?[[.32,-.43,.19],[.2,-.21,.18],[-.05,.01,.32],[-.13,.27,.19]]:[[0,0,.34],[a.el.classList.contains('cat')?.39:-.34,-.21,.17]]
  if(speed<8)continue
  for(const l of letters){
   for(const [px,py,r] of points){
    const dx=l.cx+l.x-a.cx-a.x-px*a.w,dy=l.cy+l.y-a.cy-a.y-py*a.h
    const rx=l.w*.48+a.w*r,ry=l.h*.34+Math.min(a.h*.33,a.w*r)
    const d=Math.hypot(dx/rx,dy/ry)
    if(d>=1)continue
    const impulse=(1-d)*.48*dt
    l.vx+=(dx<0?-1:1)*rx*impulse
    l.vy+=dy*impulse*.38+a.vy*.04
    kick=Math.max(kick,Math.min(6,impulse*22))
    break
   }
  }
 }
 for(const l of letters){
  l.vx=(l.vx-l.x*.062*dt)*Math.pow(.81,dt);l.vy=(l.vy-l.y*.063*dt)*Math.pow(.81,dt)
  l.x+=l.vx*dt;l.y+=l.vy*dt
  if(Math.abs(l.x)+Math.abs(l.y)+Math.abs(l.vx)+Math.abs(l.vy)<.1){l.x=l.y=l.vx=l.vy=0;l.el.style.transform='';continue}
  moving=true;l.el.style.transform='translate('+l.x+'px,'+l.y+'px) rotate('+l.x*.24+'deg)'
 }
 kick*=.82
 home.style.setProperty('--shake',reduced?'0px':(Math.sin(t/34)*kick)+'px')
 frame=moving?requestAnimationFrame(step):0
}
const headings=[...document.querySelectorAll('#links a:not(.mobile-contact)')]
const guide=document.getElementById('guide'),hint=guide.innerHTML
let target=null
function highlight(next){
 if(next===target)return
 if(target)target.classList.remove('landing')
 target=next
 if(target){
  target.classList.add('landing')
  guide.textContent='Release to open '+target.textContent
 }else guide.innerHTML=held?'Drop on a heading to visit':hint
}
function findHeading(a,e){
 const probes=[[e.clientX,e.clientY]]
 if(a.h>a.w)probes.push([a.cx+a.x+.32*a.w,a.cy+a.y-.43*a.h])
 else probes.push([a.cx+a.x,a.cy+a.y])
 for(const [x,y] of probes){
  for(const h of headings){
   const r=h.getBoundingClientRect()
   if(x>=r.left-6&&x<=r.right+6&&y>=r.top-10&&y<=r.bottom+10)return h
  }
 }
 return null
}
function release(a,e){
 if(held!==a)return
 const link=e?.type==='pointerup'?(a.dragged?findHeading(a,e):a.link):null
 held=null;a.el.classList.remove('held')
 home.classList.remove('dragging')
 document.body.classList.remove('dragging')
 highlight(null);guide.innerHTML=document.documentElement.classList.contains('playing')?'Tap the beads to play the mountain.':hint
 if(link){
  for(const o of [...herd,...letters]){o.x=o.y=o.vx=o.vy=0;o.el.style.transform='';o.el.style.zIndex=''}
  link.click()
  return
 }
 a.vx=clamp(a.vx,-32,32);a.vy=clamp(a.vy,-32,32)
 if(Math.abs(a.x)+Math.abs(a.y)<5&&!reduced)a.vy=-20
 animate()
}
for(const a of herd){
 a.link=headings.find(h=>h.textContent===a.el.dataset.section)
 if(!a.link){
  a.link=document.createElement('button')
  a.link.onclick=()=>{
   if(reduced)return
   a.el.getAnimations().forEach(anim=>anim.cancel())
   a.el.animate([{translate:'0 0'},{translate:'58vw 0',offset:.43},{translate:'-65vw 0',offset:.431},{translate:'0 0'}],{duration:1340,easing:'ease-in-out'})
  }
 }
 a.el.onpointerenter=()=>{if(!held)a.link.classList.add('paired')}
 a.el.onpointerleave=()=>a.link.classList.remove('paired')
 a.link.addEventListener('mouseenter',()=>{if(!held)a.el.classList.add('paired')})
 a.link.addEventListener('mouseleave',()=>a.el.classList.remove('paired'))
 a.el.onpointerdown=e=>{
  if(held||e.button!==0)return
  if(!frame)measure()
  a.dragged=false;a.downX=e.clientX;a.downY=e.clientY;a.link.classList.remove("paired")
  held=a;a.id=e.pointerId;a.startX=e.clientX-a.x;a.startY=e.clientY-a.y
  a.el.setPointerCapture(e.pointerId);a.el.classList.add('held');a.el.style.zIndex='4'
  animate()
 }
 a.el.onpointermove=e=>{
  if(held!==a||a.id!==e.pointerId)return
  if(!a.dragged&&Math.hypot(e.clientX-a.downX,e.clientY-a.downY)<6)return
  if(!a.dragged){
   a.dragged=true;home.classList.add('dragging');document.body.classList.add('dragging')
   guide.textContent='Drop on a heading to visit'
  }
  const x=clamp(e.clientX-a.startX,-a.cx,innerWidth-a.cx),y=clamp(e.clientY-a.startY,-a.cy,innerHeight-a.cy)
  a.vx=x-a.x;a.vy=y-a.y;a.x=x;a.y=y;highlight(findHeading(a,e))
 }
 a.el.onlostpointercapture=a.el.onpointerup=a.el.onpointercancel=e=>release(a,e)
 a.el.onclick=e=>{if(!e.detail&&!held)a.link.click()}
}
window.addEventListener('resize',()=>{if(held)release(held);measure()})
window.addEventListener('blur',()=>{if(held)release(held)})
})()
;(()=>{
const airports=[
 ['SLC','Salt Lake City','America/Denver','I’m biased. I live here. But every time I get off a flight and remember how close I am to home, SLC wins again.','#a7dafa','M0 112L53 90 80 99 155 30 169 43 183 39 229 82 270 63 289 70 335 27 366 67 387 62 420 92V144H0Z','M112 72L155 30 169 43 183 39 214 68 183 53 175 63 153 47 151 59 138 54ZM303 58L335 27 366 67 341 48 339 56 327 44Z'],
 ['AMS','Amsterdam','Europe/Amsterdam','Schiphol is fantastic. If I ever move away from Salt Lake City, this might be my number one.','#f5baad','M0 126V75H31V55H38V49H45V41H54V49H61V55H68V120H75V63L96 42 117 63V119H124V73H136V60H144V53H154V60H162V73H174V113H182V38L202 16 222 38V120H229V64H235V58H243V51H252V58H260V64H267V112H275V56L298 39 321 56V100H329V73H359V49L380 36 401 49V96H420V144H0Z','M0 129Q100 118 210 128T420 122V132Q320 142 210 134T0 136Z'],
 ['GRU','São Paulo','America/Sao_Paulo','Yes, the bathrooms count. São Paulo is one of my favourite airports because of how clean it is. I stand by that.','#b8e8bb','M0 118V91H46V73H63V106H86V46H101V105H123V61H144V114H199V82H219V111H286V72H312V102H344V40H363V94H397V69H420V144H0Z M244 139L263 12 269 12 283 139Z','M263 24L258 114H261L267 24ZM265 25L270 25 380 125H377ZM264 33L268 33 358 125H355ZM264 44L268 44 335 125H332ZM260 25L155 125H158L262 27Z'],
 ['ZRH','Zürich','Europe/Zurich','Zürich is the airport that means I’m about to see the whole Namespace team in person.','#f4c6ce','M0 117L50 77 76 89 124 47 162 78 200 49 220 74 284 16 353 93 392 73 420 100V144H0Z','M90 77L124 47 154 72 125 58 123 65 112 63ZM235 61L284 16 326 63 291 45 288 54 272 34 268 46Z'],
 ['SFO','San Francisco','America/Los_Angeles','San Francisco makes my top five for the history alone.','#ffe1a3','M0 118L420 94V103L0 127ZM100 140V47H113V140ZM298 135V14H314V135Z','M103 58H110V67H103ZM103 77H110V86H103ZM302 28H310V38H302ZM302 49H310V59H302Z']
]
const rows=airports.map(([code,city,zone],i)=>{
 const li=document.createElement('li'),b=document.createElement('button')
 b.innerHTML='<span>'+pad(i+1)+'</span><span><b>'+code+'</b>'+city+'</span><time></time>'
 b.onclick=()=>choose(i);li.append(b);$('flights').append(li);return b
})
function tick(){rows.forEach((b,i)=>b.querySelector('time').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:airports[i][2]}))}
function choose(i){
 const [code,city,,note,bg,land,detail]=airports[i]
 rows.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('airportCode').textContent=code;$('airportName').textContent=city
 $('opinion').textContent=note;$('rank').textContent='No. '+pad(i+1)
 $('view').innerHTML='<rect width="420" height="144" fill="'+bg+'"/><path fill="#102d38" d="'+land+'"/><path fill="white" d="'+detail+'"/>'+(i===4?'<path fill="none" stroke="#102d38" stroke-width="3" d="M0 105Q74 96 106 49Q205 138 306 16Q349 80 420 73"/>':'')
 if(!reduced)document.querySelector('.ticket').animate([{opacity:.2,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'})
}
tick();setInterval(tick,15000);choose(0)
})()
