'use strict';
const $ = id => document.getElementById(id);
function download(name, data, type) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([data], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

let seed = 13, grids = [], model, drag;
const presets={front:0,axial:34,side:90};

function loadLetters(side) {
  try {
    grids[side] = Dualtype.raster($(side?'second':'first').value);
  } catch {
    grids[side] = null;
  }
}

function editor(side, errors) {
  const panel = $(side?'pixelsB':'pixelsA');
  panel.replaceChildren();
  const grid=grids[side];
  if (!grid) return;
  panel.style.gridTemplateColumns='repeat('+grid[0].length+',minmax(0, 14px))';
  grid.forEach((row,y)=>row.forEach((cell,x)=>{
    const btn=document.createElement('button');
    const label=(side?'侧':'正')+'面 第'+(y+1)+'行第'+(x+1)+'列';
    btn.setAttribute('aria-label',label);
    btn.title=label;
    btn.setAttribute('aria-pressed',!!cell);
    if (errors.includes(y+1)) btn.className='bad';
    btn.onclick=()=>{
      row[x]=1-cell;
      refresh();
      panel.children[y*row.length+x].focus({preventScroll:true});
    };
    panel.append(btn);
  }));
}

function turn(degrees) {
  $('angle').value=degrees;
  const a=Number($('angle').value);
  $('degrees').value=a+'°';
  for (const [key,value] of Object.entries(presets)) $(key).setAttribute('aria-pressed', a===value);
  $('model').innerHTML=model?.voxels.length?paint(model,a):'';
}

function refresh() {
  model=grids.every(Boolean)?Dualtype.solve(...grids,seed):null;
  const errors=model?.conflicts||[];
  const message=!model?'每面请填写 1–10 个英文字母或数字。':errors.length?
    '第 '+errors.join('、')+' 层只有一面亮起。补一格，或把另一面同一行清空。':
    !model.voxels.length?'两面都是空白，请至少点亮同一行的两面。':'';
  for (const id of ['html','svg','obj','mix']) $(id).disabled=!!message;
  $('conflict').disabled=!model;
  $('error').hidden=!message;
  $('error').textContent=message;
  $('count').textContent=message?'暂停生成':model.voxels.length+' VOXELS';
  $('summary').textContent=message?'修正后可导出。':'双面投影已核对 · 最少 '+model.voxels.length+' 颗 · 配对种子 '+seed;
  if (!message) {
    grids.forEach((grid,i)=>{
      if (JSON.stringify(Dualtype.project(model,!!i))!==JSON.stringify(grid)) throw Error('Projection mismatch');
    });
  }
  for (const i of [0,1]) editor(i,errors);
  turn($('angle').value);
}

for (const [id,a] of Object.entries(presets)) $(id).onclick=()=>turn(a);
$('angle').oninput=()=>turn($('angle').value);
$('model').onpointerdown=e=>{
  if (!e.isPrimary) return;
  drag={x:e.clientX,angle:Number($('angle').value)};
  $('model').setPointerCapture(e.pointerId);
};
$('model').onpointermove=e=>{
  if (drag) turn(drag.angle+140*(e.clientX-drag.x)/$('model').clientWidth);
};
$('model').onlostpointercapture=()=>{drag=null};
['first','second'].forEach((id,i)=>$(id).oninput=()=>{loadLetters(i);refresh()});
$('mix').onclick=()=>{seed++;refresh();turn(34)};
$('conflict').onclick=()=>{
  grids[1][3].fill(0);
  if (!grids[0][3].some(Boolean)) grids[0][3][0]=1;
  refresh();
};
function restore() {
  loadLetters(0);loadLetters(1);refresh();
}
$('restore').onclick=restore;
$('example').onclick=()=>{
  $('first').value='ART';$('second').value='LAB';seed=13;restore();turn(34);
};
$('html').onclick=()=>download('dualtype.html',embed(model),'text/html');
$('svg').onclick=()=>download('dualtype.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 480">'+$('model').innerHTML+'</svg>','image/svg+xml');
$('obj').onclick=()=>download('dualtype.obj',Dualtype.obj(model),'text/plain');
restore();
