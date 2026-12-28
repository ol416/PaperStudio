# PaperStudio P2-2 性能基线与优化记录

`npm run test:performance` 在真实 Chrome 中运行可重复的端到端基准，使用固定种子 `0x5eed2026` 生成 100 / 1,000 / 10,000 行、5 列数据，不读取外部数据文件，也不接触用户真实浏览器数据（每次使用临时 Chromium Context）。

## 运行方式

```powershell
npm run test:performance
# 指定规模、重复次数、预热次数与 JSON 输出
node tests/performance/run.js --sizes 100,1000,10000 --warmups 1 --repeats 5 --output tests/.artifacts/performance/latest.json
# 可选：输出包含子调用的函数级热点剖析（仅用于定位，不作为最终耗时）
node tests/performance/run.js --profile --sizes 10000 --repeats 2 --warmups 1
```

默认结果写入 `tests/.artifacts/performance/latest.json`（已忽略），包含运行环境（OS、Node、Chrome 版本、CPU、逻辑核数、总内存、页面 UA/语言/`performance.memory` 可用性）、每个规模的设置、每次测量的原始样本和汇总（min/median/p95/max/mean）。不设置严格耗时门槛，避免不同机器上误报；用中位数趋势与不变量回归判断退化。

## 测量口径

- 环境：Windows 10.0.19045 x64，Node v26.8.1，Chrome 159.0.8154.113，12th Gen Intel Core i5-12400（12 逻辑核），无头、`--disable-gpu --force-device-scale-factor=1`。
- 数据：固定种子生成 5 列（编号/姓名/城市/数量/备注），本地数据集先写入临时 IndexedDB，再测量 `App.dataSource.loadLocalDataset(id)` 完整加载；嵌套记录 `renderPage(0)` 耗时作为首屏预览。
- 页面设计：120×80 mm，静态标题 + 4 个绑定文字 + 1 个图形 + 1 个绑定条码，模板共 7 个对象；其中 4 个实例带颜色覆盖，使批量切换真实经过覆盖合并。
- 数据页切换：连续 20 次 `App.dataSource.renderPage(index)`，索引由固定公式 `(i*37+1) % rows` 生成并取中位数。
- 批量实例切换：连续 20 次 `App.batch.activatePage(index,{totalPages:rows})`，索引 `(i*53+7) % rows`，直接测实例恢复路径。
- 标签预览：A4、2×2、50×25 mm、间距/页边距 4/15 mm，2 个绑定文字 + 1 个图形；测量 `App.label.renderPreview()` 生成第一页，冷启动首样本单独记录在 JSON 中。
- 批量导出：固定 3 页（首行/中间行/末行），调用 `App.io._renderExportPages` + `_getExportCanvas` + `_pageSVG` 测量页面准备与 SVG 序列化；不写磁盘、不启用打印历史冻结采集，因此是应用内导出准备成本而非磁盘/下载耗时。
- 每个规模先预热 1 次、不计入统计，再测 5 次；每次结果写入 JSON。下表为 5 次中位数（毫秒，切换类为单页中位数）。

## 优化前后数据

基线在 `static/app.js` 尚未修改时采集；优化后在全部改动（包括 P2-3 纯逻辑委托）完成后按相同参数重采。原始样本：`tests/.artifacts/performance/baseline.json` 与 `optimized.json`。

| 规模 | 数据集加载 | 首屏预览 | 数据页切换/页 | 批量实例切换/页 | 标签预览 | 3 页导出准备 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 100 行 | 17.7 → 16.1（-9%） | 12.9 → 11.2（-13%） | 10.50 → 9.70（-8%） | 8.00 → 8.40（+5%） | 3.00 → 3.00 | 59.2 → 60.9（+3%） |
| 1,000 行 | 21.0 → 17.8（-15%） | 12.9 → 10.5（-19%） | 11.60 → 9.40（-19%） | 8.90 → 7.90（-11%） | 3.00 → 3.30 | 66.5 → 55.2（-17%） |
| 10,000 行 | 57.3 → 40.2（-30%） | 24.9 → 13.1（-47%） | 19.00 → 9.80（-48%） | 16.10 → 8.30（-48%） | 4.00 → 3.90（-3%） | 96.3 → 59.7（-38%） |

100/1,000 行的小幅波动（例如 100 行实例切换 +0.4 ms、1,000 行标签预览 +0.3 ms）处于本机测量噪声范围；这些路径没有被强行优化。10,000 行走过的真实热点下降明显。`performance.memory.usedJSHeapSize` 最大读数（MB）记录为：100 行 75.7→72.3，1,000 行 80.4→85.6，10,000 行 130.2→118.6；JS 堆读数受 GC 时机影响波动大，只作趋势记录，不作为已证明的内存收益。

## 实测定位的瓶颈

使用 `--profile` 对 10,000 行做函数级累计耗时剖析（包装器本身有开销，以下仅用于判断热点，不替代上表）：

1. `App.batch.reconcileInstances` 被每次切页/实例切换调用，基线在 10,000 行时累计 1,312 ms / 135 次（约 9.7 ms/次），主要消耗在约 135 万次 `_clone(source)` 深拷贝；100 行时几乎可忽略。
2. 每次批量导航会多次触发 `App.batch.updateUI → getModifiedInstances → _modifiedSummary`，基线每次都遍历全部实例并用 `Object.keys` 构造临时数组，10,000 行成为第二大随行数增长的固定开销。
3. 数据集加载时 `processCurrentSheet` 先 `sheet_to_json({header:1})` 把整表转成二维数组取首行，再转成对象；随后 `renderPage` 又对同一工作表做第三次整表转换。10,000 行剖析中 `XLSX.utils.sheet_to_json` 累计约 60 ms / 9 次（含预热与重复测量）。
4. 动态绑定条码在一次切页中被生成两次：`_hydrateCanvas` 已按解析后的 `barcodeConfig` 重绘；随后 `_applyRowContent → App.content.render` 又用相同配置调用 `createOrUpdate`。剖析中 135 次实例载入对应 210 次条码生成（多出的 75 次即重复刷新）。
5. 标签预览（每页 4 个标签）只有约 3–4 ms，随行数增长很小；未对此做无依据的缓存或重写。

## 实施的局部优化与失效条件

- **实例协调缓存与增量更新**：`reconcileInstances` 在数据源仍激活时复用上次结果，缓存键包含 `totalPages`、`instances` 数组引用/长度、`currentSheet`、`workbook`/`data` 引用、`copyField`、`identityField`、虚拟页开关、默认份数、纸张类型；任一变化都重建。`_ensureInstance` 只在 source 字段变化时克隆。`reset`、`loadState`、`instanceForLabel` 清空缓存。
- **覆盖统计版本化缓存**：每个实例的 `overrides` 改为可枚举访问器，赋值时自动递增 `_overrideRevision`；`markLabelRemoval`、`assignAddedLabelObject`、`clearSelectedContentOverride`、`updateLabelSerialRule`、`_clearActiveOverridesForAppliedEdit` 等原地修改入口显式失效。`getModifiedInstances` 仅在版本、实例数组引用/长度或总页数变化时重扫，并返回副本避免调用方改动缓存。模板基础层始终不被写入。
- **工作表首行直读与行缓存复用**：`_readSheetHeader` 只转换工作表首行范围；`renderPage` 直接把 `processCurrentSheet` 已生成的当前表 `s.data` 种入 `_sheetCache[currentSheet]`。数据/工作表/工作簿切换仍走原有重建与清缓存流程。
- **条码同配置去重**：`App.barcode` 以 `WeakMap` 记录实际生成到对象上的配置签名，`App.content.render` 仅当对象及其当前配置都与签名一致时跳过重建；行号/前缀/后缀/颜色等任一配置变化、或 `loadFromJSON` 重新载入产生新对象（没有签名）都会重新生成。旧配置错误对象也按配置签名处理。
- **P2-3 委托**：虚拟页展开、实例覆盖合并、项目结构校验、尺寸换算、快照比较规范化移入 `static/pure-logic.js`；原 `App.*` 方法保持签名。优化后的最终重测包含这些委托，未观察到性能回退。

## 行为回归

- 原有 P1 22 项浏览器回归全部通过（字段绑定、覆盖隔离、排版、撤销重做、导出页数/内容、中途失败状态恢复）。
- 新增 `tests/browser/performance-invariants.test.js` 3 项：覆盖统计缓存随新增/切换/清除失效且模板不变；绑定条码同配置只生成一次、换行/改配置/重载后重绘；实例协调缓存在数据重载、身份字段、虚拟份数和 reset 后正确重建。
- 完整 `npm test` 共 60 项（35 单元 + 25 浏览器）全部通过；`npm run check` 通过。
