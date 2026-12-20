const $ = s => document.querySelector(s)
const canvas = $('canvas'), c = canvas.getContext('2d')
const lap = 1200, finish = 3*lap
let w,h,scale,sky,playing=false,x=0,d=0,v=0,time=0,boost=0,hit=0,rivals=[],audio,beat=0
const keys = new Set()
function resize(){
  w=innerWidth; h=innerHeight; scale=Math.min(w/420,h/760)
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=w*ratio; canvas.height=h*ratio
  c.setTransform(ratio,0,0,ratio,0,0)
  sky=c.createLinearGradient(0,0,0,h*.46)
  ;['#100e30','#451468','#c43983','#ffa04b'].forEach((color,i)=>sky.addColorStop(i/3,color))
}
resize()
onresize=resize
function rect(color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function dot(color,x,y,r){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function poly(color,...points){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
}
function car(cx,cy,size,color,cat){
  c.save();c.translate(cx,cy);c.scale(size,size)
  rect('#10092099',-68,-8,136,13)
  for(const side of [-1,1]){
    rect('#0d0920',side*54-15,-40,30,42)
    rect('#453859',side*54-11,-38,4,35)
    rect('#453859',side*54+7,-38,2,35)
  }
  poly(color,-48,-9,-26,-54,26,-54,48,-9)
  if(cat){
    const fur='#ff8a25',ink='#2a1129'
    dot(ink,0,-81,44);dot('#ffb03b',0,-81,40)
    for(const side of [-1,1]){
      poly(fur,side*36,-79,side*32,-130,0,-91)
      poly('#ff6972',side*29,-96,side*29,-119,side*12,-99)
      dot(ink,side*39,-76,14);dot('#42faff',side*41,-76,9)
    }
    dot(fur,0,-76,37)
    for(const side of [-1,1]){
      dot('#fff0cd',side*10,-62,14)
      dot(ink,side*16,-78,7);dot('white',side*16-2,-81,2.6)
      dot('#ff6261',side*25,-68,4)
      dot(ink,side*4,-63,5);dot('#fff0cd',side*4,-65,5)
    }
    poly(ink,-5,-70,5,-70,0,-65)
    for(let i=-1;i<=1;i++)poly('#c84b17',i*10-4,-109,i*10+4,-109,i*9,-94)
  }else dot('#ffe768',0,-52,11)
  rect('#18112f',-54,-40,108,30)
  rect(color,-56,-42,112,5)
  c.fillStyle='white';c.font='italic bold 16px system-ui';c.textAlign='center'
  c.fillText(cat?'DJ PABLO':'✦',0,-18)
  rect('#ff3257',-10,-10,20,6)
  if(cat&&boost>0)for(const s of [-1,1])poly('#44ffff',s*30-7,-6,s*30+7,-6,s*31,22+8*Math.sin(time*70))
  c.restore()
}
const curve = () => Math.sin(d*Math.PI/300)*.72 + Math.sin(d*Math.PI/100)*.3
function project(z){
  const t=1/(1+z/38)
  const width=Math.min(w*.48,h*.72)
  return {cx:w/2+width*(curve()*(1-t)**2-x*t*.58),y:h*(.41+.4*t),r:width*t,t}
}
function draw(){
  rect(sky,0,0,w,h)
  dot('#ffdb76',w*.64,h*.33,h*.104)
  for(let i=0;i<10;i++)rect('#ff7168',w*.64-h*.11,h*(.32+i*.01),h*.22,h*.001*(i+1))
  for(let i=0;i<56;i++){
    const y=h*(.4-.11*Math.abs(Math.sin(i*27)))
    rect('#271347',i*w/56,y,w/55,h*.15)
    for(let j=0;j<4;j++)rect(i%3?'#aa48ac':'#ffa874',i*w/56+2,y+5+j*8,w/110,2)
  }
  rect('#33144e',0,h*.41,w,h)
  for(let z=600;z>-13;){
    const next=z-Math.max(1,Math.floor(z/40))
    const a=project(z),b=project(next),stripe=Math.floor((d+z)/6)%2
    function strip(l,r,color){
      poly(color,a.cx+l*a.r,a.y-1,a.cx+r*a.r,a.y-1,b.cx+r*b.r,b.y,b.cx+l*b.r,b.y)
    }
    strip(-1.1,1.1,stripe?'#ff346c':'#fff4d3')
    strip(-1,1,stripe?'#26243f':'#292742')
    for(const s of [-1,1]){
      strip(s*1.22,s*1.24,'#fa50ee')
      if(stripe)strip(s*.32,s*.34,'#9791bd')
    }
    if((d+z+lap)%lap<3)for(let i=-8;i<8;i++)strip(i/8,(i+1)/8,i%2?'white':'#111')
    z=next
  }
  for(const pad of pads){
    const z=pad.d-d
    if(z<0||z>400)continue
    const {cx,y,r}=project(z)
    const m=cx+r*pad.x
    poly('#32fff4',m-r*.21,y,m,y-r*.12,m+r*.21,y,m,y-r*.05)
  }
  for(const bot of [...rivals].sort((a,b)=>b.d-a.d)){
    const z=bot.d-d
    if(z< -8||z>450)continue
    const {cx,y,r,t}=project(z)
    car(cx+r*bot.x,y,t*scale,bot.color,false)
  }
  car(w/2+project(0).r*x*.42,h*.81,scale,hit>0?'#ff3059':'#12ddff',true)
}
const pads=Array.from({length:24},(_,i)=>({d:90+i*150,x:[-.6,.6,0,.6,-.6,0][i%6]}))
function update(dt){
  time+=dt
  boost-=dt;hit-=dt
  if(audio && time>=beat){
    beat+=60/122
    const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
    osc.frequency.value=[110,165,220,147][Math.round(beat*122/60)%4]
    gain.gain.setValueAtTime(.08,now)
    gain.gain.exponentialRampToValueAtTime(.001,now+.2)
    osc.connect(gain).connect(audio.destination);osc.start();osc.stop(now+.21)
  }
  const steer=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
  x+=dt*(steer*1.55-curve()*v*.015)
  x=Math.max(-1.2,Math.min(1.2,x))
  const max=keys.has('ArrowDown')?0:Math.abs(x)>.88?23:boost>0?91:68
  v+=Math.min(25*dt,Math.max(-60*dt,max-v))
  const prev=d
  d+=dt*v
  for(const pad of pads)if(prev<pad.d&&d>=pad.d&&Math.abs(x-pad.x)<.22)boost=1.6
  for(const bot of rivals){
    bot.d+=dt*bot.speed
    if(hit<=0&&bot.d>=d&&bot.d-d<5&&Math.abs(x-bot.x)<.31&&v>bot.speed){
      v*=.62;hit=1;boost=0
    }
  }
  const rank=1+rivals.filter(bot=>bot.d>d).length
  $('#stats').textContent='LAP '+Math.min(3,1+Math.floor(d/lap))+'/3 · P'+rank+'/5 · '+Math.round(v*3.6)+' KM/H · '+time.toFixed(1)+'s'
  if(d>=finish){
    playing=false
    $('#panel').hidden=false
    $('footer').hidden=$('#stats').hidden=true
    $('#label').textContent='DJ PABLO • FINISH TIME '+time.toFixed(2)+'s'
    $('h1').textContent=rank===1?'PURR-FECT!':'P'+rank+' / 5'
    $('#start').textContent='RACE AGAIN ↻'
    rivals=[];boost=hit=0
  }
}
$('#start').onclick=()=>{
  x=d=v=time=boost=hit=beat=0
  rivals=['#ff4185','#fcca33','#914dff','#00ffad'].map((color,i)=>({color,d:18+i*22,x:[-.6,.6,0,-.6][i],speed:52+i*4}))
  $('#panel').hidden=true
  $('footer').hidden=$('#stats').hidden=false
  playing=true
  update(0)
}
$('#sound').onclick=async()=>{
  if(!audio)audio=new AudioContext()
  else if(audio.state==='running'){await audio.suspend();$('#sound').textContent='♫ OFF';return}
  await audio.resume();$('#sound').textContent='♫ ON'
}
onkeydown=e=>{if(e.key.startsWith('Arrow')){keys.add(e.key);e.preventDefault()}}
onkeyup=e=>keys.delete(e.key)
onblur=()=>keys.clear()
for(const button of document.querySelectorAll('[data-key]')){
  button.onpointerdown=e=>{
    button.setPointerCapture(e.pointerId)
    keys.add(button.dataset.key)
  }
  button.onlostpointercapture=()=>keys.delete(button.dataset.key)
}
let last=performance.now()
function frame(now){
  const dt=Math.min(.05,(now-last)/1000)
  last=now
  if(playing)update(dt)
  draw()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
