const $=s=>document.querySelector(s), main=$('main')
const ops=[
 ['exusiai','能天使','企鹅物流','狙击','gal-4',[3,1,2],'问候 交谈1 交谈2 闲置 作战中4','#ff7258'],
 ['chen','陈','龙门近卫局','近卫','chen',[4],'交谈1 作战中1','#78bcff'],
 ['mostima','莫斯提马','自由信使','术师','world-arts',[6,5,8],'交谈2 完成高难行动 周年庆典','#b1a3ff'],
 ['indigo','深靛','罗德岛','术师','op-7',[7],'部署2 进驻设施','#66ddd3']
]
const world={originium:'源石',rhodes:'罗德岛',reunion:'整合运动',infected:'感染者',nomadic:'移动城邦',arts:'源石技艺'}
const gallery=['gal-2','gal-6','gal-4','gal-3','gal-1','gal-5','hero-bg','about-bg',...ops.flatMap(o=>o[5].map(n=>'op-'+n)),...Object.keys(world).map(k=>'world-'+k)]
const paths=[
'M4 12L24 2l20 10-3 18-17 16L7 30Z M12 14l12 21 12-21-12 6Z M24 2v9',
'M4 8h40v32H4Z M11 32q7-12 14 0 M18 14a5 5 0 1 0 .1 0 M30 17h9m-9 7h9m-9 7h6',
'M24 3a21 21 0 1 0 .1 0M24 3q-20 21 0 42 20-21 0-42M3 24h42M8 12q16 8 32 0M8 36q16-8 32 0',
'M4 6h40v36H4Z M4 35l13-14 9 10 7-7 11 12 M32 12a4 4 0 1 0 .1 0'
]
const icon=n=>`<svg aria-hidden="true" viewBox="0 0 48 48"><path d="${paths[n]}" stroke="currentColor" fill="none" stroke-width="2.5"/></svg>`
const num=n=>String(n).padStart(2,'0')
const url=k=>'assets/'+k+'.jpg'
let chosen=readLocal('assistant',0),art=0,light=[],slide=0
const dialog=$('dialog')
function view(list,i){
 light=list;slide=(i+list.length)%list.length
 $('dialog img').src=url(list[slide])
 $('dialog span').textContent=num(slide+1)+' / '+num(list.length)
 if(!dialog.open)dialog.showModal()
}
$('.close').onclick=()=>dialog.close()
$('dialog div button').onclick=()=>view(light,slide-1)
$('dialog div button:last-child').onclick=()=>view(light,slide+1)
document.addEventListener('keydown',e=>{
 if(dialog.open&&['ArrowLeft','ArrowRight'].includes(e.key))view(light,slide+(e.key==='ArrowLeft'?-1:1))
})
function clock(){
 const d=new Date()
 $('time').textContent=[d.getFullYear(),num(d.getMonth()+1),num(d.getDate())].join('.')+'　'+num(d.getHours())+':'+num(d.getMinutes())
}
clock();setInterval(clock,10000)
function lobby(){
 const [key,name,faction,role,pic,,clips]=ops[chosen]
 main.innerHTML=`<div class="cover c${chosen}"><img src="${url(pic)}" alt="${name}"></div>
 <div class="mast"><small>RHODES ISLAND</small><h1>明日方舟</h1><div>ARKNIGHTS</div></div>
 <button class="speak" aria-label="点击${name}播放语音"></button>
 <nav class="commands">${[['cc','危机合约','14 期作战记录'],[key,'干员档案','04 名干员'],['atlas','泰拉万象',''],['gallery','影像回廊','']].map(([hash,title,sub],i)=>`<a href="#${hash}">${icon(i)}<div>${title}<small>${sub}</small></div><b>↗</b></a>`).join('')}</nav>
 <div class="selector"><small>助理　${num(chosen+1)} / 04</small><div><button aria-label="上一位">‹</button><strong>${name}</strong><button aria-label="下一位">›</button></div><button id="listen">▷　${faction}　/　${role}</button></div>
 <footer><span>罗德岛　／　个人档案馆</span><a href="#about">关于本站　＋</a></footer>`
 const switchTo=step=>{stopVoice();chosen=(chosen+step+4)%4;lobby()}
 $('.selector div button').onclick=()=>switchTo(-1)
 $('.selector div button:last-child').onclick=()=>switchTo(1)
 $('.speak').onclick=$('#listen').onclick=()=>{const lines=clips.split(' ');speak(name,lines[Math.floor(Math.random()*lines.length)])}
 lobbyExtras()
 const img=$('.cover img')
 main.onpointermove=e=>{
 if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion:reduce)').matches)img.style.transform='translate('+ (0.5-e.clientX/innerWidth)*13+'px,'+(0.5-e.clientY/innerHeight)*10+'px)'
 }
}
function dossier(key,isOp){
 const list=isOp?Object.fromEntries(ops.map(o=>o.slice(0,2))):world
 const op=ops[chosen], pics=isOp?op[5].map(n=>'op-'+n):['world-'+key]
 main.style.setProperty('--ink',isOp?op[7]:'#ffc839')
 main.innerHTML=`<aside><small>${isOp?'干员档案':'泰拉万象'}</small>${Object.entries(list).map(([id,label],i)=>`<a href="#${id}" class="${id===key?'on':''}"><small>${num(i+1)}</small>${label}</a>`).join('')}</aside>
 <div class="portrait"><button class="art"><img alt="${list[key]}" src="${url(pics[0])}"></button>
 <section>${pics.map((p,i)=>`<button class="thumb" aria-label="插画 ${i+1}"><img src="${url(p)}" alt=""></button>`).join('')}<button id="zoom">查看大图 ↗</button></section></div>
 <article><small>${key.toUpperCase()}</small><h1>${list[key]}</h1>
 ${isOp?`<div class="voices">${op[6].split(' ').map(s=>`<button>${s}</button>`).join('')}</div>`:''}
 ${records[key]}<a href="https://prts.wiki/w/${list[key]}" target="_blank" rel="noopener">资料参考 · PRTS ↗</a></article>`
 if(isOp)research(chosen)
 else $('aside').insertAdjacentHTML('afterbegin','<a href="#atlas">← 地理索引</a>')
 art=0
 const zoom=()=>view(pics,art)
 $('#zoom').onclick=zoom
 $('.art').onclick=isOp?()=>{const lines=[...document.querySelectorAll('.voices button')];lines[Math.floor(Math.random()*lines.length)].click()}:zoom
 document.querySelectorAll('.thumb').forEach((b,i)=>b.onclick=()=>{$('.art img').src=url(pics[art=i])})
 document.querySelectorAll('.voices button').forEach(b=>b.onclick=()=>speak(op[1],b.textContent,b))
}
function render(){
 const key=location.hash.slice(1)||'home'
 const id=ops.findIndex(o=>o[0]===key)
 if(window.endMark){window.endMark.destroy();window.endMark=null}
 clearInterval(tacticalTimer)
 const cc=key==='cc'||key==='stats'||/^cc-([0-9]|1[0-3])$/.test(key)
 dialog.close()
 stopVoice();if(key!=='radio')selectMusic(cc)
 main.onpointermove=null
 main.className='inside'
 main.style.removeProperty('--ink')
 $('#back').hidden=false
 if(key==='journal')journal()
 else if(key==='radio')radio()
 else if(key==='atlas'||key==='world')atlas()
 else if(key==='stats')stats()
 else if(cc)museum()
 else if(id>=0||key==='operators'||Object.hasOwn(world,key)){
 if(id>=0)chosen=id
 main.className='dossier'
 dossier(key==='operators'?ops[chosen][0]:key,id>=0||key==='operators')
 }else if(key==='gallery'){
 main.innerHTML='<h1>影像回廊</h1><div class="gallery">'+gallery.map((p,i)=>`<button><img src="${url(p)}" loading="lazy" alt="插画 ${i+1}"><small>${num(i+1)}</small></button>`).join('')+'</div>'
 document.querySelectorAll('.gallery button').forEach((b,i)=>b.onclick=()=>view(gallery,i))
 }else if(key==='about'){
 main.innerHTML=`<article class="about"><small>WEB DESIGN　/　2026</small><h1>关于本站</h1><p>我选了能天使、陈、莫斯提马和深靛作为首页助理。点一下人物就能听到她的语音，也可以在干员档案里逐条试听。</p><p>危机合约从初代收录到起源行动。选一枚徽章，就能对照地图查看当时的通关纪录。</p><p>非商业网页设计课程作品。游戏、美术与语音版权归原权利人所有，同人插画归各自画师所有。</p><a href="https://prts.wiki/">PRTS ↗</a>　<a href="https://ak.hypergryph.com/">明日方舟官网 ↗</a></article>`
 terminal()
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const canvas=document.createElement('canvas');canvas.className='endMark';canvas.setAttribute('aria-label','RHODES ISLAND');main.append(canvas)
 const pt=window.endMark=new ParticleText(canvas,{fontSize:Math.min(80,innerWidth/10),gap:2,particleSize:1.05,mouseRadius:60,origin:'bottom'})
 pt.setText('RHODES ISLAND');pt.start()
 }
 }else{chosen=readLocal('assistant',chosen);main.className='lobby';$('#back').hidden=true;lobby()}
 document.title=($('main h1')?.textContent||'明日方舟')+' · 泰拉档案'
 if(window.GlowCursorSettings)GlowCursorSettings.enabled=!!document.querySelector('.lobby,.gallery,.atlas')
 resetIdle()
 scrollTo(0,0)
}
window.addEventListener('hashchange',render)
render()
if(!location.hash&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const intro=document.createElement('button')
 intro.className='intro'
 intro.innerHTML=$('.brand svg').outerHTML+'<canvas></canvas><small>点击跳过　›</small>'
 document.body.append(intro)
 const canvas=intro.querySelector('canvas')
 const pt=new ParticleText(canvas,{gap:2,fontSize:Math.min(115,innerWidth/6),particleSize:1.15,fontWeight:900})
 pt.setText('明日方舟');pt.start()
 const finish=()=>{pt.destroy();intro.remove()}
 intro.onclick=finish
 setTimeout(finish,3050)
}
