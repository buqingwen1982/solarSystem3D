# 太阳系漫游（solarSystem3D）

一个给孩子逛的 3D 太阳系：拖动旋转、双指缩放、点任意星球飞到它身边，听它的故事。
纯前端静态站（Vite + Three.js），无后台、无数据库，通过 Cloudflare Workers 静态资源配置（Workers Builds）自动构建发布。

## 功能

- 太阳 + 八大行星 + 月球 + 土星环 + 小行星带 + 点云星空，写实 NASA 风格贴图
- 行星按真实相对周期公转、按压缩后的展示速度自转，可切 暂停 / 1× / 5× / 20× / 60×
- 点击任意星球：镜头飞到它的受光侧并持续跟随（行星继续公转时镜头跟着走）
- 信息卡：中文名 + 英文名、六项真实数据、三条儿童向趣味知识
- 中文语音朗读（浏览器 `SpeechSynthesis`，零依赖、零流量；不支持的环境自动隐藏按钮）
- 桌面与手机/平板自适应：竖屏手机上信息卡变为底部抽屉
- 小屏幕上的点击容差：按视角约 1.5° 判定，远处只有几个像素的星球也点得中

## 本地开发

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 产出 dist/
npm run preview    # 本地预览构建产物
```

需要 Node `^20.19` 或 `>=22.12`（Vite 8 要求）。

## 部署（Cloudflare Workers Builds）

仓库配置：

- `wrangler.jsonc`：只声明 `assets.directory = ./dist`，没有 Worker 脚本，纯静态资源托管
- `npm run build` → `dist/`
- `npm run deploy`（本地手动）= `vite build && wrangler deploy`

在 Cloudflare Dashboard 连接本仓库时填写：

| 配置项 | 值 |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | 仓库根目录（默认） |
| Node 版本 | 22（仓库带 `.node-version`；若构建提示 Node 版本不符，在 Workers Builds 的环境变量里设置 `NODE_VERSION=22`） |

注意：`wrangler.jsonc` 里的 `name: "solar-system-3d"` 要与 Workers 项目名保持一致（或者把项目名改成一致），否则部署时会生成/对齐到另一个 Worker 名称。
推送 `main` 分支即触发构建发布；拉取请求会生成预览地址。

## 目录结构

```
index.html                 页面骨架：加载遮罩、顶部 HUD、信息卡、署名
public/textures/           行星贴图（WebP，共约 1.6MB）
src/
  main.js                  装配：渲染器、拾取、速度、语音、主循环
  style.css                全部界面样式（含响应式与手机底部抽屉）
  data/bodies.js           太阳/行星/月球的真实数据 + 视觉缩放参数 + 儿童文案
  scene/solarSystem.js     场景搭建与动画（太阳、行星、环、月球、小行星带、星空）
  controls/cameraRig.js    OrbitControls + 飞到星球 + 公转跟随
  ui/infoCard.js           信息卡渲染与朗读按钮状态
  ui/speech.js             中文朗读封装（选中文语音、防重入）
```

## 关键设计

**比例压缩。** 真实比例无法观看：太阳直径是地球的 109 倍，海王星到太阳是日地距离的 30 倍。
- 行星视觉半径按「直径比 ^ 0.42」压缩后再整体放大（地球 1.6，木星 4.42，太阳 7），保持大小顺序；
- 轨道半径手工排布为 20 / 28 / 38 / 48 / 72 / 102 / 132 / 162，内行星不挤、外行星出画可控；
- 界面保留全部真实数据，不把压缩后的比例当作真实比例呈现。

**时间尺度。**
- 公转：1× 时地球 30 秒绕太阳一圈，其余行星按真实周期比；档位 1×/5×/20×/60×。
- 自转与月球绕地：使用独立的展示速度（自转 2.5~25 秒一圈，月球 9 秒一圈），不随公转加速，保证任何档位下都看得清。
- 暂停会同时冻结公转、自转与镜头跟随的位移。

**镜头跟随。** 飞到目标后记录行星位置，每帧按行星位移整体平移相机并同步 `controls.target`，
用户仍可绕着行星旋转、缩放；望远镜飞行动画与跟随位移使用真实时间，低帧率设备镜头切换也不会变慢。

**全景取景。** 初始相机距离按视口宽高比计算，保证海王星轨道完整入画；竖屏手机横向视野窄，相机会退得更远。

## 素材与署名

- 贴图：Solar System Scope（https://www.solarsystemscope.com/textures/），CC BY 4.0，页面右下角已保留署名。
- 星空：程序化生成的点云（无贴图素材）。

## 已知边界

- 语音朗读依赖系统自带中文 TTS；个别旧浏览器没有中文语音时会用默认语音读，或自动隐藏按钮。
- 画面中的“距离 / 尺寸”是示意比例，不是真实比例；界面给出的数据均为真实天文数据。
