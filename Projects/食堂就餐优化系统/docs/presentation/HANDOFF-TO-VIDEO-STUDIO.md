# Phase 5 压轴短片派单总单（交付 `d:\项目\video-studio` · `motion-showreel` + `ffmpeg-skill`）

> 适用窗口：`d:\项目\video-studio`（使用本地 `motion-showreel` 主引擎制作，配合全局 `ffmpeg-skill` 做交付复检）
> 本文档汇总用户已拍板的需求规格、课件同源视觉规范、本地真实素材与 DOM 采集锚点，避免重复盘问和返工。

---

## 一、已确认需求规格（对应 `motion-showreel` 第 1 步，无需重复盘问）

| 项目 | 已确认规格 |
|---|---|
| **核心主题** | 天科食客 v2.0 压轴全景短片（7 镜串联：西一实景与菜单 → 两层规划与双链路架构 → 贪心 / DP / 分支定界同构步进 → 双核实跑与冻结基准 → 内存 `0 B` 尾部稳态 → 小程序 3 页浅深实拍对照 → 现场改预算真核重算落版） |
| **唯一分镜口径** | `d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\video-storyboard.md` |
| **本地工程目录** | `d:\项目\video-studio\projects\tianke-shike-v2\` |
| **最终成片交付路径** | 完成制作与验收后，将成片导出并同步拷贝至：`d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\showcase.mp4`（与 `天科食客v2.0-答辩演示.html` 同目录，供第 14 页 `<video id="showcaseVideo" src="./showcase.mp4" controls playsinline preload="metadata">` 直接播放） |
| **画幅 / 分辨率 / 帧率** | 横屏 `16:9`、`1920×1080`、恒定 `60 fps` |
| **目标时长** | `38.00 秒`（对应答辩第 14 页 `00:40` 总槽位，留出播前导入与播后接回第 15 页的缓冲） |
| **成片封装与音频** | MP4、H.264、`yuv420p`；AAC Stereo 48 kHz；整片集成响度 `−14 LUFS`（True Peak `≤ −1.0 dBTP`） |
| **口播方式** | **无口播**（现场由讲者串场衔接；第 1 镜片头与第 7 镜片尾为讲者留出语空） |
| **BGM 来源** | 接受 **AI 自主合成**（`score.mjs` / `score.tone.js`）或可商用授权 / 开源轻科技配乐；第 5 镜压低节拍突出数值落点，`36.2–37.8s` 优雅淡出让位给播后过渡语 |
| **音效来源** | **AI 合成**（交互点击声、轻微校园环境引入、柔和转场气声），与 BGM 独立分轨并在混音时优先保证点击声清楚 |
| **风格与确认节奏** | **A 模式 · 已定风格**（沿用答辩课件「浅色工程蓝图 + 极简 UI」体系）：先写 `brief.md` 并出 **本片 3 张风格帧（开场 / 记忆点 / 结尾）** 等用户确认 → 确认后制作并在 **`editor.mjs` 工作区预览** 等用户审片 → 用户确认后导出 MP4 |

---

## 二、同源视觉设计系统（对齐 `天科食客v2.0-答辩演示.html` 第 14 页放映舞台）

直接沿用 [styles.css](file:///d:/项目/cpp/Projects/食堂就餐优化系统/docs/presentation/deck-src/styles.css) 的实测 Token，保证视频在第 14 页浅色舞台内嵌播放时不突兀：

- **浅色主舞台（推荐全程主调）**
  - 画布底色：`#FFFFFF`（`--slide-bg`） / 辅助舞台灰 `#E9EEF3`（`--stage-bg`） / 卡片表面 `#F7F8FA`（`--surface`）
  - 主文字 `#0E1116`（`--ink-primary`） / 次文字 `#475467`（`--ink-secondary`）
  - 网格线 `#D5DCE4`（`--grid-line`） / 工程底格 `rgba(31, 43, 224, 0.045)`（`--graph-paper`）
- **三色工程语义**
  - 钴蓝主强调（v2 提速 / 规划路径）：`#1F2BE0`（浅底 `rgba(31, 43, 224, 0.09)`）
  - 朱红告警（v1 旧缺陷 / 剪枝 / 售罄标记）：`#D92D20`（浅底 `rgba(217, 45, 32, 0.14)`）
  - 翠绿稳态（v2 达标 / `0 B` 尾部增长）：`#0F7B4F`（浅底 `rgba(15, 123, 79, 0.12)`）
- **深色局部对照参考（仅用于局部深色弹窗或手机深色皮肤面板）**：`#0F1217` / `#171C24` / `#6B8CFF` / `#FF5A4E`
- **本机已验证可用字体（位于 `C:\Windows\Fonts\`，请本地化拷贝至 `projects/tianke-shike-v2/fonts/` 自托管）**：
  - 中文粗体/正文：`msyhbd.ttc`、`msyh.ttc`、`Dengb.ttf`
  - 数字与英文：`bahnschrift.ttf`
  - 等宽代码与指标：`CascadiaCode.ttf`

---

## 三、本地真实素材全清单（严禁虚构数字或伪造截图）

1. **成品离线答辩网页（可用于 Playwright 截取真实动态交互与真 WASM 运行态）**
   - `d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\天科食客v2.0-答辩演示.html`（3,223,083 字符，内联双版本 WASM 与西一菜单，支持 `file://` 无网运行）
2. **v1.0 与实景现成素材（`d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\assets\v1-reference\`）**
   - `logo.png`（1254×1254）
   - `canteen-chuanxiang.jpg`、`canteen-malatang.jpg`、`canteen-youpoji.jpg`（4096×3072，西一食堂实景与价目）
   - `v1-arch-light.png`、`v1-arch-dark.png`（3840×2160，1.0 架构参考图）
   - `v1-home.png`、`v1-menu.png`、`v1-algo.png`（728×1572，v1.0 小程序旧版截图）
3. **v2.0 微信开发者工具模拟器实拍（`d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\assets\v2-screenshots\`，全为 455×983 PNG）**
   - `v2-home-light.png`、`v2-home-dark.png`
   - `v2-menu-light.png`、`v2-menu-dark.png`
   - `v2-budget-light.png`、`v2-budget-dark.png`
4. **西一食堂补充实拍（备选，13 张 4096×3072 JPG）**
   - `d:\项目\cpp\Projects\食堂就餐优化系统\Resources\真实菜单\西院西一食堂菜单概览\`
5. **结构化真实数据源（仅作事实校对，不可自行篡改）**
   - `d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\video-storyboard.md`
   - `d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\algo-animation-data.json`
   - `d:\项目\cpp\Projects\食堂就餐优化系统\benchmarks\v1-baseline\v1-baseline-metrics.json`
   - `d:\项目\cpp\Projects\食堂就餐优化系统\benchmarks\v2-optimized\v2-optimized-metrics.json`

> 本地化要求：所有选用的图片与字体必须复制到 `d:\项目\video-studio\projects\tianke-shike-v2\assets\` 与 `fonts\`，渲染页面禁止引用外部网络资源。

---

## 四、7 镜分镜摘要 & 成品 HTML 采集锚点

### 1. 七镜时间轴与不可篡改字幕/证据口径

| 镜次 | 时间码 | 画面与核心动作 | 屏幕主字幕 / 小字证据口径 | 声音与转场节奏 |
|---|---|---|---|---|
| **1** | `00:00–00:04` | 西一实景和菜单照片掠过窗口招牌与价目，叠入第 01 页 `logo.png` 与项目名，最终落在菜单 | **天科食客 v2.0**<br>`今天三餐，怎么选？` | 留出讲者启动短句空间；轻柔校园环境声进场，第一拍切价目 |
| **2** | `00:04–00:09` | 用 `v1-arch-light.png` 带出双运行链路，切第 03 页两层路径，点亮从一份报价 → 单餐候选 → 全天方案的路径 | **先拼一餐，再排全天**<br>`预算、营养、供应一起算` | 沿报价连线擦入流程，以候选落位接步进 |
| **3** | `00:09–00:15` | 第 04–06 页同组 8 个西一午餐报价：依次切换「贪心选入 → DP 转移（含分桶截断）→ BnB 标记剪枝」，**必须选轨迹中确有剪枝事件的帧** | **贪心选入 → DP 转移 → 分支定界**<br>`西一菜单子集 · 同构步进` | 每种机制留一次清楚动作；剪枝消隐接双核面板 |
| **4** | `00:15–00:21` | 第 09 页断网双核 WASM 实跑的点击与返回，再接第 08 页冻结基准对照；不同画面各保留对应证据标签 | **DP 常规 36.6×｜s512 压力档 110.4×**<br>`Node WASM 冻结基准 · 同请求 v1 / v2`<br>`常规 323.917 → 8.843 ms · s512 每版 1 次` | 点击落拍触发交互音效，定格两档实测，保留标签直到切镜 |
| **5** | `00:21–00:26` | 第 10 页回溯原地弹出复用示意与 `120` 轮堆内存曲线，突出旧缓冲累积、`RawFree`、最终页数与尾部 `0 B` | **相同调用循环 10.35 → 7.73 MB**<br>`158 → 118 页 · 两版尾部增长 0 B` | **压低背景节拍**，留一个数值落点，曲线稳停后再切界面 |
| **6** | `00:26–00:34` | 第 12 页三组小程序对照（保留原图比例，版本与主题在画面下缘标明）：<br>• 首页：左 `v1-home.png`｜右 `v2-home-light.png → v2-home-dark.png`<br>• 菜单：左 `v1-menu.png`｜右 `v2-menu-light.png → v2-menu-dark.png`<br>• 预算：左 `v2-budget-light.png`｜右 `v2-budget-dark.png` | **首页 · 菜单 · 预算**<br>`版本与主题在画面下缘标明` | 每组对照独立成画、不压变形；用浅深切换衔接下一组 |
| **7** | `00:34–00:38` | 第 13 页点餐台，修改预算（如点选 `¥28`）并运行 v2 真核重算，定格实际返回的推荐与状态，在其上落片名与 Logo | **改预算，看真核重算**<br>`天科食客 v2.0` | 点击落拍，`36.2–37.8s` 音乐淡出让位给播后过渡语；**第 38 秒定格在清晰收尾画面，禁止黑屏** |

### 2. 从 `天科食客v2.0-答辩演示.html` 采集真实画面的 DOM 锚点速查

用 Playwright 加载 `file:///d:/项目/cpp/Projects/食堂就餐优化系统/docs/presentation/天科食客v2.0-答辩演示.html`（建议视口 `1920×1080`，隐藏 `.deck-controls, .deck-progress`），可直接驱动真实课件页面与 WASM 内核截图：

- **精确翻页**：`window.DeckController.goTo(index)`（0-based：03→`2`、04→`3`、05→`4`、06→`5`、08→`7`、09→`8`、10→`9`、13→`12`）
- **Slide 03（两层规划）**：`#s03LayerBtn1`（单餐候选）、`#s03LayerBtn2`（全天组合）
- **Slide 04（贪心 · 11 帧）**：`#s04ResetBtn`、`#s04NextBtn`、`#s04EndBtn`
- **Slide 05（DP · 33 帧）**：`#s05ResetBtn`、`#s05NextBtn`、`#s05QuantBtn`（直达分桶截断）、`#s05EndBtn`
- **Slide 06（分支定界 · 35 帧）**：`#s06-reset`、`#s06-next-prune`（直达真实剪枝帧，可核对 `#s06-prune-flag` 与 `#s06-pruned-count`）、`#s06-end`
- **Slide 09（双核实跑）**：`#s09-run-duel`（等待按钮恢复可用且双核耗时填充完再截图）
- **Slide 10（堆内存）**：`.s10-hot-btn[data-hot="free"]`（切换至 `platform_wasm.cpp:105 · RawFree()` 细节）
- **Slide 13（西一点餐台）**：进入页面后先等待自动基线完成（`#s13BasePrice` 含 `¥`），再点击 `.s13-budget-chip[data-budget="2800"]`（`¥28`）与 `#s13RunBtn`（等待 `#s13DiagTag` 为 `重算完成` 再定格截取）

---

## 五、Windows 环境纪律与双重验收门禁

1. **严格遵守 `d:\项目\video-studio\AGENTS.md`（Windows PowerShell 5.1）**：
   - 禁止使用 `&&`、`||` 或调用 `sh`/`bash`（不要运行 `scaffold.sh`、`setup.sh`、`build.sh`）；
   - 从 `.agents/skills/motion-showreel/assets/starter/` 复制脚手架初始化 `projects/tianke-shike-v2/`，直接用 `node .agents/skills/motion-showreel/scripts/{audio,render,preview,editor,inspect}.mjs` 驱动全流程。
2. **必须守住 `motion-showreel` + `ffmpeg-skill` 双重校验**：
   - 画面确定性：`--determinism` 与 `--text-check` 必须通过；全片中文、数字、符号（`×`、`→`、`¥`、`·`、`｜`）无缺字豆腐块；结尾定格清晰不黑屏。
   - 音频独立检查：`audio.mjs check` 通过；`−14 LUFS` 校准后峰值不削波；第 5 镜压低、第 7 镜尾淡出可辨。
   - 工作区确认后再导出：先在 `editor.mjs` 工作区让用户预览画面与音频并确认导出；导出后先跑：
     ```powershell
     node .agents/skills/motion-showreel/scripts/inspect.mjs qa projects/tianke-shike-v2/out/final.mp4 --out projects/tianke-shike-v2/qa/final --expect-size 1920x1080 --expect-fps 60 --expect-duration 38 --audio required
     ```
   - 拷贝到 `d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\showcase.mp4` 后，再按 `ffmpeg-skill` 的 `probe.py`、`check.py --content` 与 `loudness.py --measure-only` 复核最终交付文件（确认 `1920×1080`, `60 fps`, `h264`, `yuv420p`, `aac`, `~38 s`, `−14 LUFS`）。
3. **禁碰边界**：
   - 严禁修改 `d:\项目\cpp\Projects\食堂就餐优化系统\` 下的任何源码、基准、原截图、原文档或 `天科食客v2.0-答辩演示.html`，本任务仅允许向 `d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\showcase.mp4` 写入最终通过验收的成片。

---

## 六、开箱即用派单口令（直接复制发给 `video-studio` 窗口）

```text
按 d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\HANDOFF-TO-VIDEO-STUDIO.md 与 video-storyboard.md，在 d:\项目\video-studio\projects\tianke-shike-v2\ 下用 motion-showreel 制作天科食客 v2.0 38 秒 1080p60 压轴短片（无口播，AI 合成 BGM + 点击/转场音效，浅色工程蓝图 + 极简 UI 风格）。
需求已在派单总单内全部确认，请直接跳过重复盘问，严格遵守 video-studio/AGENTS.md（Windows 下不跑 sh 脚本，本地化拷贝字体和素材）：
1. 读取 HANDOFF-TO-VIDEO-STUDIO.md 与 video-storyboard.md，先写好 brief.md 并用真实素材/Playwright 采集的课件页面做出 3 张本片风格帧（开场/记忆点/结尾），发给我确认；
2. 风格帧确认后继续完成 7 镜制作与配乐混音，打开 editor.mjs 工作区预览让我审片；
3. 我确认预览通过后再导出 MP4、跑完 motion-showreel 与 ffmpeg-skill 全部技术校验，并将最终成片拷贝到 d:\项目\cpp\Projects\食堂就餐优化系统\docs\presentation\showcase.mp4。全程不要修改原项目文件夹内的 HTML 和其他任何源码或数据文件。
```
