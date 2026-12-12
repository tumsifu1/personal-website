;(()=>{
const radio=$('radio'),root=document.documentElement,play=$('transport')
const original=[3,0,0,2,1,0,2,0,0,4,0,3,0,0,1,0],pattern=[...original]
const notes=[0,64,67,69,74],names=['rest','E','G','A','D'],colors=['#332f2d','#df2541','#f5edde','#267dda','#00a77a']
const buttons=pattern.map((_,i)=>{
 const b=document.createElement('button'),a=Math.PI*i/8
 b.style.left=50+41*Math.sin(a)+'%';b.style.top=50-41*Math.cos(a)+'%'
 b.onclick=()=>{
  pattern[i]=(pattern[i]+1)%notes.length
  paint()
  if(!running)start()
  if(ac&&pattern[i])bell(ac.currentTime+.012,notes[pattern[i]])
 }
 $('notes').append(b)
 return b
})
const ridge=buttons.map((b,i)=>{
 const key=document.createElement('button')
 key.onclick=()=>b.click()
 $('ridge').append(key)
 return key
})
function contour(){
 const compact=innerWidth<850
 const heights=compact?[56,54,53,51,50,49,48,48,48,48,49,49,50,51,52,54]:[66,63,61,56,53,50,48,48,48,49,51,55,59,62,64,66]
 const points=ridge.map((b,i)=>{
  const x=compact?4.5+i*91/15:15+i*70/15,y=heights[i]
  b.style.left=x+'%';b.style.top=y+'%'
  return x*10+','+y*10
 })
 $('string').setAttribute('d','M'+points.join(' L'))
}
contour()
addEventListener('resize',contour)
function paint(){
 buttons.forEach((b,i)=>{
  ridge[i].style.setProperty('--tone',colors[pattern[i]])
  ridge[i].classList.toggle('rest',!pattern[i])
  ridge[i].setAttribute('aria-label','Mountain beat '+(i+1)+', '+names[pattern[i]]+', change note')
  b.style.setProperty('--tone',colors[pattern[i]])
  b.setAttribute('aria-label','Beat '+(i+1)+', '+names[pattern[i]]+', change note')
 })
}
paint()
$('resetFM').onclick=()=>{pattern.splice(0,16,...original);paint()}
let ac,out,room,hiss,running=false,clock,next=0,count=0,lit=-1
const eighth=30/76
function setup(){
 ac=new AudioContext()
 out=ac.createGain()
 const limiter=ac.createDynamicsCompressor()
 limiter.threshold.value=-14;limiter.ratio.value=4
 out.gain.value=+$('volume').value*.01
 out.connect(limiter).connect(ac.destination)
 room=ac.createDelay(1);room.delayTime.value=eighth*.75
 const send=ac.createGain(),damp=ac.createBiquadFilter()
 damp.frequency.value=2300;send.gain.value=.21
 room.connect(damp).connect(send);send.connect(room);send.connect(out)
 hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
 let data=hiss.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
}
function envelope(source,t,dur,volume,attack,echo=false){
 const g=ac.createGain()
 g.gain.setValueAtTime(.00001,t)
 g.gain.linearRampToValueAtTime(volume,t+attack)
 g.gain.exponentialRampToValueAtTime(.00001,t+dur)
 source.connect(g);g.connect(out)
 if(echo)g.connect(room)
}
function tone(t,midi,dur,vol,type='sine',attack=.012,echo=false,fall=0){
 const o=ac.createOscillator()
 o.type=type;o.frequency.value=440*2**((midi-69)/12)
 if(fall){o.frequency.setValueAtTime(o.frequency.value,t);o.frequency.exponentialRampToValueAtTime(fall,t+.11)}
 envelope(o,t,dur,vol,attack,echo)
 o.start(t);o.stop(t+dur+.01)
}
function brush(t,freq,dur,vol){
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter()
 src.buffer=hiss;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.72
 src.connect(filter);envelope(filter,t,dur,vol,.004)
 src.start(t,Math.random()*.4);src.stop(t+dur)
}
function bell(t,n){
 tone(t,n,1.8,.066,'sine',.008,true)
 tone(t,n+12.04,.66,.022,'sine',.004,true)
 tone(t,n+28,.16,.009)
}
const changes=[
 [29,48,52,55,57],[31,50,53,57,59],[33,48,52,55,59],[33,48,52,55,62],
 [29,48,52,55,57],[28,47,50,55,59],[26,48,52,53,57],[31,47,50,53,57]
]
function score(t,index){
 const k=index%8,bar=Math.floor(index/8)%8,chord=changes[bar],odd=k%2
 if(k===0||k===5){
  const level=k===0?1:.46
  chord.slice(1).forEach((m,i)=>{
   const at=t+i*.017
   tone(at,m,3.7,.079*level,'sine',.032,true)
   tone(at,m+12.045,1.35,.021*level,'sine',.009)
   tone(at,m+19,.27,.009*level)
  })
  tone(t,chord[0]+(k===5?12:0),2.4,.19*level,'sine',.026)
 }
 if(k===0||k===4||(k===7&&bar%2)){
  tone(t,47,.52,k===7?.1:.29,'sine',.004,false,46)
  brush(t,530,.07,.07)
 }
 if(k===2||k===6){
  brush(t+.026,1550,.27,.12);brush(t+.037,3200,.19,.048)
  tone(t+.022,54,.16,.075)
 }
 brush(t+.009,6500,odd?.13:.085,odd?.048:.025)
 if(bar%4===3&&k===7)brush(t+.17,5300,.1,.035)
 const pitch=pattern[index%16]
 if(pitch)bell(t,notes[pitch])
}
function schedule(){
 if(!running)return
 const now=ac.currentTime
 if(next<now-.12)next=now+.03
 while(next<now+.115){
  const index=count++,t=next
  score(t,index)
  setTimeout(()=>{
   if(!running)return
   ridge[lit]?.classList.remove('beat');buttons[lit]?.classList.remove('beat')
   lit=index%16;ridge[lit].classList.add('beat');buttons[lit].classList.add('beat')
  },Math.max(0,(t-now)*1000))
  next+=eighth*(index%2?.91:1.09)
 }
}
function update(){
 root.classList.toggle('playing',running)
 $('guide').textContent=running?'Tap the beads to play the mountain.':'Tap the mountain. Drag the animals.'
 play.textContent=''
 play.title=running?'Pause':'Play'
 play.setAttribute('aria-label',play.title)
 $('sound').querySelector('strong').textContent=running?'Pause Kibo FM':'Play Kibo FM'

}
async function start(){
 if(running)return
 try{
  if(!ac)setup()
  await ac.resume()
  if(running)return
  running=true;root.classList.add('tuned');update();schedule();clock=setInterval(schedule,45)
 }catch{
  $('sound').querySelector('strong').textContent='Retry Kibo FM'
  radio.querySelector('.liner').textContent='Audio unavailable. Press play to retry.'
 }
}
play.onclick=()=>{
 if(!running)return start()
 running=false;clearInterval(clock);ac.suspend();update()
}
$('volume').oninput=e=>{if(ac)out.gain.setTargetAtTime(e.target.value/100,ac.currentTime,.025)}
$('sound').onclick=()=>play.click()
$('mix').onclick=()=>radio.showModal()
$('miniFM').onclick=()=>radio.showModal()
$('closeFM').onclick=()=>radio.close()
radio.onclick=e=>{
 if(e.target!==radio)return
 const r=radio.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)radio.close()
}
// The flock and the Agency ripple answer in the same pentatonic scale.
function respond(e){
 if(!running)return
 const u=e.clientX/innerWidth
 bell(ac.currentTime+.01,[67,69,72,74,76][Math.min(4,Math.floor(u*5))])
}
$('home').addEventListener('click',e=>{if(!e.target.closest('button,a'))respond(e)})
$('beads').addEventListener('pointerdown',e=>{if(location.hash==='#agency')respond(e)})
})()
