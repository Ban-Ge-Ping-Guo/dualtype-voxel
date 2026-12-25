'use strict';
// Five bits per row. Each glyph occupies all seven layers.
const Dualtype = (() => {
  const glyphs = {
    A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
    D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
    G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
    J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
    M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
    P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
    V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
    Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
    0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
    3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
    6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
    9:[14,17,17,15,1,1,14]
  };

  function raster(text) {
    if (!/^[A-Za-z0-9]{1,10}$/.test(text)) throw Error('每面请输入 1–10 个英文字母或数字。');
    return Array.from({ length: 7 }, (_, y) =>
      [...text.toUpperCase()].map(c => glyphs[c][y].toString(2).padStart(5, '0'))
        .join('0').split('').map(Number));
  }

  function solve(front, side, seed = 1) {
    const voxels = [], conflicts = [];
    let state = seed >>> 0;
    function shuffle(row) {
      const indices = row.flatMap((v, i) => v ? [i] : []);
      for (let i = indices.length - 1; i > 0; i--) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        const j = Math.floor((state / 4294967296) * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      return indices;
    }
    if (!front.length || front.length !== side.length) throw Error('两面高度须一致。');
    for (let y = 0; y < front.length; y++) {
      const xs = shuffle(front[y]), zs = shuffle(side[y]);
      if (!xs.length !== !zs.length) conflicts.push(y + 1);
      if (!xs.length || !zs.length) continue;
      // Matching all entries on the longer side once is both sufficient and minimal.
      for (let i = 0; i < Math.max(xs.length, zs.length); i++) {
        voxels.push([xs[i % xs.length], y, zs[i % zs.length]]);
      }
    }
    return { w: front[0].length, h: front.length, d: side[0].length,
      voxels: conflicts.length ? [] : voxels, conflicts };
  }

  function project(model, side = false) {
    const grid = Array.from({length:model.h}, () => Array(side ? model.d : model.w).fill(0));
    for (const [x, y, z] of model.voxels) grid[y][side ? z : x] = 1;
    return grid;
  }

  function obj(model) {
    const lines = ['# Dualtype / one unit per voxel'];
    const faces = [[1,4,3,2],[5,6,7,8],[1,2,6,5],[4,8,7,3],[1,5,8,4],[2,3,7,6]];
    model.voxels.forEach(([x,y,z], i) => {
      lines.push('o cube_' + i);
      for (const dz of [0,1]) {
        for (const [dx,dy] of [[0,0],[1,0],[1,1],[0,1]]) {
          lines.push(['v',x+dx,model.h-y-1+dy,z+dz].join(' '));
        }
      }
      for (const f of faces) lines.push('f ' + f.map(v => i*8+v).join(' '));
    });
    return lines.join('\n') + '\n';
  }
  return { raster, solve, project, obj };
})();
if (typeof module !== 'undefined') module.exports = Dualtype;
