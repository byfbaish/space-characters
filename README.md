# Space Characters · 大肥鱼鲸鱼娘 Q版

DeepSeek 同人二创 Q 版「大肥鱼鲸鱼娘」静态分件展示页，由混元 3D 组件拆分模型精简而来。**非官方同人二创，商用需自行确认授权。**

- 在线页面：<https://byfbaish.github.io/space-characters/>（`index.html` 与 `dafeiyu.html` 均进入终版页面）
- 仓库：<https://github.com/byfbaish/space-characters>

## 页面功能

- 14 个独立部件节点：`part_0 … part_13`，点击模型或右侧列表高亮、换色、隐藏/显示。
- 拆解 / 装配按钮与 0–100% 滑杆；拆解时整组上浮并拉远相机。
- 正面 / 3/4 / 侧面 / 背面视角、自动旋转、移动端底部「部件」面板。
- 一期待机动作：`part_13` 鲸尾绕尾根整块刚性轻摆（±4.5° 横滚 + ±1.6° 偏航，周期 2.8s）+ 整体呼吸（缩放约 ±0.45%、上下约 ±0.007，周期 3.6s）。
- 无骨骼与蒙皮，不做顶点变形；拆解、换色与待机动作互不冲突。
- 调试钩子：`__WHALE_READY__`、`__WHALE_ERROR__`、`__WHALE_STATE__()`、`__WHALE_SELECT__(id)`、`__WHALE_EXPLODE__(v,snap)`、`__WHALE_COLOR__(hex)`、`__WHALE_IDLE__(bool)`。

## 资产

- Web 页面：`dafeiyu.html`（`index.html` 为跳转入口）
- 网页 GLB：`assets/dafeiyu-chibi/dafeiyu_chibi.glb`
  - 14 节点 / 14 网格 / 1 材质 / 99,995 三角面 / 3 × 1K 贴图 / 5.55 MB
  - 节点语义：`part_0` 右手、`part_1` 上衣/泡泡袖、`part_2` 左手、`part_3` 背后蝴蝶结、`part_4` 左眼、`part_5` 左鞋、`part_6` 裙子/荷叶边、`part_7` 腿/袜子、`part_8` 右鞋、`part_9` 头/脸/头发、`part_10` 围裙、`part_11` 右眼、`part_12` 发箍/耳鳍、`part_13` 鲸尾/双叶尾鳍
  - 鲸尾拆分：从原 `part_9` 的 343 个连通壳体中取 14 个尾部/尾鳍壳体（按面数降序索引 `13,17,21,30,31,58,79,88,133,190,195,242,248,256`，原始 66,720 面）独立为 `part_13`；发束未混入
  - `part_13` 减面后 3,470 面；`part_9` 42,274 面
- Blender 源文件：`assets/dafeiyu-chibi/dafeiyu_chibi.blend`（Blender 5.2.6 LTS，1K 贴图已打包）
- 预览图：`assets/dafeiyu-chibi/preview_web.jpg`
- 源文件（本机，不随仓库）：`C:\Users\伯云飞\Downloads\OUrjcf_oqLDe-W9x7uWet.glb`（13 件原始拆分版，鲸尾位于 `part_9` 内）

## 复现 GLB

需要系统 Python + Pillow 与 Blender 5.2.6（`tools/hunyuan/optimize_glb.py` 中的 `DEFAULT_BLENDER`）：

```bash
python tools/hunyuan/optimize_parts.py \
  --input "C:/Users/伯云飞/Downloads/OUrjcf_oqLDe-W9x7uWet.glb" \
  --out assets/dafeiyu-chibi/dafeiyu_chibi.glb \
  --blend assets/dafeiyu-chibi/dafeiyu_chibi.blend \
  --tris 100000 --tex 1024 --name DafeiyuChibi \
  --split-shells "part_9:part_13:13,17,21,30,31,58,79,88,133,190,195,242,248,256"
```

`--split-shells SRC:DST:索引…` 按连通壳体拆出独立部件；索引为该部件内按三角面数降序排列的下标。

## 目录

```text
space-characters/
├── index.html              跳转入口 → dafeiyu.html
├── dafeiyu.html            终版交互展示页
├── assets/dafeiyu-chibi/   14 件精简版 GLB、.blend、预览图
├── vendor/                 Three.js 本地依赖（GLTFLoader 等）
├── tools/hunyuan/          GLB 分件减面 / 贴图压缩 / 导出的流水线
├── tests/cdp_client.py     无头 Chrome CDP 客户端（本地验证用）
└── LICENSE
```
