# Space Actors · 可复用角色库（含千问大小姐 / 大肥鱼鲸鱼娘 / Claude）

统一的 3D 角色展示与接入页：四个代码程序化原型（行者 / 灵兽 / 星灯 / 机偶）+ 三个最终 GLB 限定还原角色（千问大小姐 Q 版、大肥鱼鲸鱼娘 Q 版、Claude 暖橙洋装成人版），共用同一套 SpaceActors 动作、气泡、换皮与场景接口。

- 在线主页：<https://byfbaish.github.io/space-characters/>（`index.html`）
- 千问分件展示页：<https://byfbaish.github.io/space-characters/hunyuan.html>
- 大肥鱼分件展示页：<https://byfbaish.github.io/space-characters/dafeiyu.html>
- Claude 分件展示页：<https://byfbaish.github.io/space-characters/claude.html>
- 仓库：<https://github.com/byfbaish/space-characters>

## 主页功能

- 四个程序化中性模板：人形「行者」、四足「灵兽」、悬浮灵体「星灯」、机械体「机偶」，支持完整动作语义与换皮。
- 三个限定还原角色插槽：
  - **千问大小姐**：`assets/qwen-chibi-parts/qwen_chibi_parts.glb`，22 个独立部件 / 99,991 三角面 / 3 × 1K 贴图，整模刚性演出（待机呼吸浮动、弹跳、旋身、行礼等）。
  - **大肥鱼鲸鱼娘**：`assets/dafeiyu-chibi/dafeiyu_chibi.glb`，14 个独立部件 / 99,995 三角面 / 3 × 1K 贴图，待机时鲸尾绕尾根轻摆 + 整体呼吸，另支持摇尾、旋身、跳跃等整模动作。
  - **Claude**：`assets/claude-chibi-parts/claude_chibi_parts.glb`，14 个独立部件 / 100,000 三角面 / 3 × 1K 贴图，整模刚性演出（呼吸待机、提裙礼、旋身、跳跃与小碎步行走等）。
- 点击舞台角色或左侧名单可选中、互动气泡；支持「聚焦 / 合览」与移动端聚焦视图。
- 选中千问、大肥鱼或 Claude 时，信息区提供「打开完整展示页」入口，可跳转对应详情页。
- 调试钩子：`__HUB_READY__`、`__HUB_ERROR__`、`__lab`（`state()`、`selectActor`、`triggerAction`、`setFocus`、`tributes` 等）。

## 详情页

### 千问大小姐 · Q版（`hunyuan.html`）

- 由混元 3D 预拆分模型（18 节点 / 约 199.4 万三角面 / 2K×3 贴图）整理而来；修正混合部件并重拆为 22 个独立部件，再由 Blender 统一减面到 99,991 三角面 / 1K 贴图。
- 混合部件重拆：原 `part_8` 皮肤组按高度拆为头·脸（`part_8`）、双手（`part_18`）、双脚（`part_19`）；原 `part_16` 中混入的左眼眼线 / 睫毛拆为 `part_20`；原 `part_17` 中混入的右耳坠拆为 `part_21`。
- 22 个独立部件节点：`part_0 … part_21`，点击模型或右侧列表高亮、换色、隐藏/显示；支持拆解 / 装配按钮与 0–100% 滑杆、正面 / 3/4 / 侧面 / 背面视角、自动旋转、移动端底部「部件」面板。
- 整模无骨骼刚性演出：呼吸待机、弹跳、转圈、行礼；不绑骨、不做蒙皮顶点变形。
- 调试钩子：`__QWEN_READY__`、`__QWEN_ERROR__`、`__QWEN_STATE__()`、`__QWEN_SELECT__(id)`、`__QWEN_EXPLODE__(v,snap)`、`__QWEN_COLOR__(hex)`、`__QWEN_IDLE__(bool)`、`__QWEN_MOTION__()`、`__QWEN_PLAY__(action)`。
- 资产：`assets/qwen-chibi-parts/qwen_chibi_parts.glb`（22 节点 / 99,991 三角面 / 3 × 1K 贴图 / 5.72 MB）、`qwen_chibi_parts.blend`、`preview_*.jpg`。

### 大肥鱼鲸鱼娘（`dafeiyu.html`）

- DeepSeek 同人二创 Q 版角色，由混元 3D 组件拆分模型精简而来；**非官方同人二创，商用需自行确认授权。**
- 14 个独立部件节点：`part_0 … part_13`，点击模型或右侧列表高亮、换色、隐藏/显示。
- 拆解 / 装配按钮与 0–100% 滑杆；拆解时整组上浮并拉远相机。
- 正面 / 3/4 / 侧面 / 背面视角、自动旋转、移动端底部「部件」面板。
- 一期待机动作：`part_13` 鲸尾绕尾根整块刚性轻摆（±4.5° 横滚 + ±1.6° 偏航，周期 2.8s）+ 整体呼吸（周期 3.6s）；无骨骼与蒙皮，不做顶点变形。
- 调试钩子：`__WHALE_READY__`、`__WHALE_ERROR__`、`__WHALE_STATE__()`、`__WHALE_SELECT__(id)`、`__WHALE_EXPLODE__(v,snap)`、`__WHALE_COLOR__(hex)`、`__WHALE_IDLE__(bool)`。
- 资产：`assets/dafeiyu-chibi/dafeiyu_chibi.glb`（14 节点 / 99,995 三角面 / 3 × 1K 贴图 / 5.55 MB）、`dafeiyu_chibi.blend`、`preview_web.jpg`。
- 鲸尾拆分：从原 `part_9` 的 343 个连通壳体中取 14 个尾部/尾鳍壳体（按面数降序索引 `13,17,21,30,31,58,79,88,133,190,195,242,248,256`，原始 66,720 面）独立为 `part_13`；发束未混入；减面后 `part_13` 3,470 面、`part_9` 42,274 面。

### Claude · 暖橙洋装成人版（`claude.html`）

- 非官方同人二创，商用需自行确认授权。
- 由混元 3D 预拆分模型（11 节点 / 约 198.6 万三角面 / 2K×3 贴图）整理而来；修正混合部件并重拆为 14 个独立部件，再由 Blender 统一减面到 100,000 三角面 / 1K 贴图。
- 混合部件重拆：原 `part_1` 皮肤组按连通壳体拆为头·脸（`part_12`，49 壳体 / 1,062 面）、双手（`part_13`，52 壳体 / 1,040 面）与身体皮肤（`part_1`，182 壳体 / 2,512 面）；原 `part_6` 中混入的左侧腰饰飘带拆为 `part_11`（6 壳体 / 409 面），头花飘带保留为 `part_6`（39 壳体 / 1,201 面）。
- 14 个独立部件节点：`part_0 … part_13`，点击模型或右侧列表高亮、换色、隐藏/显示；支持拆解 / 装配按钮与 0–100% 滑杆、正面 / 3/4 / 侧面 / 背面视角、自动旋转、移动端底部「部件」面板；暖赤陶 / 铜橙主题。
- 整模无骨骼刚性演出：呼吸待机、弹跳、转圈、行礼与小碎步走路；小碎步由已独立的左右鞋（`part_2` / `part_3`）交替小幅前后摆动与抬起，配合身体起伏与裙摆轻摆，步幅控制在裙摆内部空间；不做腿部蒙皮或大跨步，避免穿模。
- 调试钩子：`__CLAUDE_READY__`、`__CLAUDE_ERROR__`、`__CLAUDE_STATE__()`、`__CLAUDE_SELECT__(id)`、`__CLAUDE_EXPLODE__(v,snap)`、`__CLAUDE_COLOR__(hex)`、`__CLAUDE_IDLE__(bool)`、`__CLAUDE_WALK__(bool)`、`__CLAUDE_MOTION__()`、`__CLAUDE_PLAY__(action)`。
- 资产：`assets/claude-chibi-parts/claude_chibi_parts.glb`（14 节点 / 100,000 三角面 / 3 × 1K 贴图 / 6.71 MB）、`claude_chibi_parts.blend`、`preview_*.jpg`。

## 源码结构

```text
space-characters/
├── index.html                  主页：4 个中性原型 + 千问 / Claude / 大肥鱼三个 GLB 插槽
├── hunyuan.html                千问大小姐 Q 版 22 部件展示页
├── claude.html                 Claude 成人版 14 部件展示页
├── dafeiyu.html                大肥鱼鲸鱼娘分件展示页
├── space-actors.js             由 src/*.js 拼接构建的 SpaceActors 单文件库（v1.5.0）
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
│   ├── qwen-chibi-parts/       千问大小姐 22 部件 GLB、.blend、预览图
│   ├── claude-chibi-parts/     Claude 14 部件 GLB、.blend、预览图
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

主页通过 `<script src="./vendor/three.min.js">`、`space-actors.js`、`vendor/GLTFLoader.classic.js` 加载，经典 JSON 形式的 `GLTFLoader` 在页面内异步预加载三个角色 GLB 后再初始化舞台；详情页使用 import map 加载 ESM 版 Three.js。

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

## 复现千问大小姐 22 部件 GLB

需要 Blender 5.2.6 与系统 Python + Pillow。先重拆混合部件，再用同一条 optimize 流水线减面到 10 万面 / 1K：

```bash
blender --background --python tools/hunyuan/presplit_qwen_parts.py -- \
  --input "C:/Users/伯云飞/Downloads/千问大小姐-组件预拆分.glb" \
  --out "C:/Users/伯云飞/Downloads/qwen_parts_clean.glb"

python tools/hunyuan/optimize_parts.py \
  --input "C:/Users/伯云飞/Downloads/qwen_parts_clean.glb" \
  --out assets/qwen-chibi-parts/qwen_chibi_parts.glb \
  --blend assets/qwen-chibi-parts/qwen_chibi_parts.blend \
  --tris 100000 --tex 1024 --name QwenChibiParts
```

`presplit_qwen_parts.py` 的壳体选择阈值按当前混元预拆分源模型标定；换源模型时需先核对壳体索引与分区。

## 复现 Claude 14 部件 GLB

```bash
blender --background --python tools/hunyuan/presplit_claude_parts.py -- \
  --input "C:/Users/伯云飞/Downloads/claude-组件预拆分.glb" \
  --out "C:/Users/伯云飞/Downloads/claude_parts_clean.glb"

python tools/hunyuan/optimize_parts.py \
  --input "C:/Users/伯云飞/Downloads/claude_parts_clean.glb" \
  --out assets/claude-chibi-parts/claude_chibi_parts.glb \
  --blend assets/claude-chibi-parts/claude_chibi_parts.blend \
  --tris 100000 --tex 1024 --name ClaudeChibiParts
```

`presplit_claude_parts.py` 按连通壳体包围盒重拆原 `part_1`（头·脸 / 双手 / 身体皮肤）与原 `part_6`（头花飘带 / 左侧腰饰飘带），阈值按当前源模型标定。

> 旧中间版本（`qwen.html`、`chibi.html`、`blender.html`、`assets/qwen-chibi/`、`assets/qwen-chibi-hunyuan/` 单网格旧版、旧程序化 qwen/qwenChibi 源码）已清理，不在当前仓库中。
