const originEffects=[
 '寻仇者与普通复仇者 · 生命 +50%，防御 +60%，攻击 +15%',
 '领袖生命 +60%，半血以下攻击额外 +30%',
 '敌方攻击 +30%','敌方生命 +40%','我方攻击 −15%','我方攻速 −20','我方生命上限 −20%',
 '近卫、辅助费用 ×2','术师、特种费用 ×2','自然回费 −25%','编队上限 10 人','同时部署上限 7 人','在下方追加一座祭坛','防御点耐久降到 1','敌方防御 +200','再部署耗时 +75%','迫击炮兵攻防各 +40%','敌人移速 +40%',
 '寻仇者与普通复仇者 · 生命 +80%，防御 +100%，攻击 +30%，重量 +1',
 '领袖生命 +100%，半血以下攻击额外 +50%，重生无敌 5 秒',
 '敌方攻击 +50%','敌方生命 +80%','我方攻击 −30%','我方攻速 −40','我方生命上限 −40%',
 '禁用近卫和辅助','禁用术师和特种','自然回费 −50%','编队上限 7 人','同时部署上限 5 人','游击队萨卡兹战士生命 +120%，攻速 +70',
 '寻仇者与普通复仇者 · 生命 +120%，防御 +150%，攻击 +60%，重量 +1',
 '领袖获得抵抗，生命 +150%。半血以下攻击额外 +100%，减伤 30%。重生无敌 15 秒',
 '领袖获得抵抗，生命 +150%，攻速 +100。半血以下攻击额外 +100%，减伤 60%。重生无敌 20 秒',
 '敌方攻击 +80%','敌方生命 +120%','我方攻击 −50%','我方生命上限 −55%'
]
const credits=[
 'A2 负责攻略，folet、鱼鸽鸽、只炮等协助研究。',
 'A2、血狼提出思路，龙哥完成。日服与繁中服还有多位成员参与推演。',
 'MAJIHORSE 与 black丶旋律共同研究 27 级打法。',
 '鱼哥哥完成攻略。只炮的雷蛇充电思路提供了基础，血狼破军、白银皇等参与讨论。',
 'deathscythe 提出解法，六元的火龙果继续优化。',
 '只炮、龙哥、鱼哥共同研究，鱼哥完成。旧约给柏喙补充技力的思路延续到了新约。',
 '法术大师-A2、MAJIHORSE、血狼破军、Andrew_Ju、black丶旋律等参与攻略，龙哥完成。',
 '上大夫空乙己、琉璃、血白、老黑、钉子、hurt、安奇、菲利猫、啊这与就这、i萌萌哒好死、FREEAGLE_ay、聚散华、余北呀、一二三亖、ari。',
 '堕尘、小猫头鹰777 参与攻略。',
 '这里链接的是日服九人 33 级录像，由百日草攻略。简中服首杀另见下方寻昼战报。',
 '没有-MeiYou、法术大师-A2 提出思路，空祈_ 完成，其他优化成员见视频说明。',
 '黑蓑影卫攻略组发布。视频简介列出的辅助成员为钉子、x2048x、棋棋。',
 '血白、棋棋、上大夫、派斯、钉子、x2048x 参与攻略。kyj 与棋棋提出循环控制方案。',
 '鱼鸽负责构思，鸭鸭、阿冰、血狼、闲空优化。龙哥、阿冰、鸭鸭、华亓参与攻略，最终由龙哥完成。'
]
const fieldNotes=[
 '把寻仇者和复仇者的路线与普通士兵分开看。压低血量后它们会更危险，先在阻挡点前留出减速距离，再决定在哪里集中输出。',
 '破碎大道有岩浆喷发地块。高能源石虫倒下时还会爆炸，最后一击打在哪里，直接影响前排和相邻干员能否站住。',
 '弑君者能越过阻挡，幽灵则不能被常规阻挡。对照传送口与震撼装置，看看同一段减速区能覆盖几条路线。',
 '浮士德的强化射击要有人承受，弩炮还会沿直线施压。先排部署顺序，再检查治疗范围能不能覆盖最后落地的干员。',
 '攻击哨兵会惊醒待命中的萨卡兹。先查清群体攻击会扫到谁，再看穿刺手从哪里起跑，别让两种压力同时到达。',
 '巨像移动慢，泥岩还会获得护盾。把碎石当成路线规划的一部分，观察延长其中一条路后，两个重型目标是否仍然重叠。',
 '腐败骑士与凋零骑士分路出现。一方先倒会强化另一方，留意最后一轮技能能否让两边的击杀时间接近。',
 '沙尘暴会改变部署条件。先定位土石结构，再观察它后面有哪些安全格，尤其要考虑结构被破坏后谁会先失去掩护。',
 '灰齐山麓的明晦地块影响交战。先确认阿咬经过哪些变色位置，再判断阻挡位应当保持哪种属性。',
 '霓虹与干员朝向共同决定视野。试着从两侧向中间照亮，比较拓拉的路线和薇薇安娜蓄力时队伍的站位。',
 '钵海收割者受到伤害后会加速行动。过早打醒它，可能让神经损伤和首言者的攻击撞在一起。先划出停火区。',
 '伦蒂尼姆城防副炮会盯上高阻挡目标。找一个与主阵地隔开的落点，再看曼弗雷德的路线能否与炮击交会。',
 '潮水会改变可部署区域。把水上平台和高台一起看，给无法阻挡的工蚁留出完整的远程火力覆盖。',
 '左侧有一座源石祭坛，选中「祭祀场」后，下方会多出一座。它们的脉冲会同时伤害敌我双方。第六批出现的是带引号的领袖“复仇者”，别和前面的普通复仇者混在一起。'
]
const tilesCN={forbidden:'不可通行',start:'敌方入口',end:'保护目标',road:'道路',floor:'禁部署道路',wall:'高台',bigforce:'推力地块',infection:'活性源石',volcano:'岩浆喷发',telin:'传送入口',telout:'传送出口',smog:'特殊地面',healing:'医疗符文',defup:'防御符文',fence:'障碍',hole:'地穴',yinyang_wall:'明晦高台',yinyang_road:'明晦地面',yinyang_switch:'明晦变换',flystart:'空中入口',deepsea:'水域',fence_bound:'围栏'}
const tagCC=i=>i?'#'+(i-1):'β'
let tacticalTimer
function seasonTools(i){
 clearInterval(tacticalTimer)
 stamp('maps',i)
 const m=maps[i],s=seasons[i],el=$('#extra')
 el.innerHTML=`<div class="readout"><article><small>${m.date}　国服开放</small><h3>看图要点</h3><p>${fieldNotes[i]}</p></article>
 ${i===13?`<a class="memo" href="#journal"><small>博士手记　01</small><h3>起源行动，我凹了一天多。</h3>读手记　↗</a>`:`<div><small>首杀署名</small><h3>${s[6]}</h3><a href="#stats">查历届记录 ↗</a></div>`}</div>
 <details><summary>录像署名与解法来源</summary><p>${credits[i]}</p><a target="_blank" href="https://www.bilibili.com/video/BV${videos[i]}">原视频简介与完整署名 ↗</a></details><details id="plan"><summary>战术沙盘　/　${m.waves.length} 批出敌 · 点击展开</summary><div id="battle"></div></details>
 <details><summary>常驻合约索引　/　${m.terms.length} 项</summary>
 ${i===13?'<p>以三级「火与钢」为例，领袖“复仇者”重生后有 20 秒无敌。生命低于一半时，受到的伤害还会减少 60%。回看录像时可以分别观察重生和半血这两个节点。</p>':''}
 <p>按危机等级排列。同名条目可能作用于不同职业，选择限制、互斥关系和新增时间见原表。</p>
 <a target="_blank" href="https://prts.wiki/w/危机合约/${i?s[0]+'行动':'2019'}/合约详情">PRTS · 完整效果与组合 ↗</a>
 ${[1,2,3].map(n=>`<h3>等级 ${n}</h3><div class="terms">${m.terms.filter(t=>t[0]===n).map(t=>`<span>${t[1]}${i===13?'<small>'+originEffects[m.terms.indexOf(t)]+'</small>':''}</span>`).join('')}</div>`).join('')}</details>
 <p><small>地图与合约索引参考 PRTS、<a href="https://github.com/Kengxxiao/ArknightsGameData" target="_blank">ArknightsGameData ↗</a>　 ·　 战术提示为本站解读</small></p>`
 $('#plan').ontoggle=e=>{
 if(!e.currentTarget.open){clearInterval(tacticalTimer);if($('#playWave'))$('#playWave').textContent='自动演示';return}
 if(!$('#battle').children.length)board(i)
 }
}
function board(i){
 const {tiles,traps,waves,routes}=maps[i],w=tiles[0].length,h=tiles.length
 const marks=new Map()
 let at=0
 $('#battle').innerHTML=`<p>选批次和敌人查看路线。连线按原始路径点绘制，可能跨过障碍或传送口，不模拟寻路、合约变化和实战时间。◆ 表示预设装置，◇ 表示条件装置，＊表示条件出敌。</p>
 ${i===13?'<button id="boss">定位第六批领袖「复仇者」　↘</button>':''}<div class="tools"><button id="prevWave">‹ 上一批</button><b id="wave"></b><input type="range" id="timeline" aria-label="出敌批次" min="1" max="${waves.length}"><button id="nextWave">下一批 ›</button><button id="playWave">自动演示</button></div>
 <div class="boardLayout"><div><div class="grid" style="--width:${w}"><svg viewBox="0 0 ${w} ${h}"></svg></div><p id="position" aria-live="polite">红色为敌方入口，蓝色为保护目标。选择地块查看属性。</p></div>
 <div><h3>本批敌人</h3><div id="enemies"></div>
 <h3>我的部署标记</h3><div class="tools"><select id="marker" aria-label="干员标记"><option>查看</option>${ops.map(o=>`<option>${o[1]}</option>`).join('')}<option>阻挡位</option><option>治疗位</option><option>擦除</option></select>
 <select id="direction" aria-label="朝向"><option>→</option><option>↑</option><option>←</option><option>↓</option></select><button id="clear">清空</button></div>
 <p>选好干员和方向，再点格子。标记用于自己推演，离开赛季后清空。</p></div></div>`
 const grid=$('.grid')
 tiles.forEach((row,y)=>row.forEach(([type,side],x)=>{
 const device=traps.find(t=>t[0]===x&&t[1]===y)
 const token=device?.[2],optional=device?.[3]
 const b=document.createElement('button'),id=String.fromCharCode(65+y)+(x+1)
 const info=id+'　'+(tilesCN[type]||type)+' · '+({NONE:'不可部署',MELEE:'地面位',RANGED:'高台位',ALL:'可部署'}[side]||side)+(token?' · '+token+(optional?'（条件出现）':''):'')
 b.className=type+' '+side
 b.title=info;b.setAttribute('aria-label',info)
 const base=token?(optional?'◇':'◆'):type==='end'?'◎':type.includes('start')?'▸':''
 b.textContent=base
 b.onfocus=b.onmouseenter=()=>$('#position').textContent=info+(marks.has(id)?' · '+marks.get(id):'')
 b.onclick=()=>{
 const j=$('#marker').selectedIndex
 if(j===7){marks.delete(id);b.textContent=base}
 else if(j){
 const wanted=[null,'RANGED','MELEE','RANGED','RANGED','MELEE','RANGED'][j]
 if(token||side!==wanted&&side!=='ALL'){$('#position').textContent=info+'　无法放置此标记';return}
 const label=$('#marker').value
 marks.set(id,label+$('#direction').value)
 b.textContent=label[0]+$('#direction').value
 }
 b.classList.toggle('marked',marks.has(id));b.onfocus()
 }
 grid.append(b)
 }))
 $('#clear').onclick=()=>{marks.clear();document.querySelectorAll('.marked').forEach(b=>{b.textContent='';b.classList.remove('marked')});$('#position').textContent='已清空标记'}
 function batch(n){
 at=(n+waves.length)%waves.length
 $('#timeline').value=at+1
 $('#wave').textContent=num(at+1)+' / '+num(waves.length)
 $('#enemies').innerHTML=''
 for(const [name,count,route,flag] of waves[at]){
 let b=document.createElement('button')
 b.textContent=(name.startsWith('enemy_')?'特殊单位':name)+' ×'+count+(flag?'＊':'')
 b.onclick=()=>{
 for(const t of $('#enemies').children)t.classList.toggle('on',t===b)
 const pts=routes[route].map(([x,y])=>[x+.5,y+.5])
 $('.grid svg').innerHTML='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#ffd149" stroke-width=".09" stroke-dasharray=".22 .1"/>'+pts.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r=".105" fill="#fff"/>').join('')
 }
 $('#enemies').append(b)
 }
 $('#enemies button').click()
 }
 $('#timeline').oninput=e=>batch(+e.target.value-1)
 $('#prevWave').onclick=()=>batch(at-1)
 $('#nextWave').onclick=()=>batch(at+1)
 $('#playWave').onclick=e=>{
 const run=e.target.textContent==='自动演示'
 clearInterval(tacticalTimer)
 if(run)tacticalTimer=setInterval(()=>batch(at+1),2600)
 e.target.textContent=run?'暂停':'自动演示'
 }
 if(i===13)$('#boss').onclick=()=>{batch(5);$('#enemies button:nth-child(4)').click()}
 batch(0)
}
function stats(){
 main.className='inside stats'
 main.innerHTML=`<a href="#cc">← 返回合约展馆</a><h1>十四期合约记录</h1>
 <p>同一赛季取各服公开最高值。选择柱条回看地图，切换指标比较首周、次周和首杀耗时。</p>
 <div class="tools"><select id="metric" aria-label="统计指标"><option>新约最高</option><option>旧约最高</option><option>新旧约差值</option><option>新约首杀耗时 / 小时</option></select></div>
 <div class="chart"></div><p>不同赛季的理论上限不同，等级高低不能单独衡量难度。初代没有精确首杀用时。</p>
 <h2>攻略组与个人署名</h2><p>只统计上面十四项新约最高纪录，合作完成时每个署名各计一次。点名称查看对应赛季与原录像。</p><div id="teams"></div>`
 function plot(){
 const j=$('#metric').selectedIndex
 const v=seasons.map(([, ,a,,c,,,time])=>{
 const [h,m,s]=time.slice(-8).split(':').map(Number)
 return [c,a,c-a,Math.round((h+m/60+s/3600+(time.includes('天')?parseInt(time)*24:0))*100)/100][j]
 })
 const peak=Math.max(...v.filter(Number.isFinite))
 $('.chart').innerHTML=v.map((n,i)=>`<a href="#cc-${i}" style="--bar:${(n||0)*100/peak}%"><b>${Number.isFinite(n)?n:'—'}</b><i></i>${seasons[i][0]}</a>`).join('')
 }
 $('#metric').onchange=plot;plot()
 const groups={}
 seasons.forEach((s,i)=>s[6].split('、').forEach(g=>(groups[g]??=[]).push(i)))
 $('#teams').innerHTML=Object.entries(groups).sort((a,b)=>b[1].length-a[1].length).map(([g,ids])=>`<details><summary>${g}　·　${ids.length} 期</summary>${ids.map(i=>`<p><a href="#cc-${i}">${tagCC(i)} ${seasons[i][0]}　${seasons[i][4]} 级</a>　${seasons[i][7]}　<a href="https://www.bilibili.com/video/BV${videos[i]}" target="_blank">${i===9?'日服少人录像':'录像'} ↗</a></p>`).join('')}</details>`).join('')
}
