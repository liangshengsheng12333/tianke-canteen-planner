# Phase 4 网页制作交接总单（Frontend Slides 备料就绪包）

> 更新：2026-12-06 Asia/Shanghai · 前置数据工程与文稿素材已由双路 Codex 生成，并经 `node docs/presentation/verify-deck-data.mjs` 独立实测通过（exit 0）。

---

## 一、已就绪资产全清单（位于 `docs/presentation/`）

### 1. 离线数据包与验收脚本（真核心 + 实测对比 + 同构动画）
| 文件 | 大小 | 用途说明 |
|---|---:|---|
| `deck-data.json` | 1,346,807 B | 完整离线 JSON 数据源（双 WASM Base64 + 基准对照 + 西一菜单 + 请求夹具 + 算法动画 + 素材清单） |
| `deck-data.js` | 957,916 B | `window.__DECK_DATA__ = ...;` 脚本格式，可直接 `<script>` 内联进单文件离线 HTML，规避 `file://` CORS 限制 |
| `algo-animation-data.json` | 183,338 B | 8 个西一真实午餐报价、28 个合法候选下的 Greedy（11 帧）/ DP（33 帧，378 vs 1 查桶）/ BnB（35 帧，3 处剪枝）逐帧轨迹，已由真 `mp_core_v2.wasm` 核验一致 |
| `build-deck-data.mjs` | 31,000 B | 数据打包脚本，数据/菜单若后续微调可一键重生成 |
| `verify-deck-data.mjs` | 19,266 B | 独立验收脚本：解包 Base64 双 WASM、实跑三算法/三缺陷探针、校验动画落点与全部素材完整性 |

### 2. 答辩内容文稿（60/20/20 评分表对齐）
| 文件 | 用途说明 |
|---|---|
| `deck-outline.md` | **总—分—总 · 15 页演说型低密度 16:9 课件蓝图**（09:45 讲完留 00:15，规范学术封面 + 前置升级总览 + 3 独立算法动画 + 3 枚可点真 WASM 探针 + 3 Tab 小程序对照 + 压轴视频 + 首尾呼应） |
| `defense-script-10min.md` | **10 分钟逐字串讲稿**（约 1,850 字，与 01–15 页严格对齐，`00:00–09:45` 时间戳、翻页与短片串场） |
| `qa-bank.md` | **14 题评委追问挡枪题库**（“内存泄漏”标蓝专题置顶 + 算法 + 跨端架构，含短答/30 秒展开/追问防线，供第 15 页 `Q` 键抽屉渲染） |
| `video-storyboard.md` | **Phase 5 · `showcase.mp4`（38 秒 7 镜）压轴短片分镜**（对应第 14 页外链播放，已绑定 6 张 v2 实拍图与 2 张 v1 对照图） |

### 3. 视觉素材目录（`docs/presentation/assets/`）
- **已内置 9 份 v1.0 与实景资产（`assets/v1-reference/`，与归档原件逐字节一致）**：
  - `logo.png`（小程序头像 Logo，可用于风格预览与封面品牌角标）
  - `canteen-chuanxiang.jpg`、`canteen-malatang.jpg`、`canteen-youpoji.jpg`（西一食堂实拍场景）
  - `v1-home.png`、`v1-menu.png`、`v1-algo.png`（v1.0 小程序截图，供“改版前后对照”左侧槽位）
  - `v1-arch-light.png`、`v1-arch-dark.png`（1.0 架构图参考）
- **已内置 6 张 v2.0 微信开发者工具模拟器实拍截图（`assets/v2-screenshots/`，455×983 PNG，2026-12-06 由 `capture-v2-screenshots.mjs` 实跑 DP 方案自动截取）**：
  - `v2-home-light.png`（134,768 B，`tk-light`） / `v2-home-dark.png`（142,934 B，`tk-dark`）
  - `v2-menu-light.png`（137,004 B，`tk-light`） / `v2-menu-dark.png`（152,579 B，`tk-dark`）
  - `v2-budget-light.png`（138,156 B，`tk-light`） / `v2-budget-dark.png`（147,623 B，`tk-dark`）
  - 6 张截图与 `assets/v1-reference/*` 均已就绪，可直接嵌入第 12 页「小程序稳态修复与三页双模式对照」与 Phase 5 压轴短片 `showcase.mp4`。

---

## 二、`window.__DECK_DATA__` 实际字段结构（制作 HTML 时按此准确读取）

- `schema`: 版本与元信息
- `wasm.v1` / `wasm.v2`: `{ bytes, sha256, base64, imports, exports }`
  - `v1`: `111554` B，SHA-256 `b0098453...`
  - `v2`: `119847` B，SHA-256 `43ac581d...`
  - 运行时仅需解码 Base64 为 `Uint8Array`，调用 `WebAssembly.instantiate(bytes, { env: { mp_monotonic_ms: () => performance.now() } })`，完全脱离网络与服务端。
- `metricsComparison`:
  - `v1` / `v2`: 完整冻结基准 JSON
  - `dpLadder`: `s32`（313.244 → 8.571 ms）、`s128`（1810.021 → 29.223 ms）、`s256`（5063.375 → 63.747 ms）、`s512`（15835.642 → 143.494 ms，峰值 822 → 930 页，加速 `36.5× / 61.9× / 79.4× / 110.4×`）
  - `algorithms`: `greedy` / `dp`（常规西一 `323.917 → 8.843 ms`，`36.6×`）/ `branchAndBound`
  - `heapStability`: 指定循环终值 `158 页 / 10,354,688 B → 118 页 / 7,733,248 B`，两版尾部增长均为 `0 B`
  - `defectProbes`: `#2` 候选上限 `225 → 21`、`#5` 篡改哈希拦截 `INVALID_INPUT`、`#6` 半份覆写 `100 → 200 kcal`
- `west1Catalog`: 内置西一完整菜单（`6 窗口 / 91 菜品 / 62 报价`）
- `sampleRequests`: `{ standardThreeMeals, nutritionTarget, dpS4000, defectProbes }`
- `algoAnimation`: 8 报价同构步进轨迹（Greedy ¥16 / 922 kcal vs DP & BnB ¥17 / 1,049 kcal）
- `referenceAssets`: `assets/v1-reference/*` 清单

> 注：工程门禁汇总指标（MSVC `/W4` 与 Zig WASM 双端 `0 warnings`、C++ `263/263`、小程序 `20/20`、`wechat-devtools TS 4.1.2: 0 errors across 38 files`）取自 `MEMORY/事实.md`；隐藏 Q&A 抽屉条目取自 `docs/presentation/qa-bank.md`，生成单文件 HTML 时直接内嵌进页面数据即可。

---

## 三、进入 `frontend-slides` 制作阶段时的硬性约束

1. **严格按 `frontend-slides` 流程走**：
   - 先用 `logo.png` 与本项目真实标题走 **Phase 2 视觉选型**：生成 3 张截然不同的动态封面预览（`.frontend-slides/slide-previews/style-{a,b,c}.html`）让用户肉眼挑选后再生成整套 **15 页**课件。
2. **教室公用机真离线 2 文件交付架构 & 默认主题**：
   - 课件主体为单个完全离线自足 `.html`（如 `docs/presentation/天科食客v2.0-答辩演示.html`）：所有 CSS/JS、Base64 `v1/v2 WASM`、`west1Catalog` 与使用到的图片均以内联形式打进该 `.html`，确保拷贝到教室电脑断网 `file://` 打开零外部请求、零控制台报错；
   - 第 14 页压轴高潮通过同目录相对路径 `<video src="./showcase.mp4" controls playsinline preload="metadata">` 外链播放（去教室拷贝含 HTML + `showcase.mp4` 的 2 文件文件夹；未合成成片前显示预告占位卡）；
   - **默认浅色高对比主题**（适配教室明亮投影），右上角提供一键切换深色模式；字体栈以离线本地可用高颜值中文/等宽字体兜底。
3. **关键交互与极简纯净讲者控件**：
   - 方向键 / Space 翻页，`E` 进入行内文字编辑，`Q` 在非编辑焦点时开关第 15 页隐藏 Q&A 抽屉，`Esc` 关闭抽屉，右上角明暗切换（**不加倒计时器**）；
   - 第 11 页保留默认冻结对照卡 + **3 枚可点真 WASM 缺陷探针按钮**（`#2` / `#5` / `#6`）；
   - 第 12 页采用 **3 Tab**：首页 / 菜单做 `v1 vs v2`（可切浅/深色），预算页做 `v2 浅色 vs v2 深色` 并排展示。
4. **必须实测验收**：
   - 生成后通过真实浏览器在 `file://` 下打开，核实：15 页 `1920×1080` 无裁剪溢出、第 04–06 页三算法独立步进动画、第 09 页双核 WASM 同台对比实跑、第 11 页 3 枚探针实跑、第 12 页 3 Tab 截图渲染、第 13 页西一透视台改预算重算、第 14 页 `<video src="./showcase.mp4">` 占位/播放切换、第 15 页 `Q` 抽屉与明暗切换均正常工作。

---

## 四、开箱即用启动口令（准备做网页时直接发给新窗口或本会话）

> 「请使用 `/frontend-slides` 技能，读取 `d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\HANDOFF-TO-FRONTEND-SLIDES.md`、`deck-outline.md` 和 `qa-bank.md`，并纳入 `assets/v1-reference/*` 与 `assets/v2-screenshots/*` 的 6 张实拍双模式截图。我们已经完成**总—分—总 · 演说型低密度 · 15 页（09:45）**定稿蓝图和真实数据包备料（默认浅色高对比+切深色、极简控件无计时器、第 14 页外链 `./showcase.mp4`），请跳过 Phase 1 盘问直接进入 **Phase 2 风格探索**，嵌入 `assets/v1-reference/logo.png` 为我生成 3 张不同风格的动态封面样张供挑选！」
