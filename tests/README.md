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

    # 本地恢复：草稿写入失败、损坏草稿、数据集缺失、加载回滚
    npm run test:recovery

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

当前在 Chrome 159 + Windows 实测：`npm test` 共 60 项全部通过（35 项单元：13 项原有纯逻辑 + 12 项项目检查 + 10 项 `static/pure-logic.js` 单测；25 项浏览器回归：22 项 P1 + 3 项性能优化不变量；约 29 秒），`npm run check` 通过。在禁止派生浏览器的受限沙箱中，不启动浏览器的 `npm run check` 与 `npm run test:unit` 仍可独立运行。

## 目录

| 路径 | 用途 |
| --- | --- |
| static/pure-logic.js | 浏览器与 Node 共用的无依赖纯逻辑：`buildVirtualPageMap`/`resolveVirtualPage`、`mergeInstanceObjects`、`getProjectLoadError`/`collectProjectStructureIssues`、`computePaperPixelSize`/`computeScaledPixelSize`、`normalizeSnapshotForCompare` 等；不读 DOM/App、不修改输入。 |
| scripts/check-project.js | 只读开发检查：`static/app.js` 语法、模板清单 id/name/thumbnail/可选 url、资源存在性与相对路径、`templates/*.paper` 的 JSON/对象/batch/previewData 基础结构；结构规则委托 `static/pure-logic.js`；不重写模板。 |
| tests/unit/pure-logic.test.js | 直接 `require` 共享纯逻辑，覆盖每个提取函数的正常/空/边界/旧格式兼容/不修改输入；实例覆盖和条码相关浏览器不变量另有测试。 |
| tests/browser/performance-invariants.test.js | 覆盖统计缓存的新增/清除失效与模板隔离；绑定条码同配置去重及换行/配置/重载后重绘；实例协调缓存随数据重载、身份字段、虚拟份数与 reset 失效重建。 |
| tests/performance/run.js、tests/performance/README.md | 固定种子浏览器性能基线入口与可选剖析；README 记录环境、口径、优化前后数据、实测瓶颈和缓存失效条件。 |
| tests/unit/project-check.test.js | 检查脚本的 node:test 覆盖：正常清单与空白纸模板、重复 id、缺失 id/name、缺失缩略图/.paper、JSON 损坏、合法旧项目、非法路径、语法错误、结构异常与 CLI 返回码。 |
| tests/unit/core-logic.test.js | 用 VM 加载真实的 static/app.js 纯逻辑：单位换算、数据集校验/工作簿、实例解析、共享内容作用域、份数展开。 |
| tests/unit/draft-data-recovery.test.js | 草稿写入失败/读取失败、恢复后落盘，以及缺失本地数据集的同步状态保留（不启动浏览器）。 |
| tests/unit/recovery-export-logic.test.js | 预检占位/字体收集、历史备份恢复、活对象 ID 同步、导出页循环成功/失败/缺失数据源的状态恢复（桩对象）。 |
| tests/browser/core.test.js | 真实浏览器 + Fabric + IndexedDB：项目保存/重开、旧项目兼容、坏文件保护、撤销/重做与新分支截断。 |
| tests/browser/batch.test.js | CSV 字段绑定、切页刷新、每页独立修改与返回保留、模板/实例隔离、共享来源/引用隔离。 |
| tests/browser/recovery.test.js | 草稿写入失败、草稿无法恢复、本地数据集缺失/重试/改绑、对象恢复中途失败/超时/字体的回滚与重试，以及数据源读取/内部渲染迟到时的生命周期隔离与未保存标记恢复。 |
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

## 隔离与异常注入原则

- 每个测试用 browser.newContext() 新建临时配置目录/存储分区，关闭 Context 即丢弃；不连接用户日常 Chrome，不读取或清空真实 IndexedDB。
- 不修改 index.html 的运行方式；Fabric、SheetJS、jsPDF 等压缩依赖保持原样。
- 故障均为用例内的测试替身：写入配额错误、坏草稿/坏项目、一次性抛错或延迟的 loadFromJSON、严格字体加载失败、_getExportCanvas 抛错、原生打印桩。
- 产物写在 tests/.artifacts/output/（已忽略），用于排查时查看下载的 PNG/SVG/PDF，可人工打开与页面预览对照。

## 已知边界与人工核对建议

- 自动比较覆盖布局所依赖的页面尺寸、页数、文本关键字、覆盖颜色、关键几何与导出前后状态。已有画布截图与 PNG 的直接像素检查，使用归一化尺寸、抗锯齿容差和错误背景负对照；它不替代跨操作系统/浏览器的像素基线，也未对 PDF 栅格化、SVG 在其他渲染器中的结果做逐像素比较。PDF 内的中文换行与抗锯齿可能有正常渲染差异，jsPDF/svg2pdf 对混合模式、滤镜、CSS 字体的表达有限。
- 原生打印对话框和真实打印机分页由浏览器/驱动决定，自动化只验证生成的打印文档。需要人工在 Chrome 中打印预览确认物理分页。
- 常规核对步骤：npm run serve，在隔离浏览器配置中打开 http://127.0.0.1:8000/，插入中文/英文文字、旋转半透明图形、图片、条码和表格，加载数据后切页；分别保存项目、重开、打印预览、导出 PDF/PNG/SVG，对照页面预览及 tests/.artifacts/output/ 的产物。
- 性能测试为合成数据端到端基准，绝对值随机器/浏览器/负载变化；不设置严格耗时阈值，重点看同一环境的前后中位数趋势。`performance.memory` 受 GC 影响只作记录；导出基准不写磁盘且不启用打印历史冻结采集。
- `static/pure-logic.js` 必须在 `static/app.js` 之前加载（`index.html` 已固定顺序）；Node VM 单元测试通过 `tests/helpers/app-vm.js` 同步加载两份脚本。纯逻辑函数的输入约定（含原始模板/覆盖对象）保持只读。
- 在受限沙箱中如果 Chromium 启动报 spawn EPERM 或 mojo 平台通道拒绝访问，原因是宿主禁止派生子进程/浏览器，不是应用断言失败；`npm run check`、`npm run test:unit` 不启动浏览器也不派生子进程，可直接运行；完整 `npm test` 请在普通本机终端或允许启动无头浏览器的环境执行。
