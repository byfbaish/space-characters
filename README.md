# Space Actors · 可复用角色库（含千问大小姐 / 大肥鱼鲸鱼娘）

统一的 3D 角色展示与接入页：四个代码程序化原型（行者 / 灵兽 / 星灯 / 机偶）+ 两个最终 GLB 限定还原角色（千问大小姐 Q 版、大肥鱼鲸鱼娘 Q 版），共用同一套 SpaceActors 动作、气泡、换皮与场景接口。

- 在线主页：<https://byfbaish.github.io/space-characters/>（`index.html`）
- 千问终版展示页：<https://byfbaish.github.io/space-characters/hunyuan.html>
- 大肥鱼分件展示页：<https://byfbaish.github.io/space-characters/dafeiyu.html>
- 仓库：<https://github.com/byfbaish/space-characters>

## 主页功能

- 四个程序化中性模板：人形「行者」、四足「灵兽」、悬浮灵体「星灯」、机械体「机偶」，支持完整动作语义与换皮。
- 两个限定还原角色插槽：
  - **千问大小姐**：`assets/qwen-chibi-hunyuan/qwen_chibi.glb`，10 万面 / 单网格 / 1K 贴图，整模刚性演出（待机呼吸浮动、弹跳、旋身、行礼等）。
  - **大肥鱼鲸鱼娘**：`assets/dafeiyu-chibi/dafeiyu_chibi.glb`，14 个独立部件 / 99,995 三角面 / 3 × 1K 贴图，待机时鲸尾绕尾根轻摆 + 整体呼吸，另支持摇尾、旋身、跳跃等整模动作。
- 点击舞台角色或左侧名单可选中、互动气泡；支持「聚焦 / 合览」与移动端聚焦视图。
- 选中千问或大肥鱼时，信息区提供「打开完整展示页」入口，可跳转对应详情页。
- 调试钩子：`__HUB_READY__`、`__HUB_ERROR__`、`__lab`（`state()`、`selectActor`、`triggerAction`、`setFocus`、`tributes` 等）。

## 详情页

### 千问大小姐 · Q版（`hunyuan.html`）

- 混元 3D 以正 / 侧 / 背三视图生成，Blender 减面到 100,000 面 / 1K 贴图，静态单网格无骨骼。
- 详情页支持视角切换、自动旋转、呼吸摆身待机、弹跳 / 转圈 / 行礼整模演出。
- 调试钩子：`__QWEN_READY__`、`__QWEN_ERROR__`、`__QWEN_PLAY__(action)`。
- 资产：`assets/qwen-chibi-hunyuan/qwen_chibi.glb`（5.26 MB）、`qwen_chibi_hunyuan.blend`、`preview_*.jpg`。

### 大肥鱼鲸鱼娘（`dafeiyu.html`）

- DeepSeek 同人二创 Q 版角色，由混元 3D 组件拆分模型精简而来；**非官方同人二创，商用需自行确认授权。**
- 14 个独立部件节点：`part_0 … part_13`，点击模型或右侧列表高亮、换色、隐藏/显示。
- 拆解 / 装配按钮与 0–100% 滑杆；拆解时整组上浮并拉远相机。
- 正面 / 3/4 / 侧面 / 背面视角、自动旋转、移动端底部「部件」面板。
- 一期待机动作：`part_13` 鲸尾绕尾根整块刚性轻摆（±4.5° 横滚 + ±1.6° 偏航，周期 2.8s）+ 整体呼吸（周期 3.6s）；无骨骼与蒙皮，不做顶点变形。
- 调试钩子：`__WHALE_READY__`、`__WHALE_ERROR__`、`__WHALE_STATE__()`、`__WHALE_SELECT__(id)`、`__WHALE_EXPLODE__(v,snap)`、`__WHALE_COLOR__(hex)`、`__WHALE_IDLE__(bool)`。
- 资产：`assets/dafeiyu-chibi/dafeiyu_chibi.glb`（14 节点 / 99,995 三角面 / 3 × 1K 贴图 / 5.55 MB）、`dafeiyu_chibi.blend`、`preview_web.jpg`。
- 鲸尾拆分：从原 `part_9` 的 343 个连通壳体中取 14 个尾部/尾鳍壳体（按面数降序索引 `13,17,21,30,31,58,79,88,133,190,195,242,248,256`，原始 66,720 面）独立为 `part_13`；发束未混入；减面后 `part_13` 3,470 面、`part_9` 42,274 面。

## 源码结构

```text
space-characters/
├── index.html                  主页：4 个中性原型 + 千问 / 大肥鱼两个 GLB 插槽
├── hunyuan.html                千问大小姐 Q 版终版展示页
├── dafeiyu.html                大肥鱼鲸鱼娘分件展示页
├── space-actors.js             由 src/*.js 拼接构建的 SpaceActors 单文件库（v1.4.0）
├── src/                        SpaceActors 源码与 build.py
│   ├── 00_head.js              版本、调色板、archetypes 元数据
│   ├── 10_helpers.js           材质 / 几何 / 调色板辅助
│   ├── 20_humanoid.js          人形模板
│   ├── 30_quadruped.js         四足模板
│   ├── 40_spirit.js            悬浮灵体模板
│   ├── 50_mech.js              机械体模板
│   ├── 55_glb_tribute.js       GLB 限定角色 builder（整模动作 + 鲸尾 pivot 轻摆）
│   ├── 60_runtime.js           Actor / Library 运行时与场景环境
│   └── build.py                拼接生成 ../space-actors.js
├── assets/
│   ├── qwen-chibi-hunyuan/     千问大小姐最终 Hunyuan GLB、.blend、预览图
│   └── dafeiyu-chibi/          大肥鱼鲸鱼娘 14 部件 GLB、.blend、预览图
├── vendor/
│   ├── three.min.js            Three.js r158 UMD（主页经典脚本用）
│   ├── GLTFLoader.classic.js   由 module 版包装生成、挂 window.GLTFLoader 的经典脚本版
│   ├── three.module.min.js     Three.js ESM（详情页用）
│   ├── GLTFLoader.js           GLTFLoader ESM
│   └── BufferGeometryUtils.js  ESM 辅助依赖
├── tools/hunyuan/              混元 GLB 减面 / 分件 / 贴图压缩流水线
├── tests/cdp_client.py         无头 Chrome CDP 客户端（本地验证用）
└── LICENSE
```

## 构建

修改 `src/*.js` 后重新生成单文件库：

```bash
python src/build.py
```

主页通过 `<script src="./vendor/three.min.js">`、`space-actors.js`、`vendor/GLTFLoader.classic.js` 加载，经典 JSON 形式的 `GLTFLoader` 在页面内异步预加载两个角色 GLB 后再初始化舞台；详情页使用 import map 加载 ESM 版 Three.js。

## 复现大肥鱼 GLB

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

> 旧中间版本（`qwen.html`、`chibi.html`、`blender.html`、`assets/qwen-chibi/`、旧程序化 qwen/qwenChibi 源码）已清理，不在当前仓库中。
