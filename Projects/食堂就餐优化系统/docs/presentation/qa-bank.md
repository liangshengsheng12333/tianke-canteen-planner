# 天科食客 v2.0｜答辩问答抽屉

末页按 `Q` 打开，按 `Esc` 关闭。实现可直接保留分组和题号，默认展开专题 A 的问题列表。每题先显示直答，再展开细节与追问。下述源码定位按当前工作区，实测数字按已保存记录。

## 专题 A｜内存管理与零增长实证 · 标蓝置顶

### A1｜旧版为什么会在回溯时堆积内存，怎么查出来？

- **直答**　回溯复制路径，旧缓冲滞留到请求结束。
- **30 秒**　先查递归路径的分配所有权。基线源码的 `RecurseMealOfferSubsets` 每次返回都新建一个 `restored` 向量，复制除末项之外的内容，再覆盖 `workingItems`。旧缓冲仍由请求的 Arena 持有。新版 `core/src/planner.cpp:854` 在递归返回后直接 `Pop()`，同时把候选上限条件带到递归与外层循环。Layer-1 探针里最大观察数从 225 降至 21，重复压力的最终线性内存从 35 页降至 30 页。
- **追问**　归因依据是旧回溯源码和专项压力的对应关系。两版在该压力循环首调后都增长 0 B。这个前后对照同时包含停机修复，页数差无法拆成单独归因给弹栈的字节数。

### A2｜Arena 为什么不用逐节点 free？

- **直答**　临时对象同寿命，退出请求按块回收。
- **30 秒**　`core/src/api.cpp:18` 的 `BuildResultBlock` 为一次调用建立 `ExecContext`。候选、搜索状态和临时文本从它的 Arena 取内存。离开作用域时 `core/src/base.cpp:233` 的 `Arena::~Arena` 调用 `Arena::Reset`，遍历原始块交给 `RawFree`。结果载荷另分配给宿主，等宿主读完再通过 `core/src/api.cpp:64` 的 `mp_free` 归还。
- **追问**　`core/include/mp/base.h:152` 的 `Vec::Pop` 缩短逻辑长度，已经取得的容量可继续使用。要跨越请求生命周期的结果必须另有所有权。

### A3｜线性内存只增不减，凭什么谈零泄漏？

- **直答**　看同样请求重复之后的页容量增量。
- **30 秒**　`core/src/platform_wasm.cpp:105` 的 `RawFree` 退役块，所有活动块释放完后把分配游标复位；线性内存保留可复用页。基准同一实例依次跑营养目标 50 次、Greedy 50 次、DP s32 20 次。最终 v1 为 158 页、10,354,688 B，v2 为 118 页、7,733,248 B。DP 第 5 次至末次两版的容量增量都是 0 B。
- **追问**　0 B 是这组输入和观察窗口内的线性容量增量。少量活对象可能暂留在现有页内；内存所有权实现与重复压测需合起来看。独立 s512 阶梯峰值为 822 → 930 页，口径不同。

### A4｜RawFree 的越界下溢怎么拦？

- **直答**　先判用户指针区间，再回退读块头。
- **30 秒**　`core/src/platform_wasm.cpp:105` 的 `RawFree` 先拦空指针和未初始化状态，再要求地址至少为 `g_heapStart + kHeaderBytes`，且小于 `g_break`。通过后才调用 `HeaderOf`，检查块头的 `magic` 和 `live`，成功退役时清标记，更新活动块计数。
- **追问**　地址区间降低了头部回退越界风险，块头标记用于识别释放状态。公共 ABI 的所有权要求仍成立：宿主只归还本实例分配并且尚持有的指针，地址可能在堆复位后的新请求中复用。

### A5｜上限设 20，为什么观察值是 21？

- **直答**　第 21 项确认截断，保留仍为 20 项。
- **30 秒**　`core/src/planner.cpp:854` 的 `RecurseMealOfferSubsets` 到达合法叶节点后先计入 `observedBeforeCap`。发现已存候选达到上限，就置 `candidateCapHit` 返回，这个叶节点不会写进候选表。`EnumerateMealCandidates` 的外层也检查停机标记。压力探针中最大观察值由 225 降至 21。
- **追问**　观察值表示触发截断时至少见过多少合法候选。恰好只有 20 个时，不能仅凭表满就宣称发现过遗漏方案。

## 专题 B｜核心算法复杂度与优化

### B1｜DP 从 O(S²) 到 O(S)，具体降的是哪部分？

- **直答**　全表查找改哈希定位，比较缩到相关桶。
- **30 秒**　`core/src/planner.cpp:1918` 的 `DpExactGroupHash` 按营养总和、完整性等建组，`:2169` 起沿桶链执行 `DpExactDominates`，被淘汰的槽位可以复用。超限时由 `DpQuantBucketHash` 开放寻址定位量化桶，评分算一次再缓存。以一层展开的状态数为 S，哈希分布良好且平均桶扫描有限时，这些查找处理的期望量级接近 O(S)。
- **追问**　极端碰撞或存在大量同组不可支配状态时仍可能退化。量化后的 B 个桶还要走 `SortBucketIndices` 的 O(B log B) 堆排。状态转移本身仍要枚举前缀和当餐候选，单层辅助空间为 O(S)。

### B2｜精确支配的正确性怎么保证？近似误差多大？

- **直答**　精确支配可证，截断暂无全局误差界。
- **30 秒**　`core/src/planner.cpp:1991` 的 `DpExactDominates` 在非终端要求营养与价格完整性、营养总和、类别掩码和前缀菜品频次相同，且价格、重复等不劣、至少一项更优。同接一个后缀时，新增量相同，优势保留。超限时 `RunDpAlgorithm` 按 20 kcal、三项宏量各 50 dg 量化，保留代表并截断。常规 s32 两版均返回 `OkPartial`。
- **追问**　哈希命中还会核对精确条件。桶内近似只能解释局部替换，丢桶和截断可能损失全局方案。产物应展示 `capsHit`、`APPROXIMATE_DISCRETIZATION` 与 `searchComplete`。逐餐最低完整价见证只为已生成候选池内的预算可行性提供证据，见 `core/src/planner.cpp:2461`。

### B3｜Branch-and-Bound 怎样用上下界剪枝？

- **直答**　剩余分支最乐观仍严格更差时才剪。
- **30 秒**　`core/src/planner.cpp:2667` 的 `CanPruneForStrategy` 用已选营养加剩余餐的各项极值构造区间，到目标的最短距离给出偏差下界。最低已知价给价格下界，类别并集和最大偏好给上界。记录各策略当前最好的完整可行方案作为比较基准；`RecurseBranchAndBound` 只在所有请求策略都确认能剪时丢弃分支。
- **追问**　乐观的各维极值允许来自不同候选，这使界更宽松而仍安全。平局继续搜索。常规西一基准 v2 访问 50,000 节点并触发上限，`searchComplete=false`。

### B4｜为什么 Greedy 快，但不能保证最优？

- **直答**　局部收益最大，仍可能错过互补组合。
- **30 秒**　`core/src/planner.cpp:1439` 的 `BuildWindowGreedyMealPlans` 逐窗比较加一道菜的边际效果，之后由 `EvaluateGreedyWindowCombinations` 拼窗口代表餐。互补营养、全天预算和重复菜品把餐次耦合起来。一次局部决定可能排除更好的后续搭配。优化版常规西一组 Greedy 的中位数是 3.721 ms，结果为 `OkPartial`。
- **追问**　这一请求里 Greedy 和 BnB 首案均为 3,150 分、371 bp，且 BnB 触及节点上限。可以对比这个用例的实际表现，无法据此推导贪心在其他输入上也能得到相同方案。

### B5｜为什么只用 6–8 个真实报价做动画？

- **直答**　小子集看得懂规则，全量实跑验证结果。
- **30 秒**　[答辩规格](../specs/v2-excellence-defense-spec.md) 规定用 6–8 个西一真实报价，当前 `algo-animation-data.json` 取 8 个午餐报价。展示层按 `core/src/planner.cpp` 的 `BuildWindowGreedyMealPlans`、`RunDpAlgorithm` 和 `CanPruneForStrategy` 讲逐步选择、状态转移和乐观界，BnB 教学树按报价前缀细分。现场比较调用 `core/src/api.cpp:67` 的 `mp_plan`，跑内置全量菜单的 62 个报价。
- **追问**　可按报价 ID 回查来源。生成脚本用优化版真核核对同一夹具的终帧报价、价格、热量和偏差。真实 BnB 在非终端餐次进行界检查，动画用报价前缀展开同一判枝原理。核心接口保留结果诊断，展示层轨迹不会进入计时。

## 专题 C｜工程质量与跨端架构

### C1｜为什么 Native 和 WASM 共用一套 C++？

- **直答**　把规划、营养和校验放在同一处实现。
- **30 秒**　Native CLI 与 WASM 共用 `core/src/api.cpp:67` 的 `mp_plan` 和 `core/src/planner.cpp:4607` 的 `PlanDayEntry`。营养目标由 `core/src/nutrition.cpp:1434` 的 `ComputeNutritionTargetEntry` 处理，报价营养由 `core/src/catalog.cpp:1063` 的 `OfferNutrition` 处理，菜单指纹复用 `VerifyCatalogHash`。小程序组装请求、管理状态并显示结果。项目双端构建记录均为 0 warnings。
- **追问**　宿主时钟、内存分配与宿主接入按平台实现。半份报价声明覆写值为 200 kcal 时直接返回该值，继承菜品营养时才按比例缩放。

### C2｜怎么保证 Native 和 WASM 字节级一致？

- **直答**　同输入验输出，直接比较原始 JSON 字节。
- **30 秒**　统一入口产生相同契约信封，核心用整数表达金额和主要营养量，并规定确定性排序条件。回归向两端发送同一组输入字节，在 `tools/core/verify_wasm.mjs:264` 和 `tools/core/run_t04_regression.mjs:417` 调用 `nativeBytes.equals(wasmBytes)`，校验输出字节并记录 SHA-256。项目事实记录两条门禁各 32 项且零失败。
- **追问**　基准 JSON 的 `nativeWasmParity` 仅比较状态、首案价格与偏差、状态与节点数，见 `tools/core/benchmark_v1_v2.mjs:339`。逐字节结论限定在对应回归输入。启用真实墙钟截断时，宿主速度可以改变停机时点。

### C3｜小程序如何防止售罄冲突和跨午夜写错？

- **直答**　售罄按范围清锁，异步提交前复核日期。
- **30 秒**　`miniprogram/src/domain/store.ts:858` 的 `markSoldOut` 按业务日、餐次、窗口和菜品标记；命中本餐换菜选择才清掉该组选择锁。首页冲突按钮调用 `clearItemLock`。同文件 `:533` 的 `refreshPlan` 在异步返回边界比较请求序号、数据版本和业务日。`miniprogram/src/pages/logs/index.ts:627` 的 `canWriteToday` 也会重查当前日期。
- **追问**　已售罄的别窗同菜或不相关报价不会误清锁；显式锁冲突有手动解除路径。跨午夜用例和售罄回归见 `tools/miniprogram/test-v2-regressions.mjs:68`、`:288`，归入项目记录的 20/20 套件。

### C4｜一个离线 HTML 为什么能直接跑真 WASM？

- **直答**　把模块字节内联，浏览器本地实例化。
- **30 秒**　按 [答辩规格](../specs/v2-excellence-defense-spec.md)，两份编译产物和西一菜单随 HTML 内联。由脚本还原字节数组，提供 `env.mp_monotonic_ms` 后调用 `WebAssembly.instantiate`。调用 `mp_alloc` 写入 UTF-8 JSON，执行 `mp_plan`，读取结果载荷并释放输入与输出。现有宿主范例见 `tools/core/benchmark_v1_v2.mjs:55`、`:80`，基准产物各有 1 个导入和 9 个导出。
- **追问**　同一页里用独立实例运行两版并保持同一请求字节。投影机以 `file://`、断网、无本地服务实跑后，才可确认浏览器侧零外部请求、零控制台错误以及两实例可用。

## 数字与代码取证

- 速度、页数、探针与菜单规模来自 [冻结基线 JSON](../../benchmarks/v1-baseline/v1-baseline-metrics.json) 和 [优化版 JSON](../../benchmarks/v2-optimized/v2-optimized-metrics.json)。循环与专项采用不同套件字段。
- 构建、跨端回归及小程序套件记录取自 [项目事实](../../MEMORY/事实.md)。回溯旧实现核对 Git 基线 `6ae0761` 中 `core/src/planner.cpp` 的 `RecurseMealOfferSubsets`，当前实现核对工作区源码。
