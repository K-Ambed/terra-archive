const sound=document.querySelector('#sound')
const bg=new Audio('audio/home.wav'),ccMusic=new Audio()
let music=bg, muted=readLocal('muted',false), voice,gain=readLocal('gain',.26)
function updateSound(){
 sound.textContent=(music.paused?'▶ 播放  ':muted?'× 静音  ':'▮▏▎  ')+(music===bg?'玩乐时光':'危机合约')
}
function startMusic(){
 music.loop=true
 music.muted=muted
 music.onplaying=music.onpause=updateSound
 if(music.paused)music.play().catch(updateSound)
 updateSound()
}
function selectMusic(cc){
 const next=cc?ccMusic:bg
 if(next!==music){music.pause();music=next}
 if(cc&&!ccMusic.src)ccMusic.src='audio/cc.wav'
 music.volume=gain
 startMusic()
}
function stopVoice(){
 voice?.pause()
 voice=null
 const caption=document.querySelector('.subtitle');if(caption)caption.textContent=''
 document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))
 music.volume=gain
}
function speak(name,label,btn){
 const stop=btn?.classList.contains('playing')
 stopVoice()
 if(stop)return
 const clip=voice=new Audio('audio/'+name+'/'+label+'.wav')
 const end=()=>{if(voice===clip)stopVoice()}
 clip.onended=end
 clip.play().catch(end)
 music.volume=gain*.14
 const subtitle=document.querySelector('.subtitle')
 if(subtitle)subtitle.textContent=profiles[chosen].lines[label]||''
 btn?.classList.add('playing')
}
sound.onclick=()=>{muted=music.paused?false:!muted;saveLocal('muted',muted);startMusic();if(document.querySelector('#seek'))updateRadio()}
for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,e=>{
 if(!sound.contains(e.target)&&music.paused)startMusic()
},true)
selectMusic(location.hash.startsWith('#cc'))
