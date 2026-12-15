# 天科食客 2.0（食堂就餐优化系统）｜项目规范

继承工作区根目录 `AGENTS.md`。本文件仅约定 2.0 周期的目录职责与开发边界；实时状态、决策和待办见 `MEMORY/` 四文件。

## 目录结构（v2.0）

项目根目录：`d:\项目\cpp\Projects\食堂就餐优化系统`

- `core/` — C++17 核心层（规划算法 Greedy / DP / BnB、营养目标与单品营养计算、菜单校验），产出 Native CLI 与 `mp_core.wasm`。
- `miniprogram/` — 微信小程序前端（TypeScript + WXML/WXSS + WASM 运行时封装）。
- `tools/` — 原生与 WASM 构建脚本、契约校验与前后端测试脚本。
- `Resources/` — 2.0 沿用的基础参考资产（`主PRD.md`、`契约/`、`设计/`、`真实菜单/`、`参考资料/`）。
- `v1-archive/` 与 `MEMORY/v1-old/` — 1.0 课设阶段交付包、过程目录、旧 `AGENTS.md` 与旧记忆档案（仅作只读历史留档，不作为 2.0 约束）。

## 工程原则

1. **单一核心边界**：所有正式规划求解、营养目标、单品营养与菜单合法性校验均由 `core/` 唯一实现；`miniprogram/` 负责交互、状态持久化和展示，不复制核心公式或推荐算法。
2. **WASM 同步构建**：修改 `core/` 后，须重编 Native 与 WASM，并将新产物同步至 `miniprogram/src/assets/wasm/mp_core.wasm`，同时更新 `miniprogram/src/utils/core-runtime.ts`（`WASM_IDENTITY`）及相关测试夹具。
3. **精简实现**：只在输入解析与跨模块边界做必要校验，不堆砌冗余兼容层；跨模块接口变更先对齐契约与测试。
4. **记忆同步**：每次结构变更、重要取舍或待办完结时，同步更新 `MEMORY/` 对应文件及 `MEMORY.md` 索引。
