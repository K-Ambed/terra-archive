(()=>{
 const embedded=parent!==window && window.name==='terraArchive'
 const shell=document.body.hasAttribute('data-player')
 const cc=document.body.hasAttribute('data-cc')
 let receive
 function send(type){
   if(embedded)parent.postMessage({terra:type},'*')
   else receive(type)
 }
 if(!embedded){
   const home=new Audio('audio/home.wav')
   const contract=new Audio()
   let music=home, muted=false
   const toggle=document.createElement('button')
   toggle.id='bgm'
   document.body.append(toggle)
   function update(){
     toggle.textContent=(music.paused?'▶ 播放 ':muted?'🔇 ':'♫ ')+(music===home?'玩乐时光':'危机合约')
     toggle.title=music.paused?'播放音乐':muted?'取消静音':'静音'
   }
   function play(){
     music.loop=true
     music.muted=muted
     music.onplaying=music.onpause=update
     if(music.paused)music.play().catch(update)
     update()
   }
   receive=type=>{
     if(type==='cc'||type==='home'){
       const next=type==='cc'?contract:home
       if(next!==music){music.pause();music=next}
       if(music===contract&&!contract.src)contract.src='audio/cc.wav'
       music.volume=.27
       play()
     }else if(type==='start')play()
     else if(type==='voice')music.volume=.045
     else if(type==='restore')music.volume=.27
   }
   toggle.onclick=()=>{
     muted=music.paused?false:!muted
     play()
   }
   window.addEventListener('message',e=>{
     if(shell&&e.source===document.querySelector('iframe')?.contentWindow){if(e.data?.title)document.title=e.data.title;else receive(e.data?.terra)}
   })
   receive(cc?'cc':'home')
   if(shell)return
 }
 function announce(){
   send(cc?'cc':'home')
   if(embedded)parent.postMessage({title:document.title},'*')
 }
 announce()
 window.addEventListener('pageshow',announce)
 for(const event of ['pointerdown','keydown','click']){
   document.addEventListener(event,e=>{
     if(!e.target.closest?.('#bgm'))send('start')
   },true)
 }
 if(embedded){
   for(const link of document.querySelectorAll('a[href^="index.html"]')){
     link.setAttribute('href',link.getAttribute('href').replace('index.html','home.html'))
   }
   document.addEventListener('click',e=>{
     if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.target.closest('a[href="contracts.html"]'))send('cc')
   })
 }
 const name=document.body.dataset.title
 const clips={陈:'交谈1 作战中1',能天使:'问候 交谈1 交谈2 闲置 作战中4',莫斯提马:'交谈2 完成高难行动 周年庆典',深靛:'部署2 进驻设施'}
 if(!clips[name])return
 const bar=document.createElement('section')
 bar.className='voices'
 bar.innerHTML='<strong>干员语音 / VOICE</strong>'
 document.querySelector('#detail-content').prepend(bar)
 let current
 window.addEventListener('pagehide',()=>current?.reset())
 for(const label of clips[name].split(' ')){
   const btn=document.createElement('button')
   bar.append(btn)
   btn.textContent='▷ '+label
   btn.onclick=()=>{
     const stop=current?.btn===btn
     current?.reset()
     if(stop)return
     const voice=new Audio('audio/'+name+'/'+label+'.wav')
     function reset(){
       if(current?.btn!==btn||current.reset!==reset)return
       voice.pause()
       send('restore')
       btn.textContent='▷ '+label
       current=null
     }
     current={btn,reset}
     voice.onended=reset
     send('voice')
     btn.textContent='■ '+label
     voice.play().catch(reset)
   }
 }
})()

