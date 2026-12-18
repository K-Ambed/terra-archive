// Keep the same audio player and document while browsing the collection.
const dialog=document.querySelector('.viewer')
const artwork=dialog.querySelector('img')
const dust=dialog.querySelector('canvas')
const counter=dialog.querySelector('span')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let light=[],slide=0,requestId=0,frame=0,shown='',touchStart

function cleanUI(hide){
 dialog.classList.toggle('clean',hide)
 if(hide)dialog.focus({preventScroll:true})
}
function toggleViewerUI(){cleanUI(!dialog.classList.contains('clean'))}
function stopDust(){
 cancelAnimationFrame(frame)
 frame=0
 dust.hidden=true
 artwork.style.opacity=''
}
function closeViewer(){
 requestId++
 stopDust()
 touchStart=null
 shown=''
 if(dialog.open)dialog.close()
 cleanUI(false)
}
function view(list,i){
 light=list
 if(!dialog.open)dialog.showModal()
 showImage(i,1)
}
function moveSlide(step){
 if(light.length>1)showImage(slide+step,step)
}
async function showImage(index,dir){
 const ticket=++requestId
 slide=(index+light.length)%light.length
 const key=light[slide]
 const next=new Image()
 next.src=url(key)
 stopDust()
 counter.textContent=num(slide+1)+' / '+num(light.length)
 dialog.classList.toggle('single',light.length===1)
 if(!shown)artwork.hidden=true
 try{await next.decode()}catch{
   if(ticket===requestId)counter.textContent='图片加载失败'
   return
 }
 if(ticket!==requestId||!dialog.open)return
 function finish(){
   if(ticket!==requestId)return
   stopDust()
   artwork.src=next.src
   artwork.alt='插画 '+(slide+1)
   artwork.hidden=false
   shown=key
 }
 const actor=ops.find(op=>op[4]===key||op[5].some(n=>'op-'+n===key))
 if(reduced.matches||shown===key||!dust.getContext('2d'))return finish()
 dissolve(shown?artwork:null,next,dir,actor?.[7]||'#ffcf79',finish)
}

// Sample image patches with drawImage so local file:// images work without pixel readback.
function dissolve(from,to,dir,tint,finish){
 const ctx=dust.getContext('2d')
 const w=dialog.clientWidth,h=dialog.clientHeight
 if(!w||!h)return finish()
 const scale=Math.min(devicePixelRatio,1.5,1920/Math.max(w,h))
 dust.width=Math.round(w*scale);dust.height=Math.round(h*scale)
 ctx.setTransform(scale,0,0,scale,0,0)
 const count=w<700?1900:4400
 const range=Math.min(w,h)
 function scatter(image){
   if(!image)return null
   const sw=image.naturalWidth,sh=image.naturalHeight
   const ratio=Math.min(w/sw,h/sh)
   const width=sw*ratio,height=sh*ratio
   const left=(w-width)/2,top=(h-height)/2
   const gap=Math.sqrt(width*height/count)
   const pieces=[]
   for(let y=gap/2;y<height;y+=gap){
     for(let x=gap/2;x<width;x+=gap){
       const edge=dir>0?x/width:1-x/width
       const delay=edge*.32+Math.random()*.13
       pieces.push({x:left+x,y:top+y,sx:x/ratio,sy:y/ratio,delay,
         drift:(Math.random()-.38)*.66*range, lift:(Math.random()-.59)*.88*range,
         wave:Math.random()*6.28,size:gap*(.24+Math.random()*.59),spark:Math.random()<.085})
     }
   }
   return {image,left,top,width,height,pieces}
 }
 const buffer=document.createElement('canvas')
 buffer.width=dust.width;buffer.height=dust.height
 const surface=buffer.getContext('2d')
 surface.setTransform(scale,0,0,scale,0,0)
 const old=scatter(from),fresh=scatter(to)
 const start=performance.now()
 const clamp=x=>Math.min(1,Math.max(0,x))
 function paint(layer,progress,incoming){
   const {image,left,top,width,height,pieces}=layer
   const t=clamp(progress)
   // A moving fracture front leaves the untouched part of the illustration sharp.
   const forward=(dir>0)!==incoming
   const edge=t*1.65
   if(edge<1.25){
     surface.clearRect(0,0,w,h)
     surface.drawImage(image,left,top,width,height)
     surface.save()
     surface.globalCompositeOperation='destination-out'
     const wipe=surface.createLinearGradient(forward?left:left+width,0,forward?left+width:left,0)
     wipe.addColorStop(clamp(edge-.25),'black')
     wipe.addColorStop(clamp(edge),'transparent')
     surface.fillStyle=wipe
     surface.fillRect(left,top,width,height)
     surface.restore()
     ctx.globalAlpha=1
     ctx.drawImage(buffer,0,0,w,h)
   }
   ctx.fillStyle=tint
   for(const p of pieces){
     const local=clamp((t-(incoming ? .45-p.delay:p.delay))/.55)
     if(local>=1||t===0)continue
     const d=local*local
     const x=p.x+dir*(incoming?1:-1)*d*p.drift
     const y=p.y+d*p.lift+Math.sin(p.wave+local*4)*range*.048*local
     const r=p.size*(1-.7*local)
     ctx.globalAlpha=clamp((edge-(incoming ? .45-p.delay:p.delay)*2.22+.18)*3)*(1-d)
     if(p.spark){
       ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.46,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.46,y);ctx.fill()
     }else ctx.drawImage(image,p.sx,p.sy,1,1,x-r/2,y-r/2,r,r)
   }
 }
 function tick(now){
   const t=(now-start)/(from?980:610)
   if(t>=1||w!==dialog.clientWidth||h!==dialog.clientHeight||reduced.matches)return finish()
   ctx.clearRect(0,0,w,h)
   if(old)paint(old,t/.73,false)
   paint(fresh,(1-t)/(old ? .73 : 1),true)
   frame=requestAnimationFrame(tick)
 }
 dust.hidden=false
 artwork.style.opacity='0'
 tick(start)
}

dialog.querySelector('.close').onclick=closeViewer
dialog.querySelector('#prevArt').onclick=()=>moveSlide(-1)
dialog.querySelector('#nextArt').onclick=()=>moveSlide(1)
dialog.querySelector('#hideUI').onclick=toggleViewerUI
dialog.oncancel=e=>{e.preventDefault();closeViewer()}
dialog.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button'))return
 touchStart=[e.clientX,e.clientY]
 dialog.setPointerCapture(e.pointerId)
}
dialog.onpointercancel=()=>touchStart=null
dialog.onpointerup=e=>{
 if(!touchStart||!e.isPrimary)return
 const dx=e.clientX-touchStart[0],dy=e.clientY-touchStart[1]
 touchStart=null
 if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy))moveSlide(dx<0?1:-1)
 else if(Math.hypot(dx,dy)<12)toggleViewerUI()
}
document.addEventListener('keydown',e=>{
 if(!dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'){e.preventDefault();closeViewer();return}
 const key=e.key.toLowerCase()
 if(key==='h'){e.preventDefault();if(!e.repeat)toggleViewerUI();return}
 if(['arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
   e.preventDefault()
   if(!e.repeat)moveSlide(key==='arrowleft'||key==='arrowup'?-1:1)
 }
})
