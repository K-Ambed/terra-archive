const hearts=new Set(readLocal('hearts',[]))
function updateRadio(){
 if(!$('#seek'))return
 const length=music.duration||0
 const fmt=n=>num(Math.floor(n/60))+':'+num(Math.floor(n%60))
 $('#duration').textContent=fmt(music.currentTime)+' / '+fmt(length)
 $('#seek').value=length?music.currentTime/length*1000:0
 $('#now').textContent=music===bg?'玩乐时光':'危机合约展示曲'
 $('#mute').textContent=music.paused?'播放':muted?'取消静音':'静音'
}
for(const track of [bg,ccMusic]){
 track.addEventListener('timeupdate',updateRadio)
 track.addEventListener('loadedmetadata',updateRadio)
}
function radio(){
 main.className='inside radio'
 main.innerHTML=`<div class="booth"><div class="vinyl"></div><div><small>本地播放　/　02</small><h1 id="now"></h1>
 <input id="seek" aria-label="播放进度" type="range" max="1000"><small id="duration"></small>
 <div class="tools"><button id="prev">上一首</button><button id="mute"></button><button id="next">下一首</button><label>音量 <input id="gain" type="range" max="100" value="${Math.round(gain*100)}"></label></div>
 <small>单曲循环。离开唱片馆后恢复所在页面的配乐。</small></div></div>
 <div class="heading"><h2>塞壬唱片选听</h2><button id="likes">只看收藏</button></div>
 <p>从起源行动的两首曲子开始。点曲名打开官方播放页，先静音本站可以避免两边同时响。</p>
 <div id="tracklist"></div>`
 $('#prev').onclick=$('#next').onclick=()=>{selectMusic(music===bg);updateRadio()}
 $('#mute').onclick=()=>{sound.click();updateRadio()}
 $('#gain').oninput=e=>{gain=e.target.value/100;music.volume=gain;saveLocal('gain',gain)}
 $('#seek').oninput=e=>{if(music.duration)music.currentTime=e.target.value*music.duration/1000}
 let fav=false
 const refs=[13,13,12,11,10,9,8,6,7,6,5,4,3,2,'陈',1,'企鹅物流']
 function tracks(){
 $('#tracklist').innerHTML=musicIndex.map(([cid,name,artist],i)=>fav&&!hearts.has(cid)?'':`<div class="song"><button aria-label="收藏 ${name}" aria-pressed="${hearts.has(cid)}" data-cid="${cid}">${hearts.has(cid)?'★':'☆'}</button><a target="_blank" rel="noopener" href="https://monster-siren.hypergryph.com/music/${cid}">${name} ↗<small>${artist}</small></a><a href="#${typeof refs[i]==='number'?'cc-'+refs[i]:i===14?'chen':'exusiai'}">${typeof refs[i]==='number'?seasons[refs[i]][0]+'行动':refs[i]}</a></div>`).join('')||'<p>点星号收藏歌曲。</p>'
 document.querySelectorAll('.song button').forEach(b=>b.onclick=()=>{
 const id=b.dataset.cid
 if(hearts.has(id))hearts.delete(id);else hearts.add(id)
 saveLocal('hearts',[...hearts]);tracks()
 })
 }
 $('#likes').onclick=e=>{fav=!fav;e.target.textContent=fav?'查看全部':'只看收藏';tracks()}
 updateRadio();tracks()
}
let idle
function resetIdle(){
 clearTimeout(idle)
 if(main.classList.contains('lobby')&&chosen===0&&!muted&&!music.paused){
 idle=setTimeout(()=>{if(!document.hidden&&!voice&&!music.paused&&!muted&&chosen===0&&main.classList.contains('lobby'))speak('能天使','闲置')},90000)
 }
}
for(const e of ['pointerdown','keydown','visibilitychange','pointermove'])document.addEventListener(e,resetIdle,{passive:true})
bg.addEventListener('playing',resetIdle)
function lobbyExtras(){
 saveLocal('assistant',chosen)
 const hr=new Date().getHours()
 const hello=hr<5?'夜深了':hr<11?'早上好':hr<14?'中午好':hr<18?'下午好':'晚上好'
 const again=readLocal('arrived',false)
 $('footer').innerHTML=`<span>${hello}，博士。　${again?'欢迎回来。':''}</span><a href="#journal">博士手记 ↗</a><a href="#radio">唱片馆</a><a href="#about">关于本站</a>`
 saveLocal('arrived',true)
 let times=0,last=0
 const talk=$('.speak').onclick
 $('.speak').onclick=()=>{
 const now=Date.now()
 times=now-last<900?times+1:1;last=now
 if(chosen===0&&times===3){speak('能天使','作战中4');toast('企鹅物流 · 三连击');times=0}else talk()
 }
 resetIdle()
}
function terminal(){
 $('.about').insertAdjacentHTML('beforeend',`<details><summary>终端　/　输入 HELP 查看指令</summary><form id="terminal"><input aria-label="终端指令" maxlength="30" autocomplete="off" placeholder="HELP"><button>执行</button></form><p id="result"></p></details><p><small>关卡、技能及语音文本参考 <a href="https://github.com/Kengxxiao/ArknightsGameData" target="_blank">ArknightsGameData</a>。合约条目参考 PRTS，音乐索引来自塞壬唱片。个人手记、部署标记和收藏不会上传。</small></p>`)
 $('#terminal').onsubmit=e=>{
 e.preventDefault()
 const key=$('#terminal input').value.trim().toUpperCase()
 if(key==='BASEPOINT')location.hash='journal'
 else if(key==='MOSTIMA')location.hash='mostima'
 else if(key==='CC12'){location.hash='cc';setTimeout(()=>{$('#plan').open=true;$('#plan').scrollIntoView()},100)}
 else $('#result').textContent=key==='HELP'?'BASEPOINT · 手记　/　MOSTIMA · 首位精二六星　/　CC12 · 沙盘':'未收录的指令。输入 HELP 查看。'
 }
}
