(function () {
    'use strict';

    window.__DECK_EXTRA__ = {
        quality: {
            nativeBuild: 'MSVC /W4 0 warnings / 0 errors',
            wasmBuild: 'Zig wasm32 -Wall -Wextra 0 warnings / 0 errors',
            cppUnitTests: {
                passed: 263,
                total: 263,
                breakdown: {
                    sha256: '20/20',
                    json: '189/189',
                    core: '54/54'
                },
                label: '263/263 C++ 单测'
            },
            miniprogramSuite: {
                passed: 20,
                total: 20,
                label: '20/20 小程序'
            },
            typecheck: {
                errors: 0,
                files: 38,
                toolchain: 'wechat-devtools (TypeScript 4.1.2)',
                label: 'TS 0 errors across 38 files'
            },
            checkPages: {
                passed: 10,
                total: 10,
                label: 'check-pages 10/10'
            },
            verifyWasm: {
                passed: 32,
                total: 32,
                failed: 0,
                label: 'verify_wasm 32/32'
            },
            t04Regression: {
                passed: 32,
                total: 32,
                failures: 0,
                label: 'run_t04_regression 32/32'
            },
            defectsCleared: {
                count: 12,
                ids: ['#1', '#8', '#9', '#10', '#12', '#13', '#14', '#16', '#18', '#20.6', '#20.7', '#20.9']
            },
            wasmArtifactV1: {
                bytes: 111554,
                sha256: 'B0098453B7251C2FF39C65B3DF932E7E15975E4252A036196EBF63638A3DC5DD',
                imports: 1,
                exports: 9
            },
            wasmArtifactV2: {
                bytes: 119847,
                sha256: '43AC581DB2EA308F8003E9C981872150F52FF03848C0ACA8A481D9B51FE5A026',
                imports: 1,
                exports: 9
            },
            menuBaseline: {
                windows: 6,
                dishes: 91,
                offers: 62,
                catalogHash: 'sha256:23c0eda554226f9ecda0d4b973e57eabc697abe9e5ca34b7058fd45b30ff44ea'
            }
        },
        qaGroups: [
            {
                id: 'A',
                title: '专题 A｜内存管理与峰值稳态实证',
                badge: '重点专题',
                pinned: true,
                defaultExpanded: true,
                items: [
                    {
                        id: 'A1',
                        title: '旧版为什么会在回溯时堆积内存，怎么查出来的？',
                        direct: '旧版回溯时会复制整条路径，释放前的旧缓冲区一直滞留在请求的 Arena 中，直到请求结束才回收。',
                        thirtySec: '排查时先核对了递归路径的内存所有权。旧版源码中的 RecurseMealOfferSubsets 每次返回都会新建一个 restored 向量，复制除末项之外的内容再覆盖 workingItems，旧缓冲区仍由当次请求的 Arena 持有。新版在 core/src/planner.cpp:854 改为递归返回后直接调用 Vec::Pop() 原地弹出，同时把候选上限停机条件同步带到递归与外层循环。在 Layer-1 探针中，最大观察数从 225 降到 21，重复压力测试的最终线性内存从 35 页降到 30 页。',
                        followUp: '这项归因对应旧版回溯源码与专项压力测试的表现。两版在该压力循环首次调用后的尾段增量均为 0 B。因为新版改动同时包含候选上限停机修复，所以不把 5 页的内存差单独归因给单行弹栈的字节数。'
                    },
                    {
                        id: 'A2',
                        title: 'Arena 为什么不逐个节点调用 free？',
                        direct: '单次请求的临时对象生命周期一致，退出请求时按整块统一回收更简单且不易泄漏。',
                        thirtySec: 'core/src/api.cpp:18 的 BuildResultBlock 会为每次调用建立一个 ExecContext，候选集、搜索状态和临时文本都从它的 Arena 分配内存。函数离开作用域时，core/src/base.cpp:233 的 Arena::~Arena 调用 Arena::Reset，遍历已分配的原始块并交给 RawFree 回收。最终返回给宿主的结果载荷则单独分配，等宿主读取完毕后再通过 core/src/api.cpp:64 的 mp_free 归还。',
                        followUp: 'core/include/mp/base.h:152 的 Vec::Pop 只缩短逻辑长度，已申请的容量可以在同一次请求内原地复用；真正复位堆顶游标的是 RawFree 在活跃块计数归零时执行的统一回退。'
                    },
                    {
                        id: 'A3',
                        title: 'WASM 线性内存只增不减，为什么还能谈稳态和降峰值？',
                        direct: '实际改善体现在峰值水位下降了 25.3%，同时两版在重复调用尾段的内存增长均为 0 B。',
                        thirtySec: 'core/src/platform_wasm.cpp:105 的 RawFree 会逐块退役内存，当所有活跃块归零时把分配游标复位，已扩张的线性内存页会留给后续请求复用。120 轮稳态循环（50 次营养目标计算 + 50 次贪心 + 20 次 DP s32）实测显示：v1 峰值为 158 页（10,354,688 B / 10.35 MB），v2 降到 118 页（7,733,248 B / 7.73 MB），峰值减少 40 页（−25.3%）；在 DP 第 5 次至第 20 次调用的尾段，两版的内存增长均为 0 B。',
                        followUp: '0 B 是指定 120 轮循环中两版共有的尾段稳态特征，不属于 v2 的独占优势。在独立的 ¥50 阶梯测试中，仅 s512 档因为哈希表以空间换时间，峰值从 822 页升至 930 页（+108 页）；s32、s128、s256 三档的峰值均低于 v1。'
                    },
                    {
                        id: 'A4',
                        title: 'RawFree 如何拦截指针越界下溢？',
                        direct: '先检查用户指针是否落在合法堆地址区间内，通过后再向前偏移读取块头。',
                        thirtySec: 'core/src/platform_wasm.cpp:105 的 RawFree 会先拦截空指针和未初始化状态，再校验指针地址必须大于等于 g_heapStart + kHeaderBytes，且小于 g_break。校验通过后才调用 HeaderOf 读取块头，核对 magic 与 live 标记；退役成功时清除标记并更新活跃块计数。',
                        followUp: '地址区间校验降低了读取块头时越界下溢的风险，块头标记用于识别释放状态。不过公共 ABI 的所有权约定仍然成立：宿主只能归还本实例分配且仍持有的指针，因为同一地址在堆复位后可能被新请求复用。'
                    },
                    {
                        id: 'A5',
                        title: '候选上限设为 20，为什么观察值是 21？',
                        direct: '第 21 个合法候选用于确认触发了截断，最终保留在表中的仍然是 20 项。',
                        thirtySec: 'core/src/planner.cpp:854 的 RecurseMealOfferSubsets 到达合法叶节点后，会先累加 observedBeforeCap。如果发现已存候选数达到上限 20，就置位 candidateCapHit 并直接返回，这个第 21 项不会写入候选表；EnumerateMealCandidates 的外层循环也会同步检查停机标记。在专项验证中，最大观察值从 v1 的 225 降到了 v2 的 21。',
                        followUp: '观察值记录的是触发截断时至少发现过多少合法候选。如果合法组合本身恰好只有 20 个，不能仅凭候选表已满就断言遗漏了其他方案。'
                    }
                ]
            },
            {
                id: 'B',
                title: '专题 B｜核心算法复杂度与优化',
                badge: '算法理论',
                pinned: false,
                defaultExpanded: false,
                items: [
                    {
                        id: 'B1',
                        title: 'DP 从 O(S²) 降到 O(S)，具体优化的是哪一步？',
                        direct: '把查重时的全表线性扫描改为分离链接哈希桶链，每次只需检查命中的单个桶链，以空间换时间。',
                        thirtySec: 'core/src/planner.cpp:1918 的 DpExactGroupHash 按营养总和与完整性等特征分组，2135 行起构建至少 256 槽的分离链接桶链（heads[] 与 chainNext[]），查重时只沿命中槽链执行 DpExactDominates，并原地复用被淘汰的槽位；状态数超限时，由 2295 行的 DpQuantBucketHash 通过开放寻址线性探测定位量化桶。设单层展开的状态数为 S，在哈希分布均匀时，精确查重的期望复杂度从 O(S²) 降到 O(S)。',
                        followUp: '这是明确的以空间换时间权衡：s512 压力档的峰值内存从 822 页增加到 930 页（+108 页），换来 110.4× 的速度提升。极端哈希碰撞下仍可能退化，而且量化后的 B 个桶还需要执行 SortBucketIndices 的 O(B log B) 堆排序。'
                    },
                    {
                        id: 'B2',
                        title: '精确支配的正确性怎么保证？近似截断的误差有多大？',
                        direct: '精确支配在同等前缀条件下可保证不丢最优解，而状态截断目前没有全局误差上界。',
                        thirtySec: 'core/src/planner.cpp:1991 的 DpExactDominates 要求两个非终端状态在营养与价格完整性、营养总和、类别掩码和前缀菜品频次上完全一致，且其中一个状态在价格、重复度等指标上均不更差、至少有一项更优。它们拼接同一后缀时增量相同，优劣关系保持不变。状态数超限时，RunDpAlgorithm 按 20 kcal、三项宏量营养素各 50 dg 进行量化分桶，每桶保留代表状态并截断。在常规 s32 档位下，v1 与 v2 均返回 OkPartial。',
                        followUp: '哈希命中后仍会逐项核对精确支配条件。分桶量化只能说明桶内的局部替换，丢桶与截断仍可能遗漏全局最优解，因此返回结果会如实标出 capsHit、APPROXIMATE_DISCRETIZATION 与 searchComplete。逐餐最低完整价见证只对已生成候选池内的预算可行性负责，详见 core/src/planner.cpp:2461。'
                    },
                    {
                        id: 'B3',
                        title: '分支定界怎样利用上下界进行剪枝？',
                        direct: '只有当剩余分支在最乐观估算下仍严格差于当前最优解时，才会跳过该分支。',
                        thirtySec: 'core/src/planner.cpp:2667 的 CanPruneForStrategy 将已选餐次的营养值与剩余餐次的极值相加，构造出可达区间，再以区间到目标值的最短距离作为营养偏差下界；同时用最低已知价作为价格下界，用类别并集和最大偏好作为上界。系统会记录各策略当前已找到的最佳完整可行解作为基准，RecurseBranchAndBound 仅在所有请求策略都确认可剪枝时才跳过该子树。',
                        followUp: '计算乐观界时允许各维度极值来自不同候选，这会让上下界偏宽松，但能保证剪枝安全；遇到平局时会继续搜索。在常规西一全天基准中，v2 访问 50,000 个节点后触发上限停机，并返回 searchComplete = false。'
                    },
                    {
                        id: 'B4',
                        title: '为什么贪心算法很快，但不能保证全局最优？',
                        direct: '贪心只看每一步的局部边际收益，容易错过需要跨餐次或跨菜品互补的组合。',
                        thirtySec: 'core/src/planner.cpp:1439 的 BuildWindowGreedyMealPlans 逐个窗口比较增加一道菜后的边际收益，再由 EvaluateGreedyWindowCombinations 拼接各窗口的代表餐。但营养互补、全天总预算和重复菜品限制会把多道菜与多餐耦合在一起。在西一午餐 8 报价教学子集中，贪心停在热干面加大份小馄饨（¥16 / 6,272 bp），错过了 ¥17 / 5,932 bp 的最优组合 c18；在常规全天基准测试中，贪心算法的冻结中位耗时为 3.721 ms。',
                        followUp: 'DP 与贪心的适用场景互补：预算较宽裕时（如 ¥45、¥50），DP 可以利用预算余量换取更低的营养偏差（¥45 条件下，DP s256 为 172 bp，贪心为 371 bp）；预算极紧时，贪心更容易稳步凑出热量占比更高的三餐。'
                    },
                    {
                        id: 'B5',
                        title: '为什么算法演示只用了 8 个真实报价？',
                        direct: '8 个报价的小子集便于逐步看清算法决策差异，全量 62 个报价则在性能测试和沙盒中实际运行验证。',
                        thirtySec: '教学子集 algo-animation-data.json 选取了西一午餐的 8 个真实报价（预算 ¥18，午餐参考目标 1,053 kcal），按 core/src/planner.cpp 中的贪心扩选、256 槽桶链查重和乐观下界剪枝逐步拆解。第 9 页的双核实测与第 13 页的三餐沙盒则直接调用 core/src/api.cpp:67 的 mp_plan，使用内置的全量西一 6 窗口 62 个报价实时运行。',
                        followUp: '单餐教学子集与全天三餐规划的统计口径保持独立：前者用来展示三种算法在同一问题上的分歧，后者用来检验全量数据下的真实耗时、内存水位与多约束重算。'
                    },
                    {
                        id: 'B6',
                        title: '为什么低预算（≤ ¥31）时 DP 会退回 ¥6 三杯豆浆？小程序端会自动切贪心兜底吗？',
                        direct: '低预算下，DP 截断保留的高营养前缀全部超支，因而回退到预算见证解；小程序不会静默切换算法，默认就是贪心，选 DP 时原样透传近似状态。',
                        thirtySec: 'core/src/planner.cpp 中的 DP 状态截断按营养启发式优先保留前 S 个前缀状态。当全天预算降到 ¥31 及以下（或 s32 窄上限遇到 ¥35 预算）时，保留下来的前缀组合在加上后续餐次后全部超支，算法只好回退到预算见证解，即三餐各选 1 杯 2 元的五谷杂粮豆浆（总计 ¥6.00 / 8,460 bp）。小程序端没有按返回结果自动切贪心的兜底逻辑：miniprogram/src/domain/types.ts:79 默认算法本身就是 greedy，154 行明确禁止按响应静默降级重试；当用户选用 dp 时，miniprogram/src/domain/plan.ts:389 将三餐上限设为 maxDpStates = 256，并在 928–950 行原样透传 OkPartial 与 APPROXIMATE_DISCRETIZATION 标记。',
                        followUp: '这体现了算法选型边界与结果透明性：预算充裕时（¥45 / ¥50），DP s256 的偏差为 172 bp / 118 bp，明显优于贪心的 371 bp；预算极紧时（≤ ¥31），更适合选贪心（¥30 可得到 ¥29.00 / 85.2% 热量达成 / 1,382 bp）。第 13 页三餐沙盒触发见证解时会弹出「低预算提示」，由用户主动点击「切换贪心对照」查看差异。'
                    }
                ]
            },
            {
                id: 'C',
                title: '专题 C｜工程质量与跨端架构',
                badge: '跨端质量',
                pinned: false,
                defaultExpanded: false,
                items: [
                    {
                        id: 'C1',
                        title: '为什么桌面端 Native 与小程序 WASM 共用一套 C++ 代码？',
                        direct: '把规划、营养计算和菜单校验集中在同一份核心源码里，避免两端规则不一致。',
                        thirtySec: 'Native CLI 与 WASM 共用 core/src/api.cpp:67 的 mp_plan 和 core/src/planner.cpp:4607 的 PlanDayEntry。营养目标由 core/src/nutrition.cpp:1434 的 ComputeNutritionTargetEntry 计算，报价营养由 core/src/catalog.cpp:1063 的 OfferNutrition 处理，菜单指纹统一调用 VerifyCatalogHash。小程序端只负责组装请求、管理页面状态和渲染结果。双端编译构建均为 0 warnings。',
                        followUp: '宿主时钟、内存分配和接入胶水代码按平台分别实现。对于半份报价，如果显式声明了 200 kcal 覆写值就直接返回原值，未声明覆写值时才按比例缩放菜品营养。'
                    },
                    {
                        id: 'C2',
                        title: '怎么保证 Native 和 WASM 的计算结果字节级一致？',
                        direct: '给两端输入完全相同的字节流，直接比对返回的原始 JSON 字节与哈希。',
                        thirtySec: '双端通过统一入口生成相同的 JSON 协议信封，核心内部全部使用整数表示金额和主要营养量，并规定了确定性的排序规则。回归脚本会向两端发送同一组输入，在 tools/core/verify_wasm.mjs:264 和 tools/core/run_t04_regression.mjs:417 中调用 nativeBytes.equals(wasmBytes) 逐字节比对输出，并核对 SHA-256。两条门禁测试均为 32/32 通过。',
                        followUp: '性能基准 JSON 中的 nativeWasmParity 字段还会进一步核对状态、首选方案价格、营养偏差、评估状态数与节点数，见 tools/core/benchmark_v1_v2.mjs:339。逐字节一致的结论适用于对应回归输入；如果启用基于真实墙钟的时间截断，不同宿主的运行速度会影响停机时点。'
                    },
                    {
                        id: 'C3',
                        title: '小程序如何防止售罄锁冲突和跨午夜写错记录？',
                        direct: '标记售罄时按餐次和窗口精准清理对应锁，异步写回前重新核对业务日期和版本号。',
                        thirtySec: 'miniprogram/src/domain/store.ts:858 的 markSoldOut 会按业务日、餐次、窗口和菜品范围记录售罄，仅在命中本餐已选菜品时清除该组选择锁；页面上的冲突按钮则调用 clearItemLock 手动解锁。同一文件 533 行的 refreshPlan 在异步返回时会比对请求序号、数据版本与当前业务日，miniprogram/src/pages/logs/index.ts:627 的 canWriteToday 在写入前也会再次复核当天日期。',
                        followUp: '这样既不会误清其他窗口同名菜或不相关报价的锁定，也给显式锁冲突保留了手动解除入口。跨午夜用例与售罄回归测试位于 tools/miniprogram/test-v2-regressions.mjs:68 和 288 行，均包含在 20/20 小程序回归套件中。'
                    },
                    {
                        id: 'C4',
                        title: '一个离线 HTML 文件为什么能直接运行真正的 WASM 内核？',
                        direct: '页面内联了两版编译好的 WASM 二进制和菜单数据，通过本地 Blob Worker 实例化运行。',
                        thirtySec: '两份编译产物（v1 为 111,554 B，v2 为 119,847 B）以及西一食堂完整菜单都内联在单文件 HTML 中。页面运行时将其解码为 Uint8Array，通过离线 Blob Web Worker 顺序实例化，注入 env.mp_monotonic_ms 时钟接口，并调用 mp_alloc、mp_plan、mp_free 完成本地计算；如果当前浏览器环境不支持 Worker，会自动回退到主线程运行并明确标注执行模式。',
                        followUp: '整个过程没有外部网络请求。v1 与 v2 在同一页面中使用各自独立的实例，并严格串行运行以避免 CPU 争抢，在断网环境下直接以 file:// 打开即可随时复验。'
                    }
                ]
            }
        ]
    };
})();
