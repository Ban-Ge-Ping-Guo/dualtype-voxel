'use strict';
// Self contained so the same renderer can travel with an exported HTML artwork.
function paint(model, degrees) {
  const angle = degrees*Math.PI/180, c = Math.cos(angle), s = Math.sin(angle);
  const tilt = 0.38*Math.sin(2*angle), u = Math.cos(tilt), v = Math.sin(tilt);
  const faces = [];
  const xyz = (x,y,z) => [c*x+s*z, u*y+v*(c*z-s*x), u*(c*z-s*x)-v*y];
  for (const [x,y,z] of model.voxels) {
    const center = xyz(x+.5-model.w/2,y+.5-model.h/2,z+.5-model.d/2);
    const points = Array.from({length:8},(_,i) => {
      const r = xyz((i&1)-.5,((i>>1)&1)-.5,((i>>2)&1)-.5);
      return [center[0]+r[0],center[1]+r[1]];
    });
    const add = (ids,color) => faces.push({depth:center[2],color,points:ids.map(i=>points[i])});
    if (s>1e-7) add([0,2,6,4],'#ed6b42');
    if (c>1e-7) add([4,5,7,6],'#176559');
    if (v>1e-7) add([0,1,5,4],'#ffc963');
  }
  const dim = model.w*c+model.d*s;
  const high = model.h*u+v*(model.w*s+model.d*c);
  const scale = Math.min(876/dim,405/high);
  const polygon = f => {
    const pts = f.points.map(([x,y]) => (480+scale*x).toFixed(2)+','+(240+scale*y).toFixed(2));
    return '<polygon fill="'+f.color+'" stroke="'+f.color+'" stroke-width="0.55" points="'+pts.join(' ')+'"/>';
  };
  return faces.sort((a,b)=>a.depth-b.depth).map(polygon).join('');
}

function embed(model) {
  return '<!doctype html><html lang="zh-CN"><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Dualtype</title>'+
    '<style>body{margin:0}svg{display:block;width:100vw;height:100vh;touch-action:none;cursor:ew-resize}</style>'+
    '<svg tabindex="0" aria-label="拖动旋转，左右键转向另一面" viewBox="0 0 960 480"></svg>'+
    '<script>const data='+JSON.stringify(model)+';'+paint.toString()+';('+mount.toString()+')(data);<\/script></html>';

  function mount(model) {
    const svg = document.querySelector('svg');
    let start=null, angle=0;
    function update(a) { angle=Math.min(90,Math.max(0,a)); svg.innerHTML=paint(model,angle); }
    svg.onpointerdown=e=>{ start=[e.clientX,angle]; svg.setPointerCapture(e.pointerId); };
    svg.onpointermove=e=>{ if(start)update(start[1]+(e.clientX-start[0])*130/svg.clientWidth); };
    svg.onlostpointercapture=()=>{
      if (start && Math.abs(start[0]-lastX)<4) update(angle>=45?0:90);
      start=null;
    };
    let lastX=0;
    svg.addEventListener('pointerup',e=>{lastX=e.clientX});
    svg.onkeydown=e=>{ if(e.key==='ArrowLeft')update(0); if(e.key==='ArrowRight')update(90); };
    update(0);
  }
}
