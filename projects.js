;(()=>{
// The ALU model implements a subset of the public Verilog operations.
const operations=[
 ['Multiply',15,(a,b)=>a*b],['Add',3,(a,b)=>(a+b)&0xffffffffn],['Subtract',4,(a,b)=>(a-b)&0xffffffffn],['AND',5,(a,b)=>a&b],['OR',6,(a,b)=>a|b],['Shift right',7,(a,b)=>a>>b],['NOT B',18,(a,b)=>(~b)&0xffffffffn],['Negate B',17,(a,b)=>(-b)&0xffffffffn]
]
let low=0n
operations.forEach(([name],i)=>$('instruction').add(new Option(name,i)))
function compute(){
 const [,op,calc]=operations[$('instruction').selectedIndex]
 $('opcode').textContent='OP '+op.toString(2).padStart(5,'0')
 const args=[$('regA'),$('regB')]
 $('again').disabled=args.some(a=>!a.value||!a.validity.valid)
 if($('again').disabled){$('result').textContent='Enter whole numbers from 0 to 4294967295.';return}
 const v=calc(...args.map(a=>BigInt(a.valueAsNumber)))
 low=v&0xffffffffn
 const hex=n=>n.toString(16).toUpperCase().padStart(8,'0')
 $('result').innerHTML='<small>HI · upper 32 bits</small>'+hex(v>>32n)+'<small>LO · lower 32 bits</small>'+hex(low)+'<small>Decimal result</small>'+v
}
for(const id of ['instruction','regA','regB'])$(id).oninput=compute
$('again').onclick=()=>{$('regA').value=low.toString();compute()}
const intro=document.querySelector('[data-id="chip"] .labGrid>div'),simple=intro.innerHTML
const originalNodes=[...intro.childNodes]
function switchMode(real){
 $('board').hidden=real;$('alu').hidden=!real
 $('real').setAttribute('aria-pressed',real);$('easy').setAttribute('aria-pressed',!real)
 if(real)intro.innerHTML='<div class="label">Queen’s / Verilog</div><h2>Inside my <em>CPU.</em></h2><p>My processor takes two 32-bit inputs. Try multiplying 65,536 by itself. The answer needs a 33rd bit, so the upper half lights up.</p><p>This browser model uses eight operation codes from my arithmetic logic unit. HI and LO are shown in hexadecimal.</p>'
 else intro.replaceChildren(...originalNodes)
}
$('real').onclick=()=>switchMode(true);$('easy').onclick=()=>switchMode(false);compute()
})()
;(()=>{
const actions=['Find Tarakea','Cross the border','Switch semesters','Trace the move','Try my projects','Route a build','Run jacket pickup','Test your reflexes','Pack four suitcases','Race the build']
window.cardPlay=(i,card)=>{
 const box=document.createElement('div');box.className='chapterGame'
 const text=Array.from(card.querySelectorAll('p'))
 card.insertBefore(box,card.querySelector('small'))
 let timer
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;box.append(b);return b
 }
 function link(label,hash){
  const a=document.createElement('a');a.href='#'+hash;a.textContent=label+'';box.append(a);return a
 }
 function close(){
  clearTimeout(timer);box.replaceChildren();text.forEach(p=>p.hidden=false)
  button(actions[i]+'',open)
 }
 function open(){
  text.forEach(p=>p.hidden=true);box.replaceChildren()
  const q=document.createElement('p');box.append(q)
  const hint=t=>q.textContent=t
  if(i===4){
   hint('Two things I built at Queen’s. Try the hardware or see if you can beat the robot.')
   link('Play foosball','table');link('Try the CPU','chip').onclick=()=>$('real').click()
  }else if(i===7){
   let ready=0
   const b=button('Ready',()=>{
    clearTimeout(timer)
    if(ready>0){hint('Reaction time · '+Math.round(performance.now()-ready)+' ms');ready=0;b.textContent='Again'}
    else if(ready<0){hint('Early start. Wait for “Go!”');ready=0;b.textContent='Retry'}
    else{ready=-1;b.textContent='Wait…';timer=setTimeout(()=>{b.textContent='Go!';ready=performance.now()},1000+Math.random()*2200)}
   })
   hint('Tap Ready. When you see “Go!”, tap again as fast as you can.')
  }else if(i===6||i===8){
   let n=0,start=0
   const options=i===6?['XS','S','M','L','XL']:['1','2','3','4']
   let target=options[Math.floor(Math.random()*options.length)]
   const prompt=()=>hint(i===6?'Jacket '+(n+1)+' of 8. Hand out a size '+target+'.':'Pack suitcase '+target+' · '+n+' of 4 packed.')
   prompt()
   options.forEach(v=>button(v,e=>{
    if(v!==target){hint('Try again. You need '+target+'.');return}
    if(!n)start=performance.now()
    n++
    if(i===8)e.currentTarget.disabled=true
    if(n===(i===6?8:4)){
     hint((i===6?'Eight jackets handed out':'Ready for Utah')+' in '+((performance.now()-start)/1000).toFixed(2)+' seconds.')
     box.querySelectorAll('button:not(.finish)').forEach(b=>b.disabled=true);button('Again',open);return
    }
    const pool=options.filter((o,j)=>i===6?o!==target:!box.querySelectorAll('button')[j].disabled)
    target=pool[Math.floor(Math.random()*pool.length)];prompt()
   }))
  }else if(i===5||i===9){
   const machines=[0,0],jobs=[6,4,3,5,2]
   let n=0
   const paint=()=>{
    hint(n<5?'Split five jobs across two machines. Can both finish in 10 seconds? Next job takes '+jobs[n]+' seconds.':'Finished in '+Math.max(...machines)+' seconds. '+(machines[0]===10?'Perfect split.':'Can you get it down to 10?'))
    machines.forEach((v,j)=>{const b=box.children[j+1];b.textContent='Machine '+(j+1)+' · '+v+' s';b.disabled=n===5})
    if(n===5)button('Retry',open)
   }
   machines.forEach((_,j)=>button('',()=>{machines[j]+=jobs[n++];paint()}));paint()
  }else{
   const [prompt,choices,answer]=[
    ['Where was I born?',['Nairobi','Tarakea','Kigali'],'Tarakea'],
    ['Where did I move first?',['Delaware','New Brunswick'],'Delaware'],
    ['One semester in Delaware. Where was the next?',['Ontario','New Brunswick'],'New Brunswick'],
    ['Put my BC stops in order.',['Salt Spring Island','Osoyoos','Vancouver'],['Vancouver','Osoyoos','Salt Spring Island']]
   ][i]
   let n=0;hint(prompt)
   choices.forEach(v=>button(v,e=>{
    if(v!==(Array.isArray(answer)?answer[n]:answer)){hint('Try another stop. '+prompt);return}
    e.currentTarget.disabled=true;n++
    if(i===3&&n<3){hint(answer.slice(0,n).join(' → ')+' → ?');return}
    hint(i===3?answer.join(' → '):'Exactly. '+v+'.')
    box.querySelectorAll('button:not(.finish)').forEach(b=>b.disabled=true)
    const id=[834,840,124,124][i]
    link('See it on the globe','world').onclick=()=>{openGlobe();atlasAPI.visit(atlasAPI.countries.find(c=>c[0]===id))}
   }))
  }
  button('Back to story',close).className='finish'
 }
 close()
}
cardPlay(index,$('chapter'))
})()
