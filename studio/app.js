
'use strict'
const $=id=>document.getElementById(id),canvas=$('cloud'),ctx=canvas.getContext('2d'),sides=[[],[]],pi=Math.PI
let angle=0,zoom=1,seed=5,solid=false,model,cloud=[],spin,drag,brush
function reset(i){
 try{sides[i]=Dualtype.raster($('word'+i).value)}catch{sides[i]=null}
}
function build(){
 model=sides.every(Boolean)?Dualtype.solve(...sides,seed):null
 for(let i=0;i<2;i++){
  const g=$('grid'+i)
  if(!sides[i]){g.replaceChildren();continue}
  const cols=sides[i][0].length
  g.style.gridTemplateColumns=`repeat(${cols},1fr)`
  if(g.children.length!==cols*7)g.innerHTML=sides[i].flatMap((row,y)=>row.map((v,x)=>`<button data-side="${i}" data-x="${x}" data-y="${y}" aria-label="${i?'侧面':'正面'} ${y+1} 行 ${x+1} 列"></button>`)).join('')
  for(const cell of g.children){
   const {x,y}=cell.dataset
   cell.setAttribute('aria-pressed',Boolean(sides[i][y][x]))
   cell.classList.toggle('bad',!!model?.conflicts.includes(+y+1))
  }
 }
 const ok=!!model?.voxels.length
 $('problem').textContent=!model?'每面可输入 1–10 位英文或数字。':model.conflicts.length?'第 '+model.conflicts.join('、')+' 行只有一面有笔画，请在另一面同一行补点。':ok?'':'至少画一个点。'
 for(let id of ['obj','html','png','shuffle'])$(id).disabled=!ok
 $('count').textContent=ok?model.voxels.length+' 个方块':'等待配对'
 cloud=[]
 if(ok){
  let s=seed
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  for(const [x,y,z] of model.voxels){
   const n=Math.min(925,Math.floor(65536/model.voxels.length))
   for(let i=0;i<n;i++)cloud.push([x+.04+rand()*.92-model.w/2,y+.04+rand()*.92-3.5,z+.04+rand()*.92-model.d/2,i%53?rand()*1.45+.47:2.6,rand()*.73+.24])
  }
 }
 draw()
}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio)
 if(canvas.width!==Math.round(d*w)||canvas.height!==Math.round(d*h)){canvas.width=d*w;canvas.height=d*h}
 ctx.setTransform(d,0,0,d,0,0);ctx.globalAlpha=1;ctx.fillStyle='#090a0d';ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#efcc95'
 for(let i=1;i<3400;i++){ctx.globalAlpha=(i%7)*.053;ctx.fillRect(w*(.618034*i%1),h*((i*i*.73121)%1),.9,.9)}
 $('deg').textContent=Math.round(angle)+'°';$('angle').value=angle
 $('solid').innerHTML=solid&&cloud.length?paint(model,angle):''
 $('solid').style.transform=`scale(${zoom})`
 if(!cloud.length||solid)return
 const t=angle*pi/180,c=Math.cos(t),s=Math.sin(t),u=.26*Math.sin(2*t),ct=Math.cos(u),st=Math.sin(u)
 const scale=Math.min(.89*w/(model.w*c+model.d*s),.91*h/(7*ct+st*(model.d*c+model.w*s)))*zoom
 const radius=Math.max(.34,Math.min(1.7,scale/52))
 ctx.fillStyle='#ffbf6e'
 for(const [x,y,z,a,l] of cloud){
  const X=w/2+(x*c+z*s)*scale,Y=h/2+(ct*y+st*(z*c-x*s))*scale
  ctx.globalAlpha=l
  ctx.fillStyle=a>1.52?'#fff4c6':'#ffbc64'
  ctx.fillRect(X,Y,a*radius,a*radius)
 }
}
function animate(end){
 cancelAnimationFrame(spin)
 const a=angle,start=performance.now()
 function step(now){
  const u=Math.min(1,(now-start)/1150)
  angle=a+(end-a)*(.5-.5*Math.cos(pi*u));draw()
  if(u<1)spin=requestAnimationFrame(step)
 }
 spin=requestAnimationFrame(step)
}
$('turn').onclick=()=>animate(angle<45?90:0)
$('front').onclick=()=>animate(0);$('side').onclick=()=>animate(90)
$('shuffle').onclick=()=>{seed++;build()}
$('reset').onclick=()=>{zoom=1;reset(0);reset(1);build()}
$('angle').oninput=e=>{cancelAnimationFrame(spin);angle=+e.target.value;draw()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);cancelAnimationFrame(spin);drag=[e.clientX,angle]}
canvas.onpointermove=e=>{if(drag){angle=Math.min(90,Math.max(0,drag[1]+(e.clientX-drag[0])*152/canvas.clientWidth));draw()}}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.38,Math.min(3.5,zoom*Math.exp(-e.deltaY*.001)));draw()}
for(const id of ['dust','blocks'])$(id).onclick=()=>{solid=id==='blocks';$('blocks').classList.toggle('on',solid);$('dust').classList.toggle('on',!solid);draw()}
function mark(b,start){
 if(!b?.hasAttribute('data-side'))return
 const {x,y,side}=b.dataset
 if(start)brush={side,n:1-sides[side][y][x]}
 if(brush?.side===side&&sides[side][y][x]!==brush.n){sides[side][y][x]=brush.n;build()}
}
for(let i=0;i<2;i++){
 $('word'+i).oninput=()=>{reset(i);build()}
 const g=$('grid'+i)
 g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);mark(e.target,true)}
 g.onpointermove=e=>{if(brush)mark(document.elementFromPoint(e.clientX,e.clientY),false)}
 g.onlostpointercapture=()=>brush=null
 g.onclick=e=>{if(e.detail===0){mark(e.target,true);brush=null}}
}
function dl(name,body,mime){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:mime}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
$('obj').onclick=()=>dl('dualtype.obj',Dualtype.obj(model),'text/plain')
$('html').onclick=()=>dl('dualtype.html',embed(model),'text/html')
$('png').onclick=()=>{
 const out=document.createElement('canvas')
 out.width=canvas.width;out.height=canvas.height
 const g=out.getContext('2d');g.drawImage(canvas,0,0)
 const save=()=>out.toBlob(blob=>dl('dualtype.png',blob,'image/png'))
 if(!solid){save();return}
 const img=new Image()
 img.onload=()=>{g.drawImage(img,0,0,out.width,out.height);save()}
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${out.width}" height="${out.height}" viewBox="0 0 960 480"><g transform="translate(480,240) scale(${zoom}) translate(-480,-240)">${$('solid').innerHTML}</g></svg>`)
}
$('reset').click();new ResizeObserver(draw).observe(canvas)

