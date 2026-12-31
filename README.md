# SpaceActors

**一套可复用的程序化 3D 角色库，为多个 Space 网页提供统一的中性角色模板。**

包含四种中性原型：**人形 / 四足动物 / 悬浮灵体 / 机械体**，以及两个限定致敬角色：**千问大小姐（`qwen`，写实还原）** 与 v1.3.0 新增的 **千问大小姐·Q版（`qwenChibi`，约 2.2 头身）**。全部由代码程序化构建，不依赖 Blender、不加载外部 GLB/贴图，换皮、换动作和接入现有 Three.js 场景都不需要重写角色。

- 在线演示（GitHub Pages）：<https://byfbaish.github.io/space-characters/>
- 千问大小姐直达（聚焦视图）：<https://byfbaish.github.io/space-characters/qwen.html> （或 `index.html?focus=qwen`）
- 千问大小姐·Q版直达：<https://byfbaish.github.io/space-characters/chibi.html> （或 `index.html?focus=qwenChibi`）
- 千问大小姐·Q版 **Blender 精模** 在线预览：<https://byfbaish.github.io/space-characters/blender.html>
- 千问大小姐·Q版 **Hunyuan3D 精模**（推荐，三视图生成）在线预览：<https://byfbaish.github.io/space-characters/hunyuan.html>
- DeepSeek 同人二创「大肥鱼鲸鱼娘」Q版 **Hunyuan3D 分件展示**（高亮 / 换色 / 拆解装配）：<https://byfbaish.github.io/space-characters/dafeiyu.html>
- 仓库：<https://github.com/byfbaish/space-characters>
- 版本：`v1.3.0`
- Three.js 固定版本：`r158`（`0.158.0`，UMD）

---

## 特性

| 能力 | 说明 |
| --- | --- |
| 六种角色 | `humanoid` 行者、`quadruped` 灵兽、`spirit` 星灯、`mech` 机偶、`qwen` 千问大小姐（写实还原）、`qwenChibi` 千问大小姐·Q版（Q版致敬） |
| 高密度程序化建模 | 写实 PBR 材质、外露关节、服装/鞍具/纱幕/机甲分件、手指、面部与 LED 表情；千问大小姐约 13 万三角面、500+ 分件；Q 版约 8.3 万三角面、260+ 分件 |
| 统一动作接口 | 20 个通用动作 + 各原型 3–5 个专属动作，语义一致、自动适配置换 |
| 中性模板换皮 | 5 套内置调色板（晨雾 / 余烬 / 极光 / 石墨 / 青花）；所有主色、辅色、金属、发光材质随 palette 联动更新；千问的青花白裙与纹样为固定材质，不会因换皮被染色 |
| 场景实体 | 真正的 Three.js `Object3D`：参与遮挡、阴影、地形放置、`Raycaster` 拾取，可移动、转向、缩放 |
| 运行时演出 | 程序化关节动画 + 指数阻尼（无 AnimationMixer）、情绪表情、DOM 对话气泡、事件系统 |
| 多 Space 复用 | IIFE 经典脚本，暴露全局 `SpaceActors`；宿主注入自己的 `THREE` 实例即可，零构建运行 |
| 移动端支持 | 演示页支持单指拖动环绕、双指捏合缩放、触摸拾取；手机端自动聚焦当前角色 |

---

## 快速开始

### 1. 引入文件

仓库根目录的 `space-actors.js` 是构建产物，直接引用即可。宿主需要提供自己的 Three.js 命名空间（演示页使用 `vendor/three.min.js`，r158 UMD）。

```html
<script src="./vendor/three.min.js"></script>
<script src="./space-actors.js"></script>
```

> 如果宿主网页已通过 `<script src="https://.../three.min.js">` 等方式加载 Three.js，保持同一个 `THREE` 实例即可，不要重复打包两份 Three.js。

### 2. 挂进已有场景

```js
const library = SpaceActors.createLibrary({
  THREE: window.THREE,
  scene, camera, renderer,                 // scene 必需；camera/renderer 用于拾取和气泡投影
  bubbleRoot: document.getElementById('bubbles'), // 可选：对话气泡容器
  palette: 'mist'                          // 可选：默认调色板
});

// 生成角色：一个在 [-2, 0, 0]、面向镜头的人形
const wayfarer = library.spawn('humanoid', {
  id: 'host-a',
  name: '阿行',
  position: [-2, 0, 0],
  rotationY: 0.2,
  scale: 1,
  palette: 'mist'
});

// 换肤、动作、情绪、说话
wayfarer.setPalette('ember');
wayfarer.play('wave');                 // 有限动作播完自动回到 idle
wayfarer.setEmotion('happy');          // 也可持续表情；setEmotion('neutral') 恢复
wayfarer.say('欢迎来到这个 Space。', { duration: 3000 }); // 自动播放 talk 并弹出气泡

// 系统内部互动：走到目标点、转身、停下
wayfarer.moveTo([2, 0, 1.5], { speed: 1.1, onArrive(actor) { actor.face(camera.position); } });

// 每帧驱动
function tick() {
  requestAnimationFrame(tick);
  const dt = clock.getDelta();          // 秒
  library.update(dt);
  renderer.render(scene, camera);
}
tick();

// 鼠标/触摸点击时拾取角色
canvas.addEventListener('pointerup', (e) => {
  const picked = library.pick(e.clientX, e.clientY);
  if (picked) { picked.play('click'); picked.say('你好。', { duration: 2000 }); }
});
```

### 3. 本地预览

直接打开 `index.html` 即可（经典脚本，无 CORS 依赖）。演示页包含：六角色同台展台（千问大小姐与 Q 版居中）、单角色聚焦、25 个动作实验、换皮、点击反应与气泡、拖动/滚轮/双指缩放。`?focus=<kind>` 可直接聚焦指定角色（`qwen.html` / `chibi.html` 分别是 `?focus=qwen` / `?focus=qwenChibi` 的短入口）。

---

## 六种角色

| id | 名称 | 代号 | 定位 | 专属动作（extras） |
| --- | --- | --- | --- | --- |
| `humanoid` | 行者 | `WAYFARER · H-01` | 通用人形：可换装、可做表情，适合访客、住客、Muse 新形象槽位 | `nod` 点头、`point` 指向、`jump` 跳跃 |
| `quadruped` | 灵兽 | `STARHOUND · Q-02` | 四足动物：带鞍具与蓬松鬃尾，可巡游、伏卧、被骑乘 | `lie` 伏卧、`tailWag` 摇尾、`sniff` 嗅探 |
| `spirit` | 星灯 | `LUMINA · S-03` | 悬浮灵体：瓷面、金环、半透明纱幕与光带碎片，靠光色和姿态表达情绪 | `hover` 漂浮、`swirl` 旋绕、`pulse` 脉冲、`gather` 聚散 |
| `mech` | 机偶 | `KITE · M-04` | 机械体：LED 面屏、外露关节、能量核心、检修背包与踵轮 | `scan` 扫描、`charge` 充能、`armExtend` 伸展、`roll` 滚动 |
| `qwen` | 千问大小姐 | `DAXIAOJIE · Q-05` | 写实还原：蓝紫长卷发、侧戴青花小帽、粗麻花辫、白底立领长裙、藏蓝大袖外袍、折扇、千金锦囊 | `fan` 展扇、`curtsy` 提裙礼、`spin` 旋身、`sip` 品奶茶、`wink` 眨眼 |
| `qwenChibi` | 千问大小姐·Q版 | `CHIBI · Q-06` | Q 版致敬：约 2.2 头身、圆脸大眼、蓝紫长卷发与粗麻花辫、斜戴青花贝雷帽（Qwen 徽章 + 白蝴蝶结流苏）、白裙藏蓝大袖、蓝裙白围裙、折扇、千金锦囊、短袜藏蓝鞋 | `fan` 展扇、`curtsy` 提裙礼、`spin` 旋身、`sip` 品奶茶、`wink` 眨眼 |

### 千问大小姐 · 还原说明与致谢

- 形象来源：阿里千问 APP 社区同人拟人形象「千问大小姐 / 千问娘」，由 B 站创作者 **ZipZipPipe** 在《大AI和小AI们》中设计，以 **CC BY-NC-SA 4.0** 开放二创，后被千问官方认领并用于 APP 主题。本仓库中的 `qwen` 是**非官方、非商用**的程序化 3D 同人致敬，不代表阿里或作者官方授权；再分发/二创请遵循 CC BY-NC-SA 4.0 并署名原作者。
- 外观设定：蓝紫渐变大眼睛、深蓝紫长卷发与发梢微卷、一股粗麻花辫（辫尾深蓝蝴蝶结）、头顶斜戴白底青花小帽（蓝底 Qwen 徽章 + 白色缎带蝴蝶结与流苏）、白色立领长裙（金色盘扣、蓝宝石胸针）、深蓝腰封与前侧格纹蝴蝶结、身后大蝴蝶结、藏蓝大袖外袍（金边回纹与云纹）、白色青花前片、右手浅蓝缎面折扇（紫珠蓝穗）、左手千金锦囊（白底青花 + Qwen 徽章 + 蓝绳金链流苏）、金色菱形耳坠、白花边短袜与藏蓝鞋。
- 程序化实现：全部几何、Canvas 贴图与动画由 `src/55_qwen.js` 生成。面部为 **v1.2.0 脸模 v2**：连续参数化头壳（Catmull-Rom 纵向截面 `HEAD_KEYS` + 超椭圆前脸曲面，替代球体+下巴球拼接）与一整张 768×768 统一脸部图集（腮红、半睁紫灰瞳、上下睫毛与双眼皮、柔和眉、鼻影、五种嘴型在同一坐标空间绘制并贴合前脸曲面），支持睁眼 / 闭眼 / 笑眼 / 单眼 wink 与五种嘴型；扇子、锦囊、奶茶杯每帧跟随手腕，`sip` 动作会暂时收起锦囊、举起珍珠奶茶。
- 姿态与穿模：两片藏蓝大袖披片是挂肩的刚性曲面片，不做布料解算，但 `sit` / `ride` / `curtsy` / `spin` 等姿态会按规则上提、外展并收拢披片（`drapeScale` / `drapeX` / `drapeOut`），避免其插入裙摆或地面；`sit` / `ride` 时裙壳不再随胯部下沉，而是由躯干沉入裙腔，保证下摆和身体不穿地。回归测试对 `sit` / `ride` 的披片包围盒和坐姿整体最低点做了断言。
- 徽章：帽徽/锦囊徽章使用 Simple Icons 的 Qwen 标志 path（Simple Icons 为 CC0），仅用于致敬标识。

### 千问大小姐·Q版（`qwenChibi`，v1.3.0 新增）

- 定位：同一形象的 **Q 版程序化变体**，独立 builder，不修改写实版 `qwen` 的任何代码；两者共享同一套动作语义（20 通用 + 5 专属）、换皮（`qwen` 青花调色板）、气泡与拾取接口，可在同一 Space 里按场景需要任选一版或同时出场。
- 参考：社区流传的 Q 版立绘（2 头身左右、圆脸大眼、贝雷帽 + 白蝴蝶结、短裙 + 围裙、折扇与锦囊）。所有几何、Canvas 贴图与表情由 `src/56_qwen_chibi.js` 生成。
- 造型要点：约 2.2 头身；头部是前脸外露的椭球 + 双层发壳，11 片圆头刘海、两侧长鬓发、11 片后发大波浪卷（独立 `rig.flow` 组做摆动）；脸部为贴合前脸的 1024 统一图集：大紫瞳（渐变 + 放射虹膜纹 + 双高光）、粗上睫毛、腮红与斜线、柔和眉、鼻尖、5 种嘴型，支持睁眼 / 闭眼 / 笑眼 / 眨眼与眉毛倾斜；斜戴藏青贝雷帽（白色蓬松滚边 + 金环 + 大号 Qwen 圆徽 + 白色缎带蝴蝶结与蓝紫流苏）；上身白色立领 + 白色小披肩 + 藏蓝金边大袖 + 胸前蓝蝴蝶结与 Qwen 圆徽章；三层软裙（藏蓝百褶主裙带云纹/回纹贴图 + 白花青花围裙 + 藏蓝金边外裙 + 双层白蕾丝衬裙），裙摆整体挂在腰部 pivot 上；粗麻花辫（11 节交错发团 + 蓝蝴蝶结 + 发尾）；白短袜 + 藏蓝金边鞋；右手折扇（R=0.186 扇面自定义几何 + 淡蓝梅花贴图 + 紫珠蓝穗）、左手 Qwen 锦囊（金链、圆身、蓝带徽章、双流苏）。
- **软裙坐姿（解决「坐下裙子像刚体」）**：裙子挂在腰部 `rig.skirt` 节点，坐下 / 骑乘时 `scale.y` 压到 0.58 / 0.74、`scale.x/z` 外扩到 1.18 / 1.15，并让躯干下沉进裙腔，双臂外展让折扇与锦囊抬离地面；起身后裙摆弹性回到原比例。`sip` 时锦囊暂时隐藏，双手间出现珍珠奶茶杯（`rig.cup`），吸到一半还会开心地眯眼。回归测试对 `sit` / `ride` 的裙摆压缩比、外扩比、裙摆最低点、整体最低点和恢复比例都有断言。
- 换皮：与 `qwen` 一样，青花白裙、扇面与脸部图集为固定材质，头发/袖袍等随 palette 联动，默认使用 `qwen` 调色板。

### 通用动作（20 个）

`idle` 待机 · `move` 行走 · `run` 奔跑 · `sit` 坐下 · `wave` 挥手 · `bow` 鞠躬 · `clap` 鼓掌 · `talk` 说话 · `listen` 倾听 · `think` 思考 · `sleep` 睡觉 · `dance` 跳舞 · `use` 使用 · `pickUp` 拾取 · `ride` 骑乘 · `happy` 开心 · `sad` 难过 · `angry` 生气 · `surprised` 惊讶 · `click` 点击回应

- 别名：`walk` → `move`、`float` → `hover`。
- 循环动作：`idle`、`move`、`run`、`hover`、`lie`、`tailWag`；其余为有限时长动作，结束后自动回到 `idle`。
- 动作名大小写不敏感（`pickUp` / `pickup` / `pickUp` 都能解析到规范名）。
- 表情与情绪：`neutral` / `happy` / `sad` / `angry` / `surprised` / `think` / `sleep`。动作本身带表情覆盖（例如 `mech` 的 LED 面屏、`spirit` 的瓷面与光色），`setEmotion` 则提供持续情绪并在指定时长后恢复。

---

## API

### 命名空间 `SpaceActors`

| 字段 / 方法 | 说明 |
| --- | --- |
| `SpaceActors.VERSION` | `'1.3.0'` |
| `SpaceActors.TYPE` | `'space-actors'` |
| `SpaceActors.THREE_PIN` | `'0.158.0'` |
| `SpaceActors.archetypes` | 六种角色元数据（`name` / `code` / `title` / `desc` / `actions` / `extras` / `height`） |
| `SpaceActors.palettes` | `{ mist, ember, aurora, graphite, qwen }` 五套调色板；每套含 `name / label / note / primary / secondary / accent / metal / skin / hair / glow / dark / cloth / glass`，`qwen` 另含青花角色专用色键（`robe / ribbon / porcelain / iris / fan / pattern` 等） |
| `SpaceActors.defaultPalette` | 默认色值表（`DEFAULT_PALETTE`） |
| `SpaceActors.commonActions` | 20 个通用动作名 |
| `SpaceActors.actionLabels` | 动作 → 中文标签 |
| `SpaceActors.actionDurations` | 动作 → 默认时长（秒） |
| `SpaceActors.resolvePalette(p)` | 接受调色板名、局部色值对象或空值，返回合并后的完整 palette |
| `SpaceActors.createLibrary(opts)` | 创建运行时库（见下） |
| `SpaceActors.createStudioEnvironment(THREE, renderer)` | 可选：生成 canvas 等距柱状渐变 + PMREM 的影棚环境贴图，供展台类页面使用；不需要可忽略 |

### `createLibrary(opts)`

| 参数 | 必需 | 说明 |
| --- | --- | --- |
| `THREE` | 是 | 宿主注入的 Three.js 命名空间（r158 验证） |
| `scene` | 否（建议） | 角色 `root` 会 `scene.add()` 到这里；不传则只是不自动入场景，可自行 `scene.add(actor.root)` |
| `camera` | 拾取/气泡需要 | 用于 `pick()` 和气泡投影 |
| `renderer` | 拾取/气泡需要 | 读取画布尺寸与 `getBoundingClientRect()` |
| `bubbleRoot` | 气泡需要 | DOM 容器，气泡绝对定位投影在角色头顶；不传则 `say()` 只发事件 |
| `palette` | 否 | 默认调色板（默认 `mist`） |

返回的 `library`：

| 方法 | 说明 |
| --- | --- |
| `spawn(kind, spec?)` | 创建并返回 `Actor`。`spec`：`id`、`name`、`position: [x,y,z]`、`rotationY`、`scale`、`palette`、`emotion` |
| `getActors()` / `getActor(id)` | 获取全部 / 指定角色 |
| `update(dt)` | 每帧更新角色、移动、气泡寿命和投影；`dt` 单位秒，内部自动钳制到 0.05 |
| `pick(clientX, clientY)` | 用注入的相机做 Raycaster 拾取，返回命中的 `Actor` 或 `null` |
| `project(actor, localPoint?)` | 把角色局部坐标投影为屏幕坐标 `{x, y, visible}` |
| `setPaused(bool)` / `isPaused()` | 暂停 / 继续整个库 |
| `setTimeScale(n)` | 时间倍率（最小 0.05） |
| `setCamera(camera)` / `setRenderer(renderer)` | 相机或画布变化后更新引用 |
| `on(event, fn)` / `off` / `emit` | 库级事件；目前 `spawn` |
| `dispose()` | 移除所有角色并释放材质/几何/贴图/气泡 |

### `Actor`

| 属性 / 方法 | 说明 |
| --- | --- |
| `id` / `kind` / `name` / `root` | 身份与场景根节点（`root` 是 `THREE.Group`）；`actor` 亦写在 `root.userData.spaceActor` 上 |
| `palette` / `visible` / `action` / `semantic` | 当前调色板、可见性、当前解析后的动作名、当前语义动作名 |
| `play(action, { loop?, duration?, onDone? })` | 播放动作；非法动作会被忽略并触发 `unsupported` 事件，退回 `idle` |
| `stop()` | 停止移动并回到 `idle` |
| `setEmotion(name, { duration?, after? })` | 设置持续情绪；带 `duration` 时到期恢复（默认 `neutral`） |
| `say(text, { duration?, talk? })` | 弹出气泡（毫秒），默认同时播放 `talk`；`talk:false` 可只说话不改动作 |
| `moveTo([x, y, z] | {x,z}, { speed?, onArrive? })` | 在 XZ 平面走向目标，自动转向并播放 `move`；到达后若没有别的动作则回到 `idle` |
| `moveBy(delta, opts)` | 相对目标移动 |
| `face([x,y,z] | {x,z}, { immediate? })` | 平滑转向目标（`yaw = atan2(dx, dz)`） |
| `setPosition(x,y,z)` / `setScale(s)` / `setVisible(bool)` | 直接变换 |
| `setPalette(name | patch)` | 换皮：支持内置调色板名或局部色值对象，实时更新 PBR 材质并发出 `palette` 事件 |
| `getState()` | 返回 JSON 安全状态：`id/kind/name/action/resolvedAction/emotion/moving/palette/position/rotationY/visible` |
| `on(event, fn)` / `off` / `emit` | 角色事件：`action`、`actionEnd`、`emotion`、`say`、`moveStart`、`arrive`、`palette`、`unsupported`、`dispose` |
| `dispose()` | 从场景与库中移除并释放资源 |
| `built` | 底层模型构建结果：`root`、`rig`（骨骼关节字典）、`tick(dt, time, state)`、`H`（材质/几何/贴图管理）、`actions`、`bubbleOffset`、`applyPalette` |

> 角色面朝 `+Z`，脚底在 `y = 0`。`moveTo` 只在 XZ 平面移动，不改变 `y`，方便宿主按地形高度自行调整 `root.position.y`。

---

## 接入已有 Space 的建议

1. **Three.js 版本**：推荐与演示页一致固定 r158 UMD，宿主把同一个 `THREE` 实例注入 `createLibrary`。本库没有和特定渲染循环绑定，适配已有 `requestAnimationFrame` 或渲染管线只需每帧调用 `library.update(dt)`。
2. **角色槽位**：把角色当作 `scene` 中的普通实体放置，利用 `root.position` / `rotationY` / `scale` 即可。拾取时调用 `library.pick`，或把 `actor.root` 加进宿主自己的 Raycaster 目标列表（命中检测会沿父链找到 `userData.spaceActor`）。
3. **替换 Muse 形象**：`humanoid` 是中性模板，不绑定任何世界观。未来新形象可作为新的角色包（独立 builder 或外部 GLB/VRM 适配器）接入，保持同一套 `play / setEmotion / say / moveTo / setPalette / tick` 契约即可替换槽位。
4. **换皮约定**：模型材质通过 `H.mat(role)` 创建，`role` 属于 palette 键时才会随换皮变色；`H.fixed()` 为固定材质（例如 LED 屏幕黑底、橡胶、关节）。修改 `src/00_head.js` 的 `PALETTES` 即可增删调色板。
5. **DOM 气泡**：库会在首次创建时注入少量 `.sa-bubble` 样式；`bubbleRoot` 需要 `position: relative/absolute` 且置于画布上方。若宿主使用 Shadow DOM 或自己的 HUD，监听 `say` 事件自行渲染即可。
6. **性能**：每个角色都有独立材质/几何（约 3–10 万三角面，视原型而定），同屏 4–8 个角色对桌面浏览器无压力；低端设备可按需减少同屏数量或使用 `setVisible(false)` 隐藏非焦点角色。

---

## 自定义与扩展

源码按职责拆成可拼接分段，根目录 `space-actors.js` 是构建产物：

```
src/
  00_head.js      常量、动作表、原型元数据、调色板、数学与调色工具、IIFE 开头
  10_helpers.js   PBR 材质与几何 helper（H.mat / H.box / H.roundedBoxGeo / H.tube / glowSprite…）
  20_humanoid.js  buildHumanoid
  30_quadruped.js buildQuadruped
  40_spirit.js    buildSpirit
  50_mech.js      buildMech
  55_qwen.js      buildQwen（限定还原 · 千问大小姐）
  56_qwen_chibi.js buildQwenChibi（Q版 · 千问大小姐，独立 builder）
  60_runtime.js   Actor / createLibrary / createStudioEnvironment / 公开导出 / IIFE 闭合
  build.py        按顺序拼接到根目录 space-actors.js
```

```bash
python src/build.py          # 重新生成 space-actors.js
node --check space-actors.js # 语法检查
```

- 修改现有原型：编辑对应的 `NN_*.js`，保持 builder 返回 `{ root, rig, tick, H, actions, bubbleOffset, applyPalette, dispose }`。
- 新增原型：在 `00_head.js` 的 `ARCHETYPES` 注册元数据，新增 `buildXxx(H, spec)`，并在 `60_runtime.js` 的 `BUILDERS` 中登记即可。
- 后续版本方向：角色包 / 角色槽注册表、服装与头饰独立插槽、更多专属动作与双人/多人互动编排、GLB/VRM 外部角色适配器。

---

## 构建与回归测试

```bash
python tests/cdp_demo.py
```

`tests/cdp_demo.py` 使用 Python 标准库 + 本机 Chrome/Chromium（或 Playwright 缓存的 headless shell）通过 CDP 驱动真实页面，SwiftShader 软件渲染 WebGL，覆盖：

- 六角色生成、包围盒、WebGL 实际渲染几何；
- 每个角色的全部 20 个通用动作 + 专属动作：可播放、姿态确实变化、有限动作按时回到 `idle`；
- 换皮（UI 色板点击 + runtime）与材质颜色同步；
- 气泡 DOM 投影与自动消失；
- 动作按钮点击、3D 拾取、拖动环绕、滚轮缩放、聚焦模式隔离；
- 移动端 390×844：无溢出、无重叠、触摸选择角色、点按角色反应、双指缩放、单指拖动、色板点按；六角色 roster 在手机宽度内全部可见（移动端使用短名：行者 / 灵兽 / 星灯 / 机偶 / 大小姐 / Q版）；
- `?focus=qwen` 深链：聚焦千问大小姐、专属动作芯片、换皮后青花瓷白不被污染、移动端点按「展扇」动作；`sit` / `ride` 披片包围盒高于地面与坐姿整体不穿地断言；并输出近景 / 四分之三 / 背面 / 表情与动作、坐姿与骑乘截图；
- `?focus=qwenChibi` 深链（桌面 + 移动端）：聚焦 Q 版、专属动作、近景 / 脸部 / 四分之三 / 背面与展扇、提裙礼、旋身、品奶茶、眨眼、挥手、开心截图；`sit` / `ride` 软裙压缩比、裙摆不穿地、动作结束后裙摆恢复断言；换皮与恢复断言；脸部图集捕获。

截图默认输出到系统临时目录 `space_characters/`。可通过环境变量 `CHROME_PATH` 指定浏览器路径。

---

## GitHub 调研与致谢

开工前按要求先调研了同类开源项目，结论是：**没有现成包能同时覆盖「四种原型（含非人形）+ 代码程序化高细节建模 + 换皮 + 多 Space 统一运行时」**。因此复用 Three.js 核心，借鉴 MIT 项目的骨架与动作思路，自研薄运行时与四原型外观；以下项目未拷贝代码（仅许可明确者作为方案参考）：

| 项目 | 许可 | 参考点 |
| --- | --- | --- |
| [rana-jatin/avatar-stage](https://github.com/rana-jatin/avatar-stage/) | MIT | 运行时程序化动作集、表情/viseme 状态分层；面向已绑定 GLB，不生成模型 |
| [VicenteBarrientos/ossature](https://github.com/VicenteBarrientos/ossature) | MIT | 纯 Three.js 的程序化人形骨架与 FK pose 思路 |
| [SpaceChakra/humanoid-rig](https://github.com/SpaceChakra/humanoid-rig) | MIT | 分层 pose 状态机与脚底贴地契约；只做低模人 + 狗 |
| [Amarel-Taylor-Scott/fieldwork-quadrupeds](https://github.com/Amarel-Taylor-Scott/fieldwork-quadrupeds) | MIT | 四足运动步态实验参考 |
| [pixiv/three-vrm](https://github.com/pixiv/three-vrm/) | MIT | 未来外部 VRM 角色包适配器候选 |
| [ch-bas/rocketbox-threejs](https://github.com/ch-bas/rocketbox-threejs) | MIT | 「改用现成绑定 GLB」的备选参考，本期未采用 |
| [GordenSun/3DRobot](https://github.com/GordenSun/3DRobot) / [mizchi/modeling-playground](https://github.com/mizchi/modeling-playground) / [TrentSterling/critters](https://github.com/TrentSterling/critters) | 无许可 | 仅作展示/思路参考，未复用代码 |
| [boytchev/mannequin.js](https://boytchev.github.io/mannequin.js/docs/userguide.html) | GPL-3.0 | 许可不兼容，放弃 |

另外，运行时只依赖 [Three.js](https://threejs.org/)（MIT，演示页内置 r158 UMD）。`vendor/three.min.js` 来自 Three.js r158 发行文件。

---

## Blender 精模资产 · 千问大小姐 Q版

程序化 `qwenChibi` 之外，仓库有一条 **Blender（bpy）直接建模** 路线，验收基准是 Q 版正面原画立绘（`chibi.jpg`）。

- 在线预览（可旋转 / 缩放 / 切视角）：<https://byfbaish.github.io/space-characters/blender.html>
- Web 资产：`assets/qwen-chibi/qwen_chibi.glb`（**v2：152,928 三角面 / 366 个网格部件 / 376 节点 / 43 种 PBR 材质 / 3.15 MB**）
- Blender 源文件：`assets/qwen-chibi/qwen_chibi.blend`（Blender 5.2.6 LTS，EEVEE 后台渲染）
- 生成脚本：`tools/blender/build_qwen_v2.py`（v2 重建脚本，按原画正交对位量比例后从零建模）；`tools/blender/export_glb.py`（剔除灯光/背景/地面后导出 GLB）
- 预览与对照：`assets/qwen-chibi/preview_front.jpg`、`preview_34.jpg`、`preview_face.jpg`、`preview_web.jpg`、`compare_ref_v2.jpg`（原图与 v2 同高并排）、`overlay_ref_v2.jpg`（50% 叠加对位）

### v2 重建（当前版本）

不再沿用 v1 的比例与设计参数，改为先测量原图（内容框 736px = 1.62 世界高，Z 轴向上、面向 -Y）再逐层建模：

- **头部**：蛋形脸 + 收窄下巴；虹膜堆叠大眼（巩膜、虹膜环、上暗部、下亮部、两条横光带、瞳孔、三个高光点、上睫毛粗弧、下睫毛）；细软淡紫眉毛；腮红与小鼻点。
- **头发**：连续壳面 + V 形缺口刘海（带暗槽线与高光发束）；15 束 S 形波浪长发（外层压于袖前）；三股 120° 相位缠绕麻花辫 + 发尾、金环、十字花坠、蓝菱与蓝流苏。
- **贝雷帽**：倾斜软帽（左低右高）、白绒球边、金虚线缝线、Qwen 圆徽章、白蝴蝶结与垂坠流苏。
- **服饰**：藏蓝后摆 + 左右不对称外袍侧摆（画面左宽幅带回纹与金带，画面右前缘露出蓝裙）；白色百褶衬裙（波浪摆）；蓝色弧段侧裙（金边 + 菱形金线格纹）；白围裙（淡蓝刺绣滚边、扇贝花边、百合线稿与茎叶圆点）；白上衣（立领、V 形项链绳、蓝珠金菱形吊坠、4 对金盘扣）。
- **袖与手**：裸肩上臂 + 藏蓝喇叭袖（金环、白袖口、粉内衬、回纹袖缘与垂坠片）+ 手掌五指。
- **腰饰 / 腿袜鞋**：蓝腰带白细边、画面左 Qwen 圆徽章 + 三环蝴蝶结 + 飘带金尖、中右迷你蝴蝶结、深蓝细绳弧垂金珠与十字花坠；白袜荷叶边、藏青圆头玛丽珍鞋 + 蓝鞋带金扣鞋头蝴蝶结。

**复现命令**：

```bash
blender.exe -b --factory-startup --python tools/blender/build_qwen_v2.py -- --stage full --out ./out
blender.exe -b ./out/qwen_v2_full.blend --python tools/blender/export_glb.py -- assets/qwen-chibi/qwen_chibi.glb
python tests/cdp_model_view.py --view three --out ./out/viewer.png   # 本地浏览器截图回归
```

**与 v1 的关系**：v1（`tools/blender/build_qwen_chibi.py`，192,532 面 / 469 部件，含折扇与锦囊）保留脚本，但已被 v2 取代，因外观更像旧程序化模型而非原图。v2 仍属风格化近似：发束体量偏粗带状、脸部偏手办质感，与手绘原画尚有差距。

**下一阶段**：骨骼绑定（头/身/双臂/腿/发束/裙摆/流苏）→ 导出带动作的 GLB → 接入 `space-actors` 外部模型 Actor 适配器，并提供从 `qwenChibi` 无缝切换的入口。

---

## Hunyuan3D 精模资产 · 千问大小姐 Q版（2027-01 新增，推荐）

用腾讯混元 3D（Hunyuan3D 3.6）按 **正 / 侧 / 背三视图** 生成的 Q 版精模作为造型基底，再压缩成网页可用的 **约 10 万三角面 + 1K PBR 贴图** 标准化资产；这条线是当前还原度与成本综合最优的方案，也是后续角色的统一流水线。

- 在线预览（可旋转 / 缩放 / 切视角 / 无骨骼整模演出）：<https://byfbaish.github.io/space-characters/hunyuan.html>
  - 页面内程序化演出：入场、呼吸浮动、缓慢摆身待机，以及 **弹跳 / 转圈 / 行礼** 按钮和 **点击角色弹跳**；纯前端整模位移与弹性变形，不改 GLB。
- Web 资产：`assets/qwen-chibi-hunyuan/qwen_chibi.glb`
  - 原始生成：1,994,492 三角面 / 68.08 MB / 2K 贴图（BaseColor + MetallicRoughness + Normal）
  - 网页版：**100,000 三角面 / 75,516 顶点 / 1 节点 1 网格 1 材质 / 3 × 1K 贴图（BaseColor PNG 1.6 MB、MR JPEG、Normal JPEG）/ 5.26 MB**
  - 材质：PBR，`doubleSided: true`，裁切后的无袖大袖摆、流苏、裙摆不会因单面剔除缺面
- Blender 源文件：`assets/qwen-chibi-hunyuan/qwen_chibi_hunyuan.blend`（Blender 5.2.6 LTS，1K 贴图已打包进 .blend）
- 预览图：`assets/qwen-chibi-hunyuan/preview_front.jpg`、`preview_34.jpg`、`preview_side.jpg`、`preview_back.jpg`、`preview_face.jpg`、`preview_web.jpg`
- 源文件（本机，不随仓库）：`C:\Users\伯云飞\Downloads\chibiv1-hunyuan.glb`；三视图原图 `turnaround-v2.png` 及切分图 `turnaround-v2-{front,side,back}.png`

### 规格标准（后续角色沿用）

| 项 | 标准 |
| --- | --- |
| 造型来源 | Hunyuan3D 多视图生成（front 第一张，建议正/侧/背 3 张） |
| 三角面数 | 约 100,000（Blender Decimate COLLAPSE） |
| 贴图 | 1024 × 1024 × 3（BaseColor PNG、MetallicRoughness JPEG、Normal JPEG） |
| 单文件体积 | 约 5–6 MB（网页加载友好） |
| 材质 | PBR + 强制双面；导入网页端 `material.side = THREE.DoubleSide` |
| 当前能力边界 | 静态网格，暂无骨骼 / 蒙皮 / 肢体动画；`hunyuan.html` 用无骨骼整模演出（呼吸浮动、摆身、弹跳、转圈、行礼、点击弹跳）呈现，不能单独挥手、走路或让裙摆头发独立摆动 |

### 复现命令（批量通用）

```bash
# 输入任意 Hunyuan3D 导出的 GLB，输出 10 万面 / 1K 贴图的网页 GLB 与 Blender 源文件
python tools/hunyuan/optimize_glb.py \
  --input "C:/Users/伯云飞/Downloads/chibiv1-hunyuan.glb" \
  --out assets/qwen-chibi-hunyuan/qwen_chibi.glb \
  --blend assets/qwen-chibi-hunyuan/qwen_chibi_hunyuan.blend \
  --tris 100000 --tex 1024

# 本地浏览器加载回归
python tests/cdp_model_view.py --page hunyuan.html --view three --out ./out/hunyuan_view.png
```

脚本分工：
- `tools/hunyuan/optimize_glb.py`：系统 Python 入口，解析 GLB、按材质 JSON 识别 BaseColor / MR / Normal，用 PIL 把贴图压到 1K 并保存，然后调用 Blender。
- `tools/hunyuan/blender_optimize.py`：Blender 端，导入合并网格 → Decimate 到目标面数 → 替换 1K 贴图 → 强制双面 → 打包贴图进 .blend → 导出 GLB。
- `tools/hunyuan/optimize_parts.py` + `tools/hunyuan/blender_optimize_parts.py`：分件版流水线，保留多个部件节点（如 `part_0 … part_12`），按部件分配总面数预算并分别 Decimate，再从 1K 贴图重建单一 PBR 材质后导出。
- 依赖：系统 Python（PIL）、Blender 5.2.6 LTS（路径 `C:\develop\Software\Blender\blender-5.2.6-windows-x64\blender.exe`，可由环境变量 `BLENDER_EXE` 覆盖）。

### Hunyuan3D 分件资产 · 大肥鱼鲸鱼娘 Q版（DeepSeek 同人二创）

把混元 3D 的「组件拆分」GLB 压缩成网页可用的 **14 个独立部件 + 约 10 万总面数 + 1K 贴图**，用于部件级展示与后续评估。角色为 DeepSeek 同人二创「大肥鱼鲸鱼娘」Q版，非官方素材，商用需自行确认授权。

- 在线预览（点击高亮 / 部件换色 / 隐藏 / 拆解装配）：<https://byfbaish.github.io/space-characters/dafeiyu.html>
- Web 资产：`assets/dafeiyu-chibi/dafeiyu_chibi.glb`
  - 原始拆分：1,999,064 三角面 / 73.08 MB / 13 节点 `part_0 … part_12` / 3 × 原尺寸 PNG（MR 3.7 MB、BaseColor 8.0 MB、Normal 4.0 MB）
  - 网页版：**99,995 三角面 / 14 节点 14 网格 1 材质 / 3 × 1K 贴图（BaseColor PNG 1.54 MB、MR JPEG、Normal JPEG）/ 5.55 MB**
  - 面数分配：按部件原面数比例分配（每件保底 250 面）；最大部件 `part_9` 42,274 面，其次 `part_6` 16,510 面、`part_1` 12,192 面、`part_12` 10,355 面、`part_13` 鲸尾 3,470 面
  - 鲸尾拆分：从原 `part_9`（343 个连通壳体）中挑出 14 个尾部/尾鳍壳体（按面数降序索引 `13,17,21,30,31,58,79,88,133,190,195,242,248,256`，原面数 66,720）独立为 `part_13`；卷发发束壳体不并入鲸尾
  - 材质：PBR，`doubleSided: true`；节点名与部件语义保留
- Blender 源文件：`assets/dafeiyu-chibi/dafeiyu_chibi.blend`（Blender 5.2.6 LTS，1K 贴图已打包）
- 预览图：`assets/dafeiyu-chibi/preview_web.jpg`
- 源文件（本机，不随仓库）：`C:\Users\伯云飞\Downloads\dafeiyu-chibi.glb`（静态整模）、`C:\Users\伯云飞\Downloads\OUrjcf_oqLDe-W9x7uWet.glb`（13 件拆分版）
- 部件语义：`part_0` 右手、`part_1` 上衣/泡泡袖、`part_2` 左手、`part_3` 背后蝴蝶结、`part_4` 左眼、`part_5` 左鞋、`part_6` 裙子/荷叶边、`part_7` 腿/袜子、`part_8` 右鞋、`part_9` 头/脸/头发、`part_10` 围裙、`part_11` 右眼、`part_12` 发箍/耳鳍、`part_13` 鲸尾/双叶尾鳍
- 能力边界：静态分件，无骨骼与蒙皮。一期待机动作：`part_13` 鲸尾绕尾根整块刚性轻摆（±4.5° 横滚 + ±1.6° 偏航，周期 2.8s）+ 整体呼吸（缩放约 ±0.45%、上下约 ±0.007，周期 3.6s），不做顶点变形。`part_9` 保留头、脸与全部头发（拆分后剩余 329 个连通壳体）；`dafeiyu.html` 支持部件级拆解、装配、高亮、换色与隐藏，也不替代已验证的 `hunyuan.html`
- 复现命令：

```bash
python tools/hunyuan/optimize_parts.py \
  --input "C:/Users/伯云飞/Downloads/OUrjcf_oqLDe-W9x7uWet.glb" \
  --out assets/dafeiyu-chibi/dafeiyu_chibi.glb \
  --blend assets/dafeiyu-chibi/dafeiyu_chibi.blend \
  --tris 100000 --tex 1024 --name DafeiyuChibi \
  --split-shells "part_9:part_13:13,17,21,30,31,58,79,88,133,190,195,242,248,256"
```

> 备注：`blender.html`（旧 Blender 手写建模路线）与 `assets/qwen-chibi/` 保留作为历史对照；新角色请直接走 Hunyuan3D 流水线。

---
## 目录

```
space-characters/
├── index.html            交互演示页（桌面 + 移动端）
├── qwen.html             千问大小姐聚焦入口（跳转 index.html?focus=qwen）
├── chibi.html            千问大小姐·Q版聚焦入口（跳转 index.html?focus=qwenChibi）
├── blender.html          千问大小姐·Q版 Blender 精模 GLB 在线预览（旧路线）
├── hunyuan.html          千问大小姐·Q版 Hunyuan3D 精模在线预览（推荐）
├── dafeiyu.html          大肥鱼鲸鱼娘 Q版分件交互展示（高亮 / 换色 / 拆解装配）
├── assets/qwen-chibi/    Blender 源文件、GLB、预览图
├── assets/qwen-chibi-hunyuan/  Hunyuan3D 源文件、10万面/1K GLB、预览图
├── assets/dafeiyu-chibi/ 大肥鱼鲸鱼娘 14 件拆分版：10万面/1K GLB、.blend、预览图
├── tools/blender/        Blender bpy 建模与 GLB 导出脚本
├── tools/hunyuan/        Hunyuan3D GLB → 10万面 / 1K 网页资产流水线
├── space-actors.js       构建产物：单文件角色库（IIFE → window.SpaceActors）
├── vendor/three.min.js   Three.js r158 UMD（演示页用）
├── src/                  分段源码 + build.py
├── tests/                零依赖 CDP 回归脚本（cdp_demo.py / cdp_client.py / cdp_model_view.py）
├── README.md
└── LICENSE
```

## License

代码部分：MIT © 2026 byfbaish。

「千问大小姐 / 千问娘」原始角色设计归原作者 ZipZipPipe 所有，以 CC BY-NC-SA 4.0 开放二创；本仓库的 `qwen` 与 `qwenChibi` 角色均为非官方同人致敬，相关内容不用于商业用途。Qwen 名称与标志为其权利人资产，本仓库仅在致敬徽章中引用 Simple Icons（CC0）提供的矢量 path，不代表官方合作或授权。

「大肥鱼鲸鱼娘」为 DeepSeek 同人二创角色，相关模型与展示页面为非官方二创内容，不代表官方合作或授权；商用需自行确认原始二创授权与相关权利。

