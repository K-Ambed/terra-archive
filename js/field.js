// 个人手记与收藏只存放在本机浏览器。
function readLocal(key,fallback){
 try{return JSON.parse(localStorage.getItem('terra.v3.'+key))??fallback}catch{return fallback}
}
function saveLocal(key,value){
 try{localStorage.setItem('terra.v3.'+key,JSON.stringify(value));return true}catch{return false}
}
const visited={ops:new Set(readLocal('ops',[])),maps:new Set(readLocal('maps',[]))}
function stamp(what,id){
 const set=visited[what]
 if(set.has(id))return
 set.add(id)
 saveLocal(what,[...set])
 if(set.size===(what==='ops'?4:14))toast(what==='ops'?'纪念章已解锁 · 四人同行':'纪念章已解锁 · 再赴起源')
}
function toast(info){
 const el=document.createElement('div')
 el.className='toast';el.textContent=info;el.setAttribute('role','status')
 document.body.append(el);setTimeout(()=>el.remove(),3100)
}
function stamps(){
 return [['四人同行',visited.ops.size,4,'浏览四份干员档案'],['再赴起源',visited.maps.size,14,'翻阅全部合约赛季']].map(([name,n,total,hint],i)=>
 `<div class="seal ${n===total?'won':''}"><svg viewBox="0 0 48 48"><path d="${emblems[i?13:6]}" stroke="currentColor" stroke-width="2.4" fill="none"/></svg><div>${name}<br><small>${hint}　${n} / ${total}</small></div></div>`).join('')
}
function journal(){
 main.className='notebook'
 main.innerHTML=`<div class="paper"><small>博士手记　 /　 01　　无名庇护所</small>
 <h1>起源行动，<br>我凹了一天多。</h1>
 <p>从初代到起源，一共十四期危机合约。问我最喜欢哪一期，我会选起源。换个问法，哪一期印象最深？还是起源。</p>
 <p>首杀纪录能精确到秒。轮到我自己，只记得一个大概。无名庇护所这张图，我来来回回凹了一天多。</p>
 <a href="#cc">翻到第 12 赛季　↗</a>
 <figure><img src="assets/map-13.png" alt="起源行动常驻图"><figcaption>无名庇护所　 /　 2023.03.21 开放</figcaption></figure></div>
 <div class="pageTwo"><img src="assets/op-6.jpg" alt="莫斯提马"><article><small>02　 /　 我的第一位精二六星</small>
 <h2>莫斯提马</h2><p>我的六星干员里，第一个升到精英二阶段的就是她。</p>
 <p>翻到起源行动，居然又能在首杀录像的复盘里见到她。</p>
 <button id="memory">▷　听莫斯提马的语音</button><a href="#mostima">查看档案与精二技能　↗</a></article></div>
 <article class="asideNote"><small>录像旁注　/　巅峰计划 · 《再赴起源》</small><h2>提前开了一次的技能</h2><p>按攻略组的复盘，崖心在最后一波没能及时拉人，莫斯提马临时开技能补位。后来领袖比计划更早倒下，她的技能还没转好。为了等这段时间，队伍又用了一次温蒂。回看录像时，可以留意这两次操作之间的联系。</p><a href="https://www.bilibili.com/video/BV1tc41157EC" target="_blank">看原录像与作者说明 ↗</a>　<a href="#cc-13">回到无名庇护所 ↗</a></article><section class="afterword"><div><h2>收藏进度</h2>${stamps()}</div><div><h2>下一页</h2><label for="note">留给下一次想记下来的事</label><textarea id="note" maxlength="4000" placeholder="这次带了哪些干员？哪一步最难？"></textarea><small id="saved">仅在当前浏览器本地保存，不随网页发布。</small></div></section>`
 $('#memory').onclick=()=>speak('莫斯提马','交谈2',$('#memory'))
 $('#note').value=readLocal('note','')
 $('#note').oninput=e=>$('#saved').textContent=saveLocal('note',e.target.value)?'已保存在当前浏览器，其他访客不可见。':'浏览器禁止保存，请自行备份。'
}
const stories=[
 ['多段射击与防御','过载模式会自动开启。先看精英敌人何时进入射程，再倒推部署时间。高防御会逐发抵消物理伤害，比较五连射和单次重击时，最好把敌人的防御也算进去。',
 '拉特兰出身 → 龙门的企鹅物流 → 罗德岛合作干员','喧闹法则 / 吾导先路',
 [['蕾缪安','姐姐。读《吾导先路》时，可以从她的经历回看能天使为什么一路追问过去的事。'],['莫斯提马','姐姐的旧友。能天使随她的足迹来到龙门，故事里留下了许多没能当面问完的问题。','mostima'],['德克萨斯','企鹅物流的搭档。同一场护送任务里，两人的性格差异在对话中格外明显。']]],
 ['把技力留在哪一刀','赤霄·拔刀同时造成物理和法术伤害，专三时初始技力等于消耗，可以落地开技能。绝影会连续寻找附近目标，周围的小兵可能改变每一刀的去向。',
 '龙门 → 近卫局特别督察组 → 离开龙门后的旅程','主线第五、七、八章 / 多索雷斯假日',
 [['魏彦吾','陈的舅舅。两人对感染者处境的分歧，让近卫局的职责和陈自己的判断发生了冲突。'],['塔露拉','同母异父的姐姐。读第八章时，可以把姐妹童年的经历与切尔诺伯格的重逢对照起来。'],['星熊','一起出勤的近卫局同僚。第五章里，她既是搭档，也是能当面质疑陈的人。']]],
 ['精二之后的两种控场','精二解锁序时之匙。它扩大攻击范围，配合减速与推力拉长敌人的行进时间。荒时之锁的窗口更短，适合对付能被晕眩的目标。把两招的初始技力与持续时间放在一起看，就能判断该提前多久部署。',
 '拉特兰旧日小队 → 万国信使 → 企鹅物流与罗德岛','喧闹法则 / 吾导先路',
 [['能天使','昔日队友的妹妹。她想知道姐姐受伤的经过，莫斯提马却一直很难给出回答。','exusiai'],['菲亚梅塔','曾经的小队成员，后来负责监视莫斯提马。她们一路同行，对过去却有不同的态度。'],['安多恩','旧日队友。那次任务中莫斯提马向他举铳，几个人的生活由此改变。']]],
 ['等一个束缚窗口','秘术师在没有合适目标时可以储存攻击。光影迷宫会提高天赋的触发几率，让射程内已被束缚的敌人持续受到法术伤害。把其他干员的束缚覆盖进来，也能利用这段时间。',
 '伊比利亚海岸 → 离开灯塔游历 → 登上罗德岛','干员档案资料 / 伊比利亚背景阅读《覆潮之下》',
 [['灯塔看守人','深靛曾在海岸学习守灯。她离开灯塔后仍在寻找让灯塔重新亮起来的办法。'],['蓝毒','在外勤途中与深靛相遇。她们的相识把一段沿海旅行接到了罗德岛。'],['格劳克斯','与蓝毒一起执行外勤时认识深靛。可以对照两人的档案，看看伊比利亚出身的干员各自如何离开故乡。']]]
]
function research(i){
 const [focus,tip,life,story,relations]=stories[i],p=profiles[i]
 stamp('ops',i)
 $('.voices').insertAdjacentHTML('afterend',`<div class="subtitle" aria-live="polite"></div>
 <section class="study">${i===2?'<a href="#journal">★　我的第一位精二六星 · 读手记 ↗</a>':''}
 <p>${p.facts.map(([k,v])=>k+' '+v).join('　')}</p>
 <h3>${focus}</h3><p>${tip}</p>
 <label>技能等级　<select id="rank"><option>等级 1</option><option>等级 7</option><option selected>专精三</option></select></label><div id="skills"></div>
 <details><summary>人物关系图与剧情索引 · 含剧透</summary><p>${life}</p>
 <div class="tieRoot">${ops[i][1]}</div><div class="ties">${relations.map(([n],j)=>`<button data-idx="${j}">${n}</button>`).join('')}</div><div id="story"></div>
 <p>阅读顺序　${story}</p></details>
 <details><summary>时装索引 · ${p.outfits.length}</summary><p>${p.outfits.join('　/　')}</p><a target="_blank" href="https://prts.wiki/w/${ops[i][1]}#干员外观">查看时装原画 ↗</a></details></section>`)
 function skillList(){
 $('#skills').innerHTML=p.skill.map((s,k)=>{
 const [name,start,cost,duration,text,kind,mode]=s[$('#rank').selectedIndex]
 return `<details><summary>S${k+1}　${name}　<small>${start} / ${cost} SP</small></summary><p>${mode==='INCREASE_WITH_TIME'?'自然回复':mode==='INCREASE_WHEN_ATTACK'?'攻击回复':'受击回复'} · ${kind==='MANUAL'?'手动':'自动'}触发 · ${duration>0?duration+' 秒':'瞬发'}<br>初始技力 ${start}　消耗 ${cost}</p><p>${text}</p></details>`
 }).join('')
 }
 $('#rank').onchange=skillList;skillList()
 const ties=document.querySelectorAll('.ties button')
 ties.forEach((b,j)=>b.onclick=()=>{
 ties.forEach(t=>t.classList.toggle('on',t===b))
 const [n,text,link]=relations[j]
 $('#story').innerHTML=`<p>${text}</p><a href="${link?'#'+link:'https://prts.wiki/w/'+n}" ${link?'':'target="_blank"'}>${n} ↗</a>`
 })
 ties[0].click()
}
const geography=[
 ['炎国',78,41,'岁与天灾','天师既研究自然现象，也要参与治理天灾。沿着岁兽的线索，可以读到山川、城镇和地方官员之间的联系。','将进酒','陈','chen'],
 ['龙门',72,32,'移动城市与边境贸易','龙门是炎国的移动城市。商贸让不同出身的人聚到一起，感染者居住区与市中心却有截然不同的生活条件。','主线第五章','陈','chen'],
 ['维多利亚',36,43,'谁控制伦蒂尼姆','王位长期空置，公爵掌握军队。萨卡兹军事委员会进入首都后，街区、工厂和补给线成了争夺的焦点。','主线第十章','城防副炮','cc-11'],
 ['乌萨斯',62,14,'矿场与感染者','矿场里的强制劳动和驱逐政策，让大量感染者失去家园。切尔诺伯格的事变是主线的起点。','主线序章','59 区废墟','cc-0'],
 ['拉特兰',47,62,'铳、共感与律法','萨科塔能感知彼此的情绪。与其他种族共同生活时，这份便利反而会让没有共感的人感到疏离。','吾导先路','莫斯提马','mostima'],
 ['伊比利亚',29,78,'灯塔为何沉寂','沿海城市曾受益于阿戈尔技术。大静谧截断了远洋航路。沿着海岸找灯塔，能把深靛的个人经历放回这段历史。','愚人号','深靛','indigo'],
 ['卡西米尔',37,24,'竞技场里的生意','骑士竞技有赞助、转播和广告。商业联合会需要观众，骑士却未必愿意把荣誉交给市场定价。','长夜临光','大骑士领酒吧街','cc-9'],
 ['哥伦比亚',14,39,'科学与开拓','企业、军方和科研机构共同出资的实验，也让研究成果归谁、风险由谁承担成为问题。莱茵生命是其中一例。','孤星','源石技艺','arts'],
 ['叙拉古',32,59,'家族与城市','家族提供保护，也以暴力划定势力范围。一座新城能否建立新的秩序，是拉维妮娅等人面对的问题。','叙拉古人','移动城邦','nomadic'],
 ['卡兹戴尔',56,45,'萨卡兹的故乡','战火一次次迫使萨卡兹离乡。巴别塔、军事委员会对重建故乡的不同选择，后来影响了罗德岛。','巴别塔','罗德岛','rhodes'],
 ['阿戈尔',14,90,'海面之下','深海城市与陆地的交流有限。海嗣的威胁使深海猎人走向陆地，也让伊比利亚重新面对大海。','覆潮之下','盐风溶洞','cc-10']
]
function atlas(){
 main.className='inside atlas'
 main.innerHTML=`<small>地理索引　/　11 个地点</small><h1>泰拉万象</h1>
 <div class="split"><div><div class="tools"><button id="minus">−</button><button id="plus">＋</button><button id="reset">复位</button><small>方位示意 · 非等比例</small></div>
 <div class="viewport"><div class="land"><svg viewBox="0 0 100 62" preserveAspectRatio="none"><path fill="#39474b" d="M4 20L15 13 25 15 36 8 54 10 64 3 83 9 89 19 96 29 88 46 73 49 67 57 52 49 47 42 39 45 38 52 24 53 18 45 22 38 10 36Z"/><path stroke="#819599" fill="none" stroke-width=".26" stroke-dasharray="1 1" d="M7 23L34 27 48 38 55 28 72 20 79 25M30 49L34 27 37 15 62 9M32 37L47 38M14 56L29 48"/></svg>
 ${geography.map(([name,x,y],i)=>`<button data-region="${i}" style="left:${x}%;top:${y}%">${name}</button>`).join('')}</div></div></div><article id="region"></article></div>
 <h2>剧情脉络　<small>按故事先后 · 含剧透</small></h2>
 <div class="chronicle">${['巴别塔｜卡兹戴尔内战中，特蕾西娅、凯尔希与博士曾在同一组织工作。','罗德岛｜巴别塔解体后，阿米娅和凯尔希等人以罗德岛的名义继续行动。','切尔诺伯格｜博士苏醒，营救小队在天灾和整合运动的夹击中撤出。','龙门｜罗德岛与近卫局合作，随后前往逼近龙门的切尔诺伯格核心城。','伦蒂尼姆｜故事转到维多利亚，罗德岛再次面对来自卡兹戴尔的旧事。'].map((s,i)=>`<div><small>0${i+1}</small><h3>${s.split('｜')[0]}</h3><p>${s.split('｜')[1]}</p></div>`).join('')}</div>
 <h2>基础词条</h2><div class="tools">${Object.entries(world).map(([id,n])=>`<a href="#${id}">${n} ↗</a>`).join('')}</div>`
 const land=$('.land'),port=$('.viewport')
 const pins=land.querySelectorAll('button')
 pins.forEach((pin,i)=>pin.onclick=()=>{
 const [name,,,title,text,story,more,key]=geography[i]
 pins.forEach(b=>b.classList.toggle('on',b===pin))
 $('#region').innerHTML=`<small>${num(i+1)} / 11</small><h2>${name}</h2><h3>${title}</h3><p>${text}</p><p>延伸阅读　${story}</p><a href="#${key}">${more} ↗</a>　<a href="https://prts.wiki/w/${name}" target="_blank">PRTS ↗</a>`
 })
 pins[0].click()
 let scale=1,drag
 function zoom(n){scale=Math.max(1,Math.min(2.5,n));land.style.width=scale*100+'%';land.style.height=scale*100+'%'}
 $('#plus').onclick=()=>zoom(scale+.5);$('#minus').onclick=()=>zoom(scale-.5)
 $('#reset').onclick=()=>{zoom(1);port.scrollTo(0,0)}
 port.onpointerdown=e=>{if(e.pointerType==='mouse'&&!e.target.closest('button')){drag=[e.clientX+port.scrollLeft,e.clientY+port.scrollTop];port.setPointerCapture(e.pointerId)}}
 port.onpointermove=e=>{if(drag)port.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)}
 port.onlostpointercapture=()=>drag=null
}
