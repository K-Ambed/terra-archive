let disposeGallery=()=>{}
let currentArt=0
function mountGallery(){
 const n=gallery.length
 const mod=x=>((x%n)+n)%n
 const offset=(i,pos)=>mod(i-pos+n/2)-n/2
 const controller=new AbortController()
 const signal=controller.signal
 const names=['城市一隅','归途','能天使','光隙','午后','室内','碎光','办公室',
   ...ops.flatMap(o=>o[5].map((_,i)=>o[1]+'　'+num(i+1))),...Object.values(world)]
 main.className='collection'
 main.innerHTML=`<div class="shelfHead"><div><small>RHODES ISLAND　 /　 影像资料</small><h1>影像回廊</h1></div>
 <div class="mode"><button id="orbit">环形</button><button id="mosaic">瀑布流</button></div></div>
 <section id="reel"><div id="ambient"></div>
 <div id="stage" aria-label="环形画廊">
 ${gallery.map((k,i)=>`<button class="panel" aria-label="${num(i+1)} ${names[i]}" data-art="${i}" style="--art:url('${url(k)}')"><img draggable="false" alt="${names[i]}" src="${url(k)}"><i></i></button>`).join('')}
 </div>
 <div class="reelControl"><button id="before" aria-label="上一张">←</button>
 <div><small id="fileNo"></small><strong id="artName"></strong></div>
 <button id="after" aria-label="下一张">→</button></div>
 <div class="ticks" aria-label="选图">${gallery.map((_,i)=>`<button aria-label="第 ${i+1} 张"></button>`).join('')}</div>
 <div class="reelFoot"><span>拖动或方向键切图　·　点中央看大图　·　H 隐藏界面</span><button id="auto"></button></div>
 </section>
 <section class="gallery" hidden>${gallery.map((p,i)=>`<button><img src="${url(p)}" loading="lazy" alt="${names[i]}"><small>${num(i+1)}</small></button>`).join('')}</section>
 <div class="unlock" aria-hidden="true"><small>影像资料　/　${num(n)} FILES</small><strong>档案解封</strong><i></i></div>`
 const reel=$('#reel'),stage=$('#stage'),grid=$('.gallery'),cover=$('.unlock')
 const panels=[...stage.querySelectorAll('.panel')],ticks=[...document.querySelectorAll('.ticks button')]
 const wave=document.createElement('canvas')
 const brush=wave.getContext('2d')
 let pos=currentArt,target=pos,last=-1,drag,raf=0,autoTimer,auto=!reduced.matches,scanTimer,prevTime=0
 let ripple=0,wheelAt=-Infinity,skipClick=false
 function unseal(){cover.remove();clearTimeout(scanTimer)}
 if(reduced.matches)unseal()
 else scanTimer=setTimeout(unseal,1150)
 function stopRipple(){
   cancelAnimationFrame(ripple)
   ripple=0;wave.remove()
 }
 // Sample only a small area around the pointer. No pixel readback is needed on file://.
 function rippleAt(panel,eventX,eventY){
   if(!brush||reduced.matches||drag||raf||dialog.open||ripple)return
   const img=panel.querySelector('img')
   if(!img.naturalWidth)return
   const rect=img.getBoundingClientRect()
   const r=Math.min(132,rect.width*.36,rect.height*.4)
   const size=Math.round(r*2)
   const scale=Math.min(rect.width/img.naturalWidth,rect.height/img.naturalHeight)
   const ox=(rect.width-img.naturalWidth*scale)/2,oy=(rect.height-img.naturalHeight*scale)/2
   const x=eventX-rect.left,y=eventY-rect.top
   if(x<ox||x>rect.width-ox||y<oy||y>rect.height-oy)return
   const left=Math.round(x-r),top=Math.round(y-r)
   wave.width=wave.height=size
   wave.style.left=left+'px';wave.style.top=top+'px'
   panel.append(wave)
   const start=performance.now()
   function draw(now){
     const t=(now-start)/880
     if(t>=1){stopRipple();return}
     brush.clearRect(0,0,size,size)
     const step=4
     for(let j=0;j<size;j+=step)for(let i=0;i<size;i+=step){
       const dx=i-r,dy=j-r,d=Math.hypot(dx,dy)
       const phase=d-r*t*1.13
       if(d>=r||Math.abs(phase)>49)continue
       const k=5*Math.sin(phase*.14)*Math.exp(-phase*phase/850)*(1-t)*(1-d/r)/Math.max(d,1)
       brush.drawImage(img,(left+i-ox+k*dx)/scale,(top+j-oy+k*dy)/scale,step/scale,step/scale,i,j,step,step)
     }
     ripple=requestAnimationFrame(draw)
   }
   ripple=requestAnimationFrame(draw)
 }
 function paint(){
   const active=mod(Math.round(pos))
   const unit=panels.find(p=>!p.hidden).offsetWidth
   const step=2*Math.PI/n,radius=unit*.86/Math.sin(step)
   panels.forEach((panel,i)=>{
     const delta=offset(i,pos),d=Math.abs(delta)
     panel.hidden=d>3.2
     if(panel.hidden)return
     const angle=delta*step
     const depth=radius*(Math.cos(angle)-1)-Math.min(1,d)*unit*.29
     const x=radius*Math.sin(angle)
     panel.style.transform='translate(-50%,-50%) translate3d('+x+'px,0,'+depth+'px) rotateY('+(angle*1.7)+'rad)'
     panel.style.zIndex=String(Math.round((4-d)*100))
     panel.style.opacity=String(Math.max(.12,1-d*.52))
   })
   if(active===last)return
   last=active;currentArt=active
   panels.forEach((p,i)=>{
     p.classList.toggle('front',i===active)
     p.tabIndex=i===active?0:-1
     ticks[i].classList.toggle('here',i===active)
   })
   $('#fileNo').textContent=num(active+1)+'　/　'+n
   $('#artName').textContent=names[active]
   $('#ambient').style.backgroundImage='url("'+url(gallery[active])+'")'
 }
 function animate(now){
   const dt=prevTime?Math.min(48,now-prevTime):16
   prevTime=now
   pos+=(target-pos)*(1-Math.exp(-dt/98))
   if(Math.abs(pos-target)<.002){pos=target;raf=0;prevTime=0}
   else raf=requestAnimationFrame(animate)
   paint()
 }
 function schedule(){
   clearTimeout(autoTimer)
   if(auto&&!reel.hidden&&!dialog.open&&!drag&&!document.hidden){
     autoTimer=setTimeout(()=>go(target+1),8500)
   }
 }
 function go(to,instant=false){
   stopRipple()
   target=Math.round(to)
   if(reduced.matches||instant){cancelAnimationFrame(raf);raf=0;pos=target;paint()}
   else if(!raf)raf=requestAnimationFrame(animate)
   schedule()
 }
 function openArt(i){
   if(!reel.hidden)go(i,true)
   clearTimeout(autoTimer);stopRipple()
   currentArt=i
   view(gallery,i)
 }
 function mode(ring){
   unseal();stopRipple();drag=null
   reel.hidden=!ring;grid.hidden=ring
   $('#orbit').setAttribute('aria-pressed',ring)
   $('#mosaic').setAttribute('aria-pressed',!ring)
   if(ring)go(currentArt,true)
   else {cancelAnimationFrame(raf);raf=0;clearTimeout(autoTimer)}
 }
 $('#orbit').onclick=()=>mode(true)
 $('#mosaic').onclick=()=>mode(false)
 grid.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>openArt(i))
 $('#before').onclick=()=>go(target-1)
 $('#after').onclick=()=>go(target+1)
 function autoLabel(){
   $('#auto').textContent=auto?'Ⅱ　暂停轮播':'▷　自动轮播'
   $('#auto').setAttribute('aria-pressed',auto)
 }
 $('#auto').onclick=()=>{auto=!auto;autoLabel();schedule()}
 autoLabel()
 ticks.forEach((b,i)=>b.onclick=()=>go(pos+offset(i,pos)))
 panels.forEach((b,i)=>{
   b.onclick=e=>{
     if(skipClick&&e.detail)return
     if(i===currentArt)openArt(i)
     else go(pos+offset(i,pos))
   }
 })
 stage.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return
   skipClick=false;stopRipple();clearTimeout(autoTimer);cancelAnimationFrame(raf);raf=0
   drag={x:e.clientX,prev:e.clientX,time:e.timeStamp,origin:pos,v:0}
 }
 stage.onpointermove=e=>{
   if(!e.isPrimary)return
   if(!drag){
     if(e.pointerType==='mouse'&&e.target.closest('.front')){schedule();rippleAt(panels[currentArt],e.clientX,e.clientY)}
     return
   }
   const dx=e.clientX-drag.x
   if(!skipClick&&Math.abs(dx)<6)return
   if(!skipClick){skipClick=true;stage.setPointerCapture(e.pointerId)}
   const span=panels[currentArt].offsetWidth*.72
   drag.v=(drag.prev-e.clientX)/Math.max(8,e.timeStamp-drag.time)/span
   drag.prev=e.clientX;drag.time=e.timeStamp
   pos=drag.origin-dx/span;paint()
 }
 function release(e){
   if(!drag||!e.isPrimary)return
   const v=e.timeStamp-drag.time<90?drag.v:0
   drag=null
   go(pos+Math.max(-1.45,Math.min(1.45,v*140)))
 }
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release
 stage.onpointerleave=e=>{if(drag&&!skipClick)release(e)}
 stage.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey)return
   const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
   if(!d)return
   e.preventDefault()
   if(performance.now()-wheelAt<240)return
   wheelAt=performance.now()
   go(target+Math.sign(d))
 },{passive:false})
 document.addEventListener('keydown',e=>{
   if(dialog.open||reel.hidden||e.altKey||e.metaKey||e.ctrlKey)return
   if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
     e.preventDefault();unseal()
     if(!e.repeat)go(target+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
   }
 },{signal})
 dialog.addEventListener('close',()=>{
   if(light===gallery){currentArt=slide;if(!reel.hidden)go(slide,true)}
 },{signal})
 window.addEventListener('resize',()=>{stopRipple();if(!reel.hidden)paint()},{signal})
 document.addEventListener('visibilitychange',schedule,{signal})
 main.addEventListener('pointerdown',unseal,{once:true,signal})
 $('#orbit').setAttribute('aria-pressed','true')
 $('#mosaic').setAttribute('aria-pressed','false')
 paint();schedule()
 disposeGallery=()=>{
   controller.abort();stopRipple();clearTimeout(scanTimer);clearTimeout(autoTimer);cancelAnimationFrame(raf)
   disposeGallery=()=>{}
 }
}
