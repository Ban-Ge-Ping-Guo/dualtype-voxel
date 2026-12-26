# Dualtype Voxel

After downloading and extracting the repository, open the [new workspace](studio/index.html) in your browser. Pair two characters, switch to the solid view and check both projections. The [original interface](index.html) and [architecture diagram](studio/architecture.html) also open locally.

**Two inscriptions, one immutable set of cubes.** Build an orthographic voxel wordmark for a homepage, a personal card or a geometry lesson. The editor runs locally with no dependencies.

![dualtype-voxel in the browser](docs/preview.jpg)

## Use

Open `index.html` directly. Enter 1–10 ASCII letters or digits on each side. Lowercase becomes uppercase. Try **ART** and **LAB**, drag to turn, or use the angle slider. Edit individual pixels in the two grids. Editing a text field rebuilds its grid. Reshuffling changes the pairing, never the silhouettes.

Download the interactive HTML and serve it as a self-contained, transparent widget. Click it to switch sides, drag horizontally, or focus and use arrow keys. An example for a site that permits inline script in the frame:

```html
<iframe src="./dualtype.html" title="Rotating voxel artwork"
        width="600" height="300" style="max-width:100%;border:0"
        sandbox="allow-scripts"></iframe>
```

SVG captures the current view. OBJ stores eight vertices and six outward-facing quads per independent unit cube. Some blocks float or share faces. Fabrication requires separate support and mesh preparation.

## How it works

- `core.js` defines 5 × 7 glyphs, seeded permutations, projection checks and OBJ serialization. For each height, let A and B be the sets of lit columns. If exactly one set is empty, no solution exists. Otherwise zip the two shuffled lists, cycling the shorter one. This uses exactly max(|A|, |B|) cubes, the lower bound because a cube can cover only one column on each side.
- `view.js` uses orthographic projection and depth-sorted visible faces. The endpoint cameras have zero elevation. Intermediate views tilt up for depth. The embedded widget reuses this renderer and the same coordinates.
- `app.js` handles the editor, input validation and downloads. The SVG projects the same model at every angle. Pixel edits are session-only.

## Verify and extend

Run `node --test` from this folder with Node.js 20 or newer. Tests cover all 1,296 single-character pairs, mixed widths, conflicts, minimum count and OBJ structure. In the browser select **试一个无解层** to see layer four blocked, restore it, and test the downloaded HTML offline. The guarantee concerns ideal axis-aligned projections, not perspective or structural strength. Future work could add custom bitmap imports, connected meshes and fabrication constraints.

## 中文使用说明

双面字雕可用于个人网站、纪念卡片和正交投影教学。双击 `index.html`，各输入 1–10 个英文字母或数字，大小写统一显示为大写。可点阵改笔画、拖动模型、换配对。改文字会重建该面的像素。点「试一个无解层」会擦除侧面第四行，程序标出冲突并禁用导出。点击「恢复字形」重建。

交互网页可独立打开，也能用上方 iframe 示例嵌入网页。点击切面，拖动或使用左右键转动。SVG 保留当前视角。OBJ 采用独立立方体，含悬空、共面情况，不能直接视作可打印成品。刷新会清除编辑。

`core.js` 逐层配对并验证两个投影。某行两侧都有亮点时，较短的列索引循环使用，方块数恰好等于较长一面的亮点数。仅一面为空时无解。`view.js` 投影同一批坐标，`app.js` 负责编辑与导出。用 Node.js 20+ 执行 `node --test` 可检查全部 1,296 种字符组合和边界情况。后续可加入自定义字形、连通结构和支撑约束。
