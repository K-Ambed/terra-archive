const seasons=[
['初代','59区废墟',19,20,26,29,'巅峰计划','首日，具体时间未详','日服新约 26，简中服 25。'],
['荒芜','破碎大道',24,25,28,30,'巅峰计划、莱茵实验组、星海攻略组','5天 23:28:29','日服旧约 24，简中服旧约 23。繁中服新约 28，简中服由巅峰计划首通 27。'],
['黄铁','黄铁峡谷',23,23,27,30,'MAJIHORSE','3天 22:54:08','国际服 EorzeanResident 以 9 人通关 27 级。'],
['利刃','荒废工厂',24,24,31,31,'巅峰计划','1天 16:41:15','巅峰计划在繁中服以 9 人通关 31 级。'],
['燃灰','风蚀高地',27,27,33,33,'[deathscythe]','09:37:48','巅峰计划随后以 7 人通关 33 级。'],
['铅封','无序矿区',27,27,32,32,'巅峰计划','1天 20:09:40','日服 8 人登顶 32 级（巅峰计划），简中服 9 人登顶（卓越行动）。'],
['光谱','八号竞技场',26,26,31,32,'巅峰计划','1天 08:45:07','繁中服法术大师-A2 以 11 人通关 31 级。'],
['蛮鳞','狂嚎沙原',26,26,33,33,'黑蓑影卫攻略组','3天 15:58:24','首杀阵容使用 13 名干员。'],
['松烟','灰齐山麓',27,27,32,32,'SWEEP分遣队','00:10:30','巅峰计划以 6 人通关 32 级。'],
['寻昼','大骑士领酒吧街',26,26,33,33,'莱茵实验组','13:47:12','简中服首杀使用 13 人。日服黑蓑影卫攻略组以 9 人登顶 33 级。'],
['渊默','盐风溶洞',33,33,39,39,'星海攻略组、莱茵攻略组','1天 20:14:42','繁中服登顶 39 级，简中服最高 38 级。'],
['尘环','伦蒂尼姆边缘区块',30,30,36,36,'黑蓑影卫攻略组','03:35:29','巅峰计划与莱茵实验组合作，6 人通关 36 级。'],
['赝波','在建沙滩',29,29,36,36,'黑蓑影卫攻略组','1天 18:48:05','黑蓑影卫攻略组随后将阵容缩减至 10 人。'],
['起源','无名庇护所',26,26,34,34,'巅峰计划','04:27:34','黑蓑影卫攻略组以 9 人通关 34 级。']
]
const wall=document.querySelector('#wall'),panel=document.querySelector('article')
seasons.forEach(([name,map,a,b,c,d,team,time,note],i)=>{
 const tag=i?'#'+(i-1):'β',btn=document.createElement('button')
 const ink='hsl('+((195+i*41)%360)+' 82% 73%)'
 btn.style.setProperty('--ink',ink)
 const n=3+i%7
 const ring=Array.from({length:n},(_,k)=>'<path transform="rotate('+360*k/n+' 50 50)" d="M39 19 L50 '+(i<7?4:11)+' 61 19 50 24Z" fill="currentColor"/>').join('')
 btn.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+ring+'<circle cx="50" cy="50" r="28" fill="#0a1621" stroke="currentColor" stroke-width="2"/><text x="50" y="57" text-anchor="middle" fill="currentColor" font-size="20" font-family="monospace">'+tag+'</text></svg>'+name
 wall.append(btn)
 btn.onclick=()=>{
   for(const el of wall.children)el.setAttribute('aria-pressed',el===btn)
   panel.style.setProperty('--ink',ink)
   const score=(title,x,y)=>'<div>'+title+' · '+(x===y?'登顶':'未满级')+'<br><b>'+x+'</b> / '+y+'</div>'
   panel.innerHTML='<small>CC '+tag+'　/　常驻行动地点</small><h2>'+name+(i?'行动':'危机合约')+' · '+map+'</h2><section>'+score('旧约',a,b)+score('新约',c,d)+'</section><p>实际通关等级 / 理论上限</p><strong>新约 '+c+' 级首杀　'+team+'</strong><p>用时　'+time+'</p>'+note
 }
 if(i===13)btn.click()
})
