const emblems=[
'M24 4 38 24 24 44 10 24Z M24 4V44M10 24H38',
'M4 39 18 7 23 22 29 12 44 39 26 31 18 39Z',
'M24 4 42 16 34 39 14 39 6 16Z M6 16H42L24 39Z M24 4V16',
'M8 40 17 24 40 5 30 31 8 40ZM8 40 40 5M7 22 27 42',
'M24 44Q-2 36 16 13L18 24 29 3Q27 17 38 23Q45 39 24 44L29 29 20 36Z',
'M8 9H40V31L24 43 8 31ZM15 16H33L24 32ZM24 32V43',
'M4 37 24 5 44 37Z M4 26 24 19 44 16 M24 19 43 26 M24 19 40 35',
'M4 17 14 5 24 17 34 5 44 17 24 43Z M4 17 24 31 44 17 M24 17V31',
'M24 4 11 22 18 22 7 35H41L30 22H37ZM24 20V44',
'M5 33H43M11 28A13 13 0 0 1 37 28ZM24 4V10M6 10 11 15M42 10 37 15M13 40H35',
'M3 18Q15 7 24 18T45 18M3 27Q15 16 24 27T45 27M3 36Q15 25 24 36T45 36',
'M24 6A18 18 0 1 0 24.1 6M3 38 45 10 M16 24 24 16 32 24 24 32Z',
'M4 12 24 4 44 12 24 20ZM4 21 24 30 44 21M4 31 24 42 44 31',
'M24 3 30 18 45 24 30 30 24 45 18 30 3 24 18 18ZM24 16V32M16 24H32'
]
const videos='1hi4y1x7rk 1W54y187jc 1eZ4y1H7L4 1sK411n7Ek 1py4y1z7bT 1Ki4y1F7Md 1v44y1z7gv 1dq4y1U7V1 1uR4y147Mh 1Q14y1e7wF 1Rc411j7Zt 1Yd4y1G77F 1x8411L7i6 1tc41157EC'.split(' ')
const jp={0:'新约 26 · 巅峰计划',1:'旧约 24',5:'新约 32 · 巅峰计划 / 8 人',9:'新约 33 · 黑蓑影卫攻略组 / 9 人'}
function museum(){
 main.className='museum'
 main.innerHTML=`<div class="heading"><h1>危机合约</h1><a href="#stats">历届统计 ↗</a><select aria-label="记录范围"><option>各服最高</option><option>简中服</option><option>日服已收录</option></select></div><div id="wall"></div><section id="report"></section><section id="extra"></section>
 <p>选择赛季徽章查看战绩。旧约为首周，新约为追加合约开放后。数字为实绩 / 理论上限。首杀按各服最高纪录列出，用时从对应服务器新约开放起算。日服仅列有明确来源的记录。</p>
 <a target="_blank" href="https://moegirl.uk/明日方舟/危机合约/统计">各服统计 ↗</a>　<a target="_blank" href="https://wiki.biligame.com/arknights/起源行动#历代合约总结">战绩与录像索引 ↗</a>　<a href="https://wiki.biligame.com/arknights/白鲸慢报06---危机合约08寻昼行动总结" target="_blank">寻昼战报 ↗</a>`
 const wall=$('#wall'),filter=$('select')
 let selected=Number(location.hash.split('-')[1]??13)
 function show(i){
 selected=i
 seasonTools(i)
 const [name,map,a,b,c,d,team,time,note]=seasons[i]
 const mode=filter.selectedIndex,cn=mode===1,japan=mode===2
 const old=cn&&i===1?23:a,now=cn?({0:25,1:27,10:38}[i]??c):c
 main.style.setProperty('--ink','#'+'e6cda4 d9a179 ecbf49 c0e5ec ff704d 96b7dd f595db f7af68 72d8a3 ffd865 6ed4ec ff9054 78bdfa ff6146'.split(' ')[i])
 Array.from(wall.children).forEach((btn,k)=>btn.setAttribute('aria-pressed',i===k))
 wall.children[i].scrollIntoView({block:'nearest',inline:'center'})
 const risk=(label,n,max)=>`<div>${label} · ${n===max?'登顶':'最高'}<br><strong>${n}</strong> / ${max}</div>`
 const vid=i===5&&japan?'1u3411r7R5':i===1&&cn?'157411D7Zk':videos[i]
 $('#report').innerHTML=`<div class="map"><img src="assets/map-${i}.png" alt="${map}地图"><a href="https://prts.wiki/w/${map}" target="_blank">${map}　/　PRTS ↗</a></div>
 <div><small>CC ${i?'#'+(i-1):'β'}　 /　${2019+(i>0)+(i>4)+(i>8)+(i>12)}</small><h2>${name}${i?'行动':'危机合约'}</h2>
 ${japan?`<h3>日服　${jp[i]}</h3>`:`<div class="risk">${risk('旧约',old,b)}${risk('新约',now,d)}</div>`}
 <p>${note}</p><b>${i===0?'日服':[1,10].includes(i)?'繁中服':'简中服'}新约 ${c} 级首杀　${team}</b><p>用时　${time}</p>
 <a target="_blank" href="https://www.bilibili.com/video/BV${vid}">▷　${i===9?'日服 9 人':i===5&&japan?'日服 8 人':i===1&&cn?'简中服 27 级':'首杀'}录像 ↗</a></div>`
 }
 seasons.forEach(([name],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML=`<small>${i?'#'+(i-1):'β'}</small><svg viewBox="0 0 48 48"><path d="${emblems[i]}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>${name}`
 btn.onclick=()=>{show(i);try{history.replaceState(null,'','#cc-'+i)}catch{}}
 wall.append(btn)
 })
 filter.onchange=()=>{
 Array.from(wall.children).forEach((btn,i)=>btn.hidden=filter.selectedIndex===2&&!jp[i])
 show(wall.children[selected].hidden?9:selected)
 }
 show(selected)
}
