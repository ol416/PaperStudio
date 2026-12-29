# PaperStudio 回归测试

这些测试只用于开发验证，不参与应用的静态部署。index.html 仍直接加载 static/ 中的运行时资源，不需要打包，也没有向生产代码加入测试后门。

## 环境与安装

- Node.js 20 或更高版本（使用内置 node:test 和 node:assert）。
- 本机已安装 Chrome 或 Edge。playwright-core 不下载浏览器，默认查找 Windows / macOS / Linux 常见路径。
- 可用环境变量 PAPERSTUDIO_BROWSER（或 BROWSER_PATH）指定 Chromium 系浏览器的可执行文件。

    npm ci --ignore-scripts
    # 如果只安装测试依赖且不写系统 npm 缓存：
    npm install --ignore-scripts --cache .npm-cache

node_modules/、.npm-cache/、tests/.artifacts/ 已在 .gitignore 中忽略。浏览器测试的临时 Chromium 配置目录位于 tests/.artifacts/tmp，由测试结束后清理。

## 执行命令

    # 修改 JavaScript 后先做语法检查
    node --check static/pure-logic.js
    node --check static/app.js

    # 项目检查：两处语法、模板清单/资源与 templates/*.paper 基础结构
    npm run check

    # 纯逻辑：Node VM 加载 static/app.js 的 App/Utils，并直接测试 static/pure-logic.js；不启动浏览器
    npm run test:unit

    # 核心流程：保存加载、撤销重做、CSV/批量实例隔离
    npm run test:core
    npm run test:batch

    # 本地恢复：草稿写入失败/重试、损坏草稿、图片失败提示、数据集缺失、加载回滚
    npm run test:recovery

    # 交互：输出进度/取消/重试、快速切页、标签切换、加载互斥与状态同步
    npm run test:interaction

    # 输出：PNG/SVG/PDF/打印的尺寸、页数、内容范围与状态恢复
    npm run test:output

    # 全部浏览器回归，或连同单元测试一起执行
    npm run test:browser
    npm test

    # 性能：固定种子的 100/1000/10000 行浏览器基准（写 tests/.artifacts/performance/latest.json）
    npm run test:performance
    # 定位热点时输出函数级累计耗时（会放大耗时，仅用于定位；测量口径与前后对比见 tests/performance/README.md）
    node tests/performance/run.js --profile --sizes 10000 --repeats 2 --warmups 1

失败时 Node 会给出测试名、断言行号与期望/实际值。可单独运行某个用例：

    node --test --test-isolation=none --test-name-pattern "草稿写入失败" tests/browser/recovery.test.js

脚本显式使用 --test-isolation=none，避免测试运行器再派生子 Node 进程；每个浏览器用例的可隔离性来自独立的 Playwright BrowserContext，不是共享页面或共享 IndexedDB。

当前在 Chrome 159 + Windows 实测：`npm test` 共 78 项全部通过（40 项单元：原有 35 项 + 4 项交互状态/进度单测 + 1 项取消后恢复失败单测；38 项浏览器回归：25 项 P1/P2 + 11 项 P3 交互 + 2 项 P3 恢复入口；约 53 秒），`npm run check` 通过；`npm run test:performance` 的 100/1000/10000 行基线与固定 3 页导出均可完成。在禁止派生浏览器的受限沙箱中，不启动浏览器的 `npm run check` 与 `npm run test:unit` 仍可独立运行。

## 目录

| 路径 | 用途 |
| --- | --- |
| static/pure-logic.js | 浏览器与 Node 共用的无依赖纯逻辑：`buildVirtualPageMap`/`resolveVirtualPage`、`mergeInstanceObjects`、`getProjectLoadError`/`collectProjectStructureIssues`、`computePaperPixelSize`/`computeScaledPixelSize`、`computeTaskProgress`、`normalizeSnapshotForCompare` 等；不读 DOM/App、不修改输入。 |
| scripts/check-project.js | 只读开发检查：`static/app.js` 语法、模板清单 id/name/thumbnail/可选 url、资源存在性与相对路径、`templates/*.paper` 的 JSON/对象/batch/previewData 基础结构；结构规则委托 `static/pure-logic.js`；不重写模板。 |
| tests/unit/pure-logic.test.js | 直接 `require` 共享纯逻辑，覆盖每个提取函数的正常/空/边界/旧格式兼容/不修改输入；实例覆盖和条码相关浏览器不变量另有测试。 |
| tests/browser/performance-invariants.test.js | 覆盖统计缓存的新增/清除失效与模板隔离；绑定条码同配置去重及换行/配置/重载后重绘；实例协调缓存随数据重载、身份字段、虚拟份数与 reset 失效重建。 |
| tests/performance/run.js、tests/performance/README.md | 固定种子浏览器性能基线入口与可选剖析；README 记录环境、口径、优化前后数据、实测瓶颈和缓存失效条件。 |
| tests/unit/project-check.test.js | 检查脚本的 node:test 覆盖：正常清单与空白纸模板、重复 id、缺失 id/name、缺失缩略图/.paper、JSON 损坏、合法旧项目、非法路径、语法错误、结构异常与 CLI 返回码。 |
| tests/unit/core-logic.test.js | 用 VM 加载真实的 static/app.js 纯逻辑：单位换算、数据集校验/工作簿、实例解析、共享内容作用域、份数展开。 |
| tests/unit/draft-data-recovery.test.js | 草稿写入失败/读取失败、恢复后落盘，以及缺失本地数据集的同步状态保留（不启动浏览器）。 |
| tests/unit/recovery-export-logic.test.js | 预检占位/字体收集、历史备份恢复、活对象 ID 同步、导出页循环成功/失败/缺失数据源的状态恢复，以及取消后的画布恢复失败不能被取消标记掩盖、恢复失败元数据 `outputRestoreFailed/restoreFailed` 与 `retryRestore` 重试入口（桩对象）。 |
| tests/unit/interaction-state.test.js | `computeTaskProgress` 的实际完成量/边界/无虚假百分比；输出任务 `idle/running/cancelling/completed/failed/cancelled`、重复启动拦截、取消幂等、阶段切换不覆盖取消提示、提交阶段拒绝取消、失败文案阶段/页数，以及恢复失败时不得出现“当前设计已保留”的提示文案。 |
| tests/browser/core.test.js | 真实浏览器 + Fabric + IndexedDB：项目保存/重开、旧项目兼容、坏文件保护、撤销/重做与新分支截断。 |
| tests/browser/batch.test.js | CSV 字段绑定、切页刷新、每页独立修改与返回保留、模板/实例隔离、共享来源/引用隔离。 |
| tests/browser/recovery.test.js | 草稿写入失败与状态条重试入口（重试失败保留工作、成功后落盘并清理状态）、草稿无法恢复、绑定图片失败提示与重新选择图片、本地数据集缺失/重试/改绑、对象恢复中途失败/超时/字体的回滚与重试，以及数据源读取/内部渲染迟到时的生命周期隔离与未保存标记恢复。 |
| tests/browser/interaction.test.js | 使用可控门控和测试替身覆盖 P3 交互：输出真实页数进度与取消恢复、运行中重复点击与失败重试当前画布、快速连续切页、连续标签设计/预览切换、项目加载期间重复打开被拒及失败后工具栏恢复/提示清理、数据源不可用禁用输出并说明原因、连续撤销/重做、打印生成取消及提交阶段关闭取消入口；另覆盖文件读取阶段 A/B 并发打开互斥（被拒文件不读取、不覆盖）、恢复画布阶段接受取消后不下载且任务为 `cancelled`、恢复画布失败的真实提示与“重试恢复画布”再次失败/成功清理提示并可继续导出。 |
| tests/browser/output.test.js | 120×80 mm 横向混合设计、80×120 mm 纵向设计和 A4 标签排版，检查 PNG/SVG/PDF/打印输出及导出前后状态；直接比较画布截图与导出 PNG 的归一化像素并含错误背景负对照。 |
| tests/fixtures/customers.csv | 3 行数据，含份数字段。 |
| tests/fixtures/labels-5rows.csv | 5 行数据，验证 2×2 标签分两页。 |
| tests/fixtures/legacy-minimal.paper | 缺少缩略图、数据源、批量数据、部分设置字段的旧项目。 |
| tests/fixtures/invalid-object.paper | 含 Fabric 无法恢复的对象类型的无效项目。 |
| tests/helpers/static-server.js | 无缓存静态服务器，npm run serve 默认 http://127.0.0.1:8000/；测试内用随机端口。 |
| tests/helpers/browser.js | 只读定位本机浏览器、启动无头 Chromium、创建临时 Context、加载应用与测试桥。 |
| tests/helpers/test-bridge.js | 仅测试页面加载的操作桥：构造固定纸张、注入 CSV 文本、创建混合设计/标签排版；不会进入生产页面。 |
| tests/helpers/project-normalize.js | 比较工程文件时去掉 timestamp、thumbnail、draftSessionId、templateRevision、派生 previewData 等非业务字段，忽略 group/table 子对象临时 ID 并投影业务字段。 |
| tests/helpers/downloads.js | 读取浏览器下载，解析 PNG IHDR、PDF 页数/MediaBox、SVG 根尺寸与 viewBox。 |

## 覆盖范围

### 任务一：保存、历史、批量

- 通过保存入口 App.io.saveProject() 获取真实下载文件，修改当前画布后用 App.io.loadProject(file) 重开。
- 标准项目包含中文字、图形、旋转图形、条码、两行两列表格、局部加粗/斜体/颜色/字距/透明度/前后缀，以及文字与表格单元格的变量绑定。比较时忽略缩略图和时间戳，核对纸张、设置、对象业务字段、绑定与表格解析。
- 撤销/重做从空白历史基线开始，覆盖创建、修改、删除；撤销后新增图形会截断旧重做分支。新增文字后属性面板把缺省前后缀规范化为空字符串，不应产生一步无变化的空撤销。
- 批量的普通编辑进入模板，只有开启“仅本页例外”后的修改进入 instances[].overrides。用例验证第 1、2 页各自的位置/颜色覆盖在来回切页后仍存在，模板和第 3 页不受影响。
- 共享来源 syncMode=share 与引用 syncMode=ref 的内容按实例隔离；共享模式属于可提升到模板的设计属性。例外改写来源后，同实例引用的可见 text 与 compute() 计算值同步更新，其他实例仍解析为模板默认，模板来源不变。
- CSV 的 3 行对应 3 页；启用份数字段（2/1/3）后按现有规则展开为 6 页，异常/空值回退一份的规则另有单元测试。

### 任务二：本地恢复与失败处理

- 草稿：把 idbKeyval.set 对 paperstudio:draft:v1 的调用替换为抛出 QuotaExceededError。检查失败提示/持久状态条、hasPending 保持为真、lastSavedAt 不更新、待保存草稿未写入半成品、重复错误合并提示、画布仍可编辑，且 saveProject() 仍能导出包含最新修改的文件。恢复原写入函数后再次保存应清空错误并真正落盘。
- 损坏草稿：写入类型无法恢复的草稿并恢复，期望失败提示包含“草稿恢复失败，当前设计已保留”，画布、历史锁、加载遮罩恢复，原草稿内容/会话 ID/列表不被改写。随后放回正常草稿可成功恢复。
- 本地数据集缺失：项目保存本地数据集 ID、可选的当前页渲染快照 previewData 与单页覆盖，删除该记录后重开。检查 isUnavailable、保留的 datasetId/名称、旧数据行的画布预览、字段绑定和实例覆盖；只改颜色的单页例外不能把数据驱动的当前值误存成手写内容覆盖。缺失期间可继续添加图形；再次保存仍写出原引用；重试失败保持不可用；用同 ID 重建数据集后重试，绑定刷新为新数据的“赵六”、导航显示 2 页、位置/颜色覆盖仍生效。另一个用例验证下拉选中不同的本地数据集重新关联。
- 项目加载：先做结构、Fabric 对象/嵌套组合、图片、内置字体预检，再备份当前快照与历史栈。用例分别模拟加载中途对象恢复抛错、Fabric 异步回调超时后迟到、内置字体预检失败，以及无效/非 JSON 文件。要求原设计/纸张/数据/历史不变、遮罩关闭、锁释放，并在撤掉故障后重试同一份正常项目成功。
- 加载生命周期与未保存标记：分别用门控把 App.localData.load 的返回拖到超时回滚之后，以及把数据源内部的 renderPage 拖到超时之后。验证迟到操作不再写入画布、纸张、数据源、导航/提示，也不覆盖历史锁定、渲染标志和 hasUnsavedChanges；loadLocalDataset/loadFromHandle/renderPage、batch.activatePage/loadInstance/_hydrateCanvas 与标签预览均传递加载令牌守卫。另验证原始 hasUnsavedChanges=true 回滚后仍为 true，原始 false 回滚后仍为 false。

### 任务三：输出一致性

- 标准混合设计（120×80 mm 横向）：中文“出库单 Stock 2026”、英文数字、旋转 15° 的半透明图形、static/rotate.png 位图、矢量条码、带边框的表格、姓名/编号/城市多条数据绑定，3 行数据输出 3 页。
- PNG 2×：按 mm / 25.4 × 96 × 2 计算期望像素，允许 canvas 尺寸取整导致的最多 1 px 误差（断言容差 1.01）。三页内容不同。
- SVG：width 120mm、height 80mm，viewBox 为 0 0 453.54 302.36（120/80 × MM_TO_PX，容差 0.02）；每页只出现当前行的姓名/编号，包含文字、图片、矩形边框。连续第二次导出应与第一次逐字节一致。
- PDF：检查 %PDF-、/Type /Page 页数、每个 /MediaBox 的 pt→mm 尺寸（容差 0.1 mm）与文件非空。
- 打印：只把 iframe 的 contentWindow.print 替换为计数桩，不触发系统打印对话框；检查 @page size、每个物理页 div 的 mm 尺寸/隐藏溢出、内嵌 SVG viewBox、三页各自的数据行、位图数量。
- 纵向 80×120 mm：PNG/SVG/PDF 尺寸验证；分别以 0.5 倍和 1.8 倍缩放导出 PNG，比较字节一致、尺寸一致，并检查导出后 state.zoom、viewportTransform、滚动/选区恢复。
- A4 纵向标签：50×25 mm、2 列 2 行、间距 4 mm、页边距 15 mm、开启裁切标记；5 条数据排成 2 个物理页。验证 PNG 尺寸约 794×1123 px（容差 1.01）、SVG 210mm×297mm 与 viewBox、每页恰好 8 条裁切 line（防止重复绘制）。第一个标签单独改红色强调条并把姓名改为“张三VIP”，导出 SVG 第一页应出现该颜色/文字且仅第一页出现，第二页仍为模板绿色和“钱七”。
- 标签从设计态导出后应回到设计态（3 个设计对象），从预览态导出后应回到原预览页、选中标签、缩放和滚动。
- 输出中途失败：把 _getExportCanvas 第 2 次调用替换为抛错，PNG 不产生半批下载，加载遮罩和采集缓冲清理，原第 2 页、选中文本、缩放/视口恢复；撤掉故障后 SVG 3 页正常导出。
- 直接视觉比较：将实际 DOM 中的 Fabric 画布下层截图与通过导出入口得到的 PNG 归一化到 300×200 后比较 RGBA。正确导出要求平均通道绝对误差小于 8/255、明显差异像素比例小于 18%、强差异像素小于 7%；把实时背景改成绿色后导出的负对照要求平均误差大于 30 且强差异像素大于 30%。实测正确样本 MAE≈3、错误背景 MAE≈85。产物保存为 tests/.artifacts/output/visual-live-canvas.png、visual-export.png、visual-negative-background.png。

### P3-1 长时间操作反馈

- 批量 SVG/PDF/PNG/打印通过 `App.ui.showLoading` 复用现有遮罩：确定总量时显示 `已处理 X / Y 页` 与 `aria-valuenow`，来自实际完成页数；准备/保存/数据加载阶段只显示当前状态，未知总量不显示虚假百分比。
- 使用测试门控把 `captureCurrentCanvas` 或 `_getExportCanvas` 停在第二页：检查运行中进度文案、取消按钮可见、输出按钮禁用及原因；点击取消后状态进入 `cancelling`、文案变为“正在取消输出...”且取消按钮隐藏，释放门控后任务为 `cancelled`，只完成取消前页数，不产生任何下载。
- 取消后恢复原数据页、活动实例、选中对象、缩放、viewportTransform、滚动位置和未保存标记；遮罩、进度、取消处理器、打印历史采集缓冲清理；随后仍可新增内容、保存和重新导出。
- 失败时输出持久错误条包含失败阶段（如 `第 2 / 3 页`）与“当前设计已保留”，按钮“重试导出”读取当前画布（含失败后新增的内容）重新执行，成功后清理错误条；重复点击运行中的输出只得到提示且不额外生成页面。
- 打印内容生成期间取消会移除临时 iframe、不调用 `window.print()` 并把历史记录结算为 `cancelled`；完成页面生成进入“正在准备打印...”后取消按钮隐藏且 `requestCancelOutput()` 返回 `false`，避免提交阶段出现“显示正在取消但实际仍打开打印”的假取消。
- 页面生成结束后的“正在恢复画布...”阶段仍可取消：用门控暂停 `_restoreOutputViewState`，此时 `requestCancelOutput()` 返回 `true`、状态为 `cancelling`；释放门控让恢复完成后必须命中 `_outputCancelGuard()`，SVG 不产生下载、任务最终为 `cancelled`，数据页/选区/缩放/视口和编辑能力均恢复。

### P3-2 错误提示与恢复入口

- 草稿状态条明确“自动草稿保存失败，当前修改尚未保存”，提供“重试保存”和“保存项目”。`retrySave()` 使用当前画布：写入仍失败时保持错误、待保存标记和画布内容且相同错误只显示一条；恢复存储后点击按钮成功落盘并隐藏状态条。
- 项目加载失败保留当前设计并显示持久恢复条“重新选择项目”，加载成功后清理；加载事务进行中再次打开被拒绝且不会隐藏第一次加载的遮罩；失败后输出/编辑按钮可用状态与历史栈一致。
- 文件读取阶段并发：第一次 `loadProject(fileA)` 的 `file.text()` 被门控暂停、尚未进入 `loadProjectData()` 时，第二次 `loadProject(fileB)` 也必须被立即拒绝且不调用 B 的 `text()`、不隐藏第一个遮罩；释放 A 后显示文件 A，B 不会稍后覆盖。
- 恢复画布失败：让 `_restoreOutputViewState` 连续失败两次，导出后检查任务 `restoreFailed=true`、无下载、提示包含失败阶段/模拟原因/“画布状态未能恢复”“当前画布可能不完整”，且不包含“当前设计已保留”；恢复条动作是“重试恢复画布”“重新选择项目”，`_lastOutputRetry=null`。第一次点击“重试恢复画布”仍失败时提示更新为“仍然失败”且保留入口；第二次成功后清理错误条、恢复原页/选区/缩放/滚动并提示“已恢复导出前的画布状态”，之后可重新导出 3 页 SVG。
- 图片加载失败在占位图之外显示具体文件名/原因和“重新选择图片”，按钮选中对应图片并打开替换入口；图片恢复加载后自动关闭提示。既有的本地数据源不可用面板、草稿恢复失败、对象/字体预检回滚用例继续保留。
- `Utils.toast` 仅在短时间内合并同类错误/警告，完成与普通信息照常显示；重要失败由 `App.ui.setNotice` 的持久错误条呈现，底层异常同时写入控制台。

### P3-3 操作状态与交互一致性

- 输出任务或项目加载期间禁用打印/导出/PNG 确认与编辑工具、锁定冲突快捷键，并在按钮 title 说明原因；数据源不可用时禁用全部批量输出并指向重新读取/重新关联；任务完成、失败、取消后统一恢复按钮、历史按钮、工具栏、属性面板、图层、数据导航和批量 UI。
- 快速连续点击“下一页”时 `nav` 基于待完成目标累加，`renderPage` 串行并让旧请求跳过，最终画布、批量活动页和页码输入均指向最后选择的第三页；旧请求不会在最新请求后写入。
- 连续切换标签设计/预览时以 `loadFromJSON` 门控制造异步重叠：切换期间第三次点击合并为最新预览目标，排队完成排版后最终为预览态、按钮显示“设计模式”、历史锁/批量渲染标志/临时画布写标志恢复；随后仍可继续切回设计态。
- 快速连续撤销/重做通过 `_enqueueLoad` 串行：两次不等待的撤销最终落到更早快照，两次重做回到最新快照，按钮 disabled 状态与历史索引一致。
- 项目加载互斥覆盖 `loadProject()` 的文件读取：在 `file.text()` 解析前就设置 `_projectLoading`/禁用输出与编辑工具，第二个文件 B 被拒绝且不会产生迟到写入；读取完成后复用 `_runProjectLoad()` 并恢复按钮与遮罩。

## 隔离与异常注入原则

- 每个测试用 browser.newContext() 新建临时配置目录/存储分区，关闭 Context 即丢弃；不连接用户日常 Chrome，不读取或清空真实 IndexedDB。
- 不修改 index.html 的运行方式；Fabric、SheetJS、jsPDF 等压缩依赖保持原样。
- 故障均为用例内的测试替身：写入配额错误、坏草稿/坏项目、一次性抛错或延迟的 loadFromJSON、延迟的 `file.text()`、可控门控延迟 captureCurrentCanvas/endCapture/activatePage/_restoreOutputViewState、`_restoreOutputViewState` 连续失败、严格字体加载失败、_getExportCanvas 抛错、图片目录读取失败、原生打印计数桩。异步用例用 Promise 门控、测试替身和 `waitForFunction`/下载事件判断完成，不以固定等待时间断言成功。
- 产物写在 tests/.artifacts/output/（已忽略），用于排查时查看下载的 PNG/SVG/PDF，可人工打开与页面预览对照。

## 已知边界与人工核对建议

- 自动比较覆盖布局所依赖的页面尺寸、页数、文本关键字、覆盖颜色、关键几何与导出前后状态。已有画布截图与 PNG 的直接像素检查，使用归一化尺寸、抗锯齿容差和错误背景负对照；它不替代跨操作系统/浏览器的像素基线，也未对 PDF 栅格化、SVG 在其他渲染器中的结果做逐像素比较。PDF 内的中文换行与抗锯齿可能有正常渲染差异，jsPDF/svg2pdf 对混合模式、滤镜、CSS 字体的表达有限。
- 原生打印对话框和真实打印机分页由浏览器/驱动决定，自动化只验证生成的打印文档。需要人工在 Chrome 中打印预览确认物理分页。
- 常规核对步骤：npm run serve，在隔离浏览器配置中打开 http://127.0.0.1:8000/，插入中文/英文文字、旋转半透明图形、图片、条码和表格，加载数据后切页；分别保存项目、重开、打印预览、导出 PDF/PNG/SVG，对照页面预览及 tests/.artifacts/output/ 的产物。
- 性能测试为合成数据端到端基准，绝对值随机器/浏览器/负载变化；不设置严格耗时阈值，重点看同一环境的前后中位数趋势。`performance.memory` 受 GC 影响只作记录；导出基准不写磁盘且不启用打印历史冻结采集。
- `static/pure-logic.js` 必须在 `static/app.js` 之前加载（`index.html` 已固定顺序）；Node VM 单元测试通过 `tests/helpers/app-vm.js` 同步加载两份脚本。纯逻辑函数的输入约定（含原始模板/覆盖对象）保持只读。
- 在受限沙箱中如果 Chromium 启动报 spawn EPERM 或 mojo 平台通道拒绝访问，原因是宿主禁止派生子进程/浏览器，不是应用断言失败；`npm run check`、`npm run test:unit` 不启动浏览器也不派生子进程，可直接运行；完整 `npm test` 请在普通本机终端或允许启动无头浏览器的环境执行。
