#!/usr/bin/env node
"use strict";

/**
 * P2-2 browser performance baseline for PaperStudio.
 * Uses only in-memory generated data (fixed seed), a disposable Chromium context,
 * and fixed export page count. Results are written as JSON; no template or user data is modified.
 */
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { startServer } = require("../helpers/static-server");
const { launchBrowser, openApp } = require("../helpers/browser");

const PROJECT_ROOT = path.resolve(__dirname, "../..");
const SEED = 0x5eed2026;
const DEFAULT_SIZES = [100, 1000, 10000];
const DEFAULT_REPEATS = 3;
const DEFAULT_WARMUPS = 1;
const SWITCH_STEPS = 20;
const EXPORT_PAGES = 3;

function parseArgs(argv) {
  const options = {
    sizes: DEFAULT_SIZES,
    repeats: DEFAULT_REPEATS,
    warmups: DEFAULT_WARMUPS,
    output: path.join(PROJECT_ROOT, "tests/.artifacts/performance/latest.json"),
    profile: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--repeats" && argv[i + 1]) options.repeats = Number(argv[++i]);
    else if (arg === "--warmups" && argv[i + 1]) options.warmups = Number(argv[++i]);
    else if (arg === "--sizes" && argv[i + 1]) options.sizes = argv[++i].split(",").map(Number);
    else if (arg === "--output" && argv[i + 1]) options.output = path.resolve(argv[++i]);
    else if (arg === "--profile") options.profile = true;
    else throw new Error("未知参数或缺少参数值：" + arg);
  }
  if (!Number.isInteger(options.repeats) || options.repeats < 1) throw new Error("--repeats 必须为正整数");
  if (!Number.isInteger(options.warmups) || options.warmups < 0) throw new Error("--warmups 必须为非负整数");
  if (!options.sizes.length || options.sizes.some((n) => !Number.isInteger(n) || n < 1)) throw new Error("--sizes 必须为正整数列表");
  return options;
}

function round(value, digits = 3) {
  if (!Number.isFinite(value)) return null;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function summarize(samples) {
  const values = samples.filter((n) => Number.isFinite(n)).slice().sort((a, b) => a - b);
  if (!values.length) return { count: 0, minMs: null, medianMs: null, p95Ms: null, maxMs: null, meanMs: null, samplesMs: [] };
  const at = (q) => values[Math.min(values.length - 1, Math.max(0, Math.ceil(q * values.length) - 1))];
  const mean = values.reduce((sum, n) => sum + n, 0) / values.length;
  return {
    count: values.length,
    minMs: round(values[0]),
    medianMs: round(at(0.5)),
    p95Ms: round(at(0.95)),
    maxMs: round(values[values.length - 1]),
    meanMs: round(mean),
    samplesMs: values.map((n) => round(n)),
  };
}

// Optional diagnostic profiler installed in the page before the benchmark runs.
// Wraps App methods with inclusive timing; use --profile only for bottleneck breakdown,
// because wrapper overhead and inclusive nesting make it unsuitable for final timings.
function installProfiler() {
  const stats = new Map();
  function record(name, ms) {
    let item = stats.get(name);
    if (!item) {
      item = { name, count: 0, totalMs: 0, maxMs: 0 };
      stats.set(name, item);
    }
    item.count++;
    item.totalMs += ms;
    if (ms > item.maxMs) item.maxMs = ms;
  }
  function wrapMethod(target, key, name = key) {
    if (!target || typeof target[key] !== "function" || target[key].__perfWrapped) return;
    const original = target[key];
    const wrapped = function (...args) {
      const start = performance.now();
      try {
        const result = original.apply(this, args);
        if (result && typeof result.then === "function") {
          return result.then(
            (value) => { record(name, performance.now() - start); return value; },
            (error) => { record(name, performance.now() - start); throw error; },
          );
        }
        record(name, performance.now() - start);
        return result;
      } catch (error) {
        record(name, performance.now() - start);
        throw error;
      }
    };
    wrapped.__perfWrapped = true;
    target[key] = wrapped;
  }
  const groups = [
    [App.batch, ["activatePage", "loadInstance", "reconcileInstances", "instanceForPage", "instanceForLabel", "resolveInstance", "_clone", "_same", "_canvasJson", "_captureDiff", "_captureEditDiff", "_commitTemplateEdit", "_commitExplicitEdit", "commitActiveEdit", "captureActive", "_hydrateCanvas", "_replaceTable", "_sanitizeTemplateData", "_sanitizeOverridesForStorage", "_collectTemplatePromotion", "updateUI", "getModifiedInstances", "_modifiedSummary", "_hasOverrides", "_hasAnyKeys"]],
    [App.dataSource, ["calculateTotalPages", "renderPage", "_applyRowContent", "processCurrentSheet", "_getBoundValue", "_updateTableData", "_rebuildVirtualMap", "getLabelItems", "getPrintRows", "setPrintRows", "updateNavUI", "_sheetRows"]],
    [App.content, ["render", "compute", "parseVariables", "findObjectBySharedId", "updateDependents"]],
    [App.barcode, ["generateSVG", "createOrUpdate"]],
    [App.label, ["renderPreview", "_renderPreviewNow", "_cloneDesignTo", "enterPreview"]],
    [App.io, ["_renderExportPages", "_getExportCanvas", "_pageSVG", "_captureOutputViewState", "_restoreOutputViewState", "_restoreOutputSelection"]],
    [App.history, ["saveState", "switchTo", "seedTemplateBaseline"]],
    [App.ui, ["updateLayerList", "updateInspector", "_replaceObject"]],
    [App.localData, ["load", "toWorkbook", "saveDataset"]],
    [App.tools, ["_formatSerialNumber", "_getLabelSerialRenderContext"]],
    [App.draft, ["schedule"]],
    [App.paper, ["drawGrid"]],
    [App.printHistory, ["captureCurrentCanvas"]],
  ];
  groups.forEach(([target, keys]) => keys.forEach((key) => wrapMethod(target, key, (target === App.batch ? "batch." : target === App.dataSource ? "dataSource." : target === App.content ? "content." : target === App.barcode ? "barcode." : target === App.label ? "label." : target === App.io ? "io." : target === App.history ? "history." : target === App.ui ? "ui." : target === App.localData ? "localData." : target === App.tools ? "tools." : target === App.draft ? "draft." : target === App.paper ? "paper." : "printHistory.") + key)));
  if (typeof XLSX !== "undefined" && XLSX.utils) wrapMethod(XLSX.utils, "sheet_to_json", "XLSX.sheet_to_json");
  if (typeof fabric !== "undefined") {
    if (fabric.Canvas && fabric.Canvas.prototype) wrapMethod(fabric.Canvas.prototype, "loadFromJSON", "fabric.Canvas.loadFromJSON");
    if (fabric.util) wrapMethod(fabric.util, "enlivenObjects", "fabric.util.enlivenObjects");
  }
  window.__perfProfileReset = () => stats.clear();
  window.__perfProfileSnapshot = () => Array.from(stats.values()).map((item) => ({
    name: item.name,
    count: item.count,
    totalMs: Math.round(item.totalMs * 100) / 100,
    avgMs: Math.round((item.totalMs / item.count) * 1000) / 1000,
    maxMs: Math.round(item.maxMs * 100) / 100,
  })).sort((a, b) => b.totalMs - a.totalMs);
}

// Runs inside the real static application page.
async function normalScenario({ size, seed, datasetId, repeats, warmups, switchSteps, exportPages }) {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function generateRows(count, seedValue) {
    const rand = mulberry32(seedValue);
    const surnames = "赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨".split("");
    const given = ["伟", "芳", "娜", "敏", "静", "丽", "强", "磊", "军", "洋", "勇", "艳", "杰", "娟", "涛", "明", "超", "秀英", "霞", "平"];
    const cities = ["北京", "上海", "广州", "深圳", "杭州", "成都", "南京", "武汉", "西安", "苏州", "重庆", "天津", "长沙", "郑州", "青岛"];
    const rows = [];
    for (let i = 0; i < count; i++) {
      rows.push({
        "编号": "PS-" + String(i + 1).padStart(6, "0"),
        "姓名": surnames[Math.floor(rand() * surnames.length)] + given[Math.floor(rand() * given.length)],
        "城市": cities[Math.floor(rand() * cities.length)],
        "数量": String(1 + Math.floor(rand() * 8)),
        "备注": "性能基线第" + (i + 1) + "行 / batch " + String.fromCharCode(65 + (i % 26)),
      });
    }
    return rows;
  }
  function heap() {
    const m = performance.memory;
    return m ? { used: m.usedJSHeapSize, total: m.totalJSHeapSize, limit: m.jsHeapSizeLimit } : null;
  }
  const perf = { now: () => performance.now() };
  const ensure = (ok, message) => { if (!ok) throw new Error(message); };
  const bridge = window.__psTest;
  await bridge.ensureFonts();
  bridge.setPaper(120, 80, true);
  const rows = generateRows(size, seed);
  const saved = await App.localData.saveDataset({
    id: datasetId,
    name: "性能基线-" + size,
    tables: [{ name: "性能数据", fields: ["编号", "姓名", "城市", "数量", "备注"], rows }],
  });
  ensure((await App.dataSource.loadLocalDataset(saved.id)) === true, "初始数据集加载失败");
  const sheet = App.state.dataSource.currentSheet;

  const title = bridge.addStaticText("性能基线标签");
  title.set({ left: 20, top: 16, fontSize: 20, fontFamily: "SourceHanSansCN", fontWeight: "bold", fill: "#0f172a" });
  App.history.saveState();
  await bridge.addBoundField("姓名", { left: 20, top: 52, fontSize: 22, fontFamily: "SourceHanSansCN", fill: "#1d4ed8", prefix: "姓名：", prefixRaw: "姓名：", suffixRaw: "", suffix: "" });
  await bridge.addBoundField("编号", { left: 20, top: 88, fontSize: 18, fontFamily: "SourceHanSerifCN-Bold", fill: "#7c2d12", prefix: "编号：", prefixRaw: "编号：", suffixRaw: "", suffix: "" });
  await bridge.addBoundField("城市", { left: 20, top: 122, fontSize: 18, fontFamily: "SourceHanSansCN", fill: "#166534", prefix: "城市：", prefixRaw: "城市：", suffixRaw: "", suffix: "" });
  await bridge.addBoundField("数量", { left: 240, top: 52, fontSize: 20, fontFamily: "SourceHanSansCN", fill: "#334155", prefix: "数量：", prefixRaw: "数量：", suffixRaw: "", suffix: "" });
  App.tools.addShape("rect");
  const rect = App.canvas.getActiveObject();
  rect.set({ left: 232, top: 104, width: 112, height: 52, fill: "#e11d48", opacity: 0.3, stroke: "#be123c", strokeWidth: 1 });
  App.history.saveState();
  const barcode = await bridge.addBarcode("PS-000001");
  barcode.set({ left: 246, top: 112 });
  barcode.dataBinding = { type: "variable", sheet, field: "编号" };
  barcode.rawContent = "";
  barcode.syncMode = "none";
  App.history.saveState();
  App.batch.invalidate();
  ensure((await App.dataSource.renderPage(0)) === true, "初始预览失败");
  ensure(App.batch.state.templateData && App.batch.state.templateData.objects.length >= 7, "模板未正确建立");

  const templateObjects = App.batch.state.templateData.objects;
  const nameTemplate = templateObjects.find((o) => o.dataBinding?.field === "姓名") || templateObjects.find((o) => o.type === "i-text");
  const baseFill = nameTemplate?.fill;
  const overridePages = [...new Set([1, Math.floor(size * 0.25), Math.floor(size * 0.5), size - 2].filter((n) => n > 0 && n < size))];
  overridePages.forEach((page, index) => {
    const instance = App.batch.instanceForPage(page);
    if (!instance || !nameTemplate) return;
    instance.overrides.props ||= {};
    instance.overrides.props[nameTemplate.id] = { fill: index % 2 === 0 ? "#b91c1c" : "#047857" };
  });

  const loadDataset = async () => {
    App.state.currentDataIndex = 0;
    const originalRender = App.dataSource.renderPage;
    let firstRender = null;
    App.dataSource.renderPage = async function (...args) {
      const start = perf.now();
      try {
        return await originalRender.apply(this, args);
      } finally {
        firstRender = perf.now() - start;
      }
    };
    const start = perf.now();
    let ok = false;
    try {
      ok = await App.dataSource.loadLocalDataset(saved.id);
    } finally {
      App.dataSource.renderPage = originalRender;
    }
    const total = perf.now() - start;
    ensure(ok === true && firstRender !== null, "loadLocalDataset 或首屏 renderPage 未完成");
    return { total, firstRender };
  };

  const switchPages = async (indices) => {
    const samples = [];
    for (const index of indices) {
      const start = perf.now();
      const ok = await App.dataSource.renderPage(index);
      samples.push(perf.now() - start);
      ensure(ok === true, "切换数据页失败：" + index);
    }
    return samples;
  };

  const switchInstances = async (indices, totalPages) => {
    const samples = [];
    for (const index of indices) {
      const start = perf.now();
      const ok = await App.batch.activatePage(index, { totalPages });
      samples.push(perf.now() - start);
      ensure(ok === true, "切换批量实例失败：" + index);
    }
    return samples;
  };

  const exportSelected = async (indices) => {
    App.dataSource.setPrintRows(indices);
    let svgBytes = 0;
    const start = perf.now();
    let result;
    try {
      result = await App.io._renderExportPages(async (i, count, ctx) => {
        const vC = await App.io._getExportCanvas();
        try {
          const svg = App.io._pageSVG(vC, { width: ctx.w + "mm", height: ctx.h + "mm" });
          svgBytes += svg.length;
          return svg.length;
        } finally {
          vC.dispose();
        }
      });
    } finally {
      App.dataSource.setPrintRows(null);
    }
    const ms = perf.now() - start;
    ensure(result.length === indices.length, "导出页数不符合预期");
    return { ms, svgBytes, pages: result.length };
  };

  const pageIndices = size >= 1000 ? Array.from({ length: switchSteps }, (_, i) => (i * 37 + 1) % size) : Array.from({ length: switchSteps }, (_, i) => (i * 37 + 1) % size);
  const instanceIndices = Array.from({ length: switchSteps }, (_, i) => (i * 53 + 7) % size);
  const exportIndices = [...new Set([0, Math.floor(size / 2), size - 1])].slice(0, exportPages);
  while (exportIndices.length < Math.min(exportPages, size)) {
    for (let i = 0; i < size && exportIndices.length < exportPages; i++) if (!exportIndices.includes(i)) exportIndices.push(i);
  }
  exportIndices.sort((a, b) => a - b);

  if (window.__perfProfileReset) window.__perfProfileReset();
  const heapSetup = heap();
  const runOnce = async () => {
    const heapStart = heap();
    const load = await loadDataset();
    const heapAfterLoad = heap();
    const pageSwitchSamples = await switchPages(pageIndices);
    const instanceSwitchSamples = await switchInstances(instanceIndices, size);
    const exportResult = await exportSelected(exportIndices);
    const heapEnd = heap();
    return {
      datasetLoadMs: load.total,
      firstPreviewMs: load.firstRender,
      pageSwitchMs: pageSwitchSamples,
      instanceSwitchMs: instanceSwitchSamples,
      exportMs: exportResult.ms,
      exportPages: exportResult.pages,
      exportSvgBytes: exportResult.svgBytes,
      heapStart,
      heapAfterLoad,
      heapEnd,
    };
  };

  const warmupRuns = [];
  for (let i = 0; i < warmups; i++) await runOnce().then((r) => warmupRuns.push(r.exportMs));
  const heapAfterWarmup = heap();
  const runs = [];
  for (let i = 0; i < repeats; i++) runs.push(await runOnce());
  return {
    size,
    setup: {
      datasetId: saved.id,
      sheet,
      fields: saved.tables[0].fields,
      templateObjectCount: templateObjects.length,
      templateTypes: templateObjects.map((o) => ({ type: o.type, isBarcode: !!o.isBarcode, isTable: !!o.isTable, field: o.dataBinding?.field || "" })),
      overridePages,
      templateBaseFill: baseFill,
      templateBaseFillAfter: App.batch.state.templateData.objects.find((o) => o.id === nameTemplate?.id)?.fill ?? null,
      switchSteps,
      exportIndices,
      pageIndices,
      instanceIndices,
    },
    warmups,
    heapSetup,
    heapAfterWarmup,
    runs,
    finalPage: App.state.currentDataIndex,
    profile: window.__perfProfileSnapshot ? window.__perfProfileSnapshot() : null,
  };
}

async function labelScenario({ size, seed, datasetId, repeats, warmups }) {
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function generateRows(count, seedValue) {
    const rand = mulberry32(seedValue);
    const surnames = "赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨".split("");
    const given = ["伟", "芳", "娜", "敏", "静", "丽", "强", "磊", "军", "洋", "勇", "艳", "杰", "娟", "涛", "明", "超", "秀英", "霞", "平"];
    const cities = ["北京", "上海", "广州", "深圳", "杭州", "成都", "南京", "武汉", "西安", "苏州", "重庆", "天津", "长沙", "郑州", "青岛"];
    const rows = [];
    for (let i = 0; i < count; i++) {
      rows.push({
        "编号": "PS-" + String(i + 1).padStart(6, "0"),
        "姓名": surnames[Math.floor(rand() * surnames.length)] + given[Math.floor(rand() * given.length)],
        "城市": cities[Math.floor(rand() * cities.length)],
        "数量": String(1 + Math.floor(rand() * 8)),
        "备注": "性能基线第" + (i + 1) + "行 / batch " + String.fromCharCode(65 + (i % 26)),
      });
    }
    return rows;
  }
  function heap() {
    const m = performance.memory;
    return m ? { used: m.usedJSHeapSize, total: m.totalJSHeapSize, limit: m.jsHeapSizeLimit } : null;
  }
  const perf = { now: () => performance.now() };
  const ensure = (ok, message) => { if (!ok) throw new Error(message); };
  const bridge = window.__psTest;
  const $ = bridge.$;
  await bridge.ensureFonts();
  $("paperType").value = "label";
  $("paperSize").value = "A4";
  $("paperOrientation").checked = false;
  $("labelWidth").value = "50";
  $("labelHeight").value = "25";
  $("labelCols").value = "2";
  $("labelRows").value = "2";
  $("labelGapH").value = "4";
  $("labelGapV").value = "4";
  $("labelQuantity").value = "1";
  $("fitLabelSize").checked = false;
  $("showCropMarks").checked = true;
  $("marginTop").value = "15";
  $("marginBottom").value = "15";
  $("marginLeft").value = "15";
  $("marginRight").value = "15";
  App.paper.changeType("label", false);
  const rows = generateRows(size, seed);
  const saved = await App.localData.saveDataset({
    id: datasetId,
    name: "性能标签-" + size,
    tables: [{ name: "性能数据", fields: ["编号", "姓名", "城市", "数量", "备注"], rows }],
  });
  ensure((await App.dataSource.loadLocalDataset(saved.id)) === true, "标签基准数据集加载失败");
  const name = await bridge.addBoundField("姓名", { left: 14, top: 30, fontSize: 20, fontFamily: "SourceHanSansCN", fontWeight: "bold", fill: "#0f172a" });
  await bridge.addBoundField("编号", { left: 14, top: 58, fontSize: 15, fontFamily: "SourceHanSerifCN-Bold", fill: "#1d4ed8" });
  App.tools.addShape("rect");
  const accent = App.canvas.getActiveObject();
  accent.set({ left: 36, top: 74, width: 40, height: 10, fill: "#16a34a", opacity: 0.75 });
  App.history.saveState();
  const designObjects = bridge.objects().length;
  App.label.enterPreview();
  const previewOnce = async (page) => {
    App.state.label.previewPage = page;
    const start = perf.now();
    const ok = await App.label.renderPreview();
    const ms = perf.now() - start;
    ensure(ok === true, "标签预览生成失败");
    return ms;
  };
  const heapBefore = heap();
  if (window.__perfProfileReset) window.__perfProfileReset();
  const firstMs = await previewOnce(0);
  for (let i = 0; i < warmups; i++) await previewOnce(0);
  const runs = [];
  for (let i = 0; i < repeats; i++) {
    const heapStart = heap();
    runs.push({ labelPreviewMs: await previewOnce(0), heapStart, heapEnd: heap() });
  }
  const totalPages = App.dataSource.calculateTotalPages();
  const lastPageMs = totalPages > 1 ? await previewOnce(totalPages - 1) : null;
  return {
    size,
    setup: {
      datasetId: saved.id,
      sheet: saved.tables[0].name,
      designObjects,
      renderedLabelObjects: App.canvas.getObjects().filter((o) => !o.isGrid).length,
      gridLines: App.canvas.getObjects().filter((o) => o.isGrid).length,
      totalLabelPages: totalPages,
      nameId: name.id,
      accentId: accent.id,
    },
    coldFirstPreviewMs: firstMs,
    warmups,
    heapBefore,
    runs,
    lastPageMs,
    heapAfter: heap(),
    profile: window.__perfProfileSnapshot ? window.__perfProfileSnapshot() : null,
  };
}

function formatNumber(value, digits = 1) {
  return value === null || value === undefined ? "-" : Number(value).toFixed(digits);
}

function formatTable(result) {
  const lines = [];
  lines.push("PaperStudio P2-2 性能基线（毫秒，样本中位数；每项低熵值仅用于趋势比较）");
  lines.push("环境: " + result.environment.platform + " | Node " + result.environment.node + " | " + result.environment.browserVersion + " | CPU " + result.environment.cpu);
  lines.push("每个规模: warmup=" + result.config.warmups + ", repeats=" + result.config.repeats + ", seed=0x" + result.config.seed.toString(16) + ", pageSwitchSteps=" + result.config.switchSteps + ", exportPages=" + result.config.exportPages);
  const header = ["rows", "dataLoad", "firstPreview", "pageSwitch/p", "instanceSwitch/p", "labelPreview", "export(3p)", "heapUsed(MB)"];
  const widths = [8, 10, 13, 15, 18, 14, 12, 14];
  lines.push(header.map((h, i) => h.padEnd(widths[i])).join(" "));
  for (const key of Object.keys(result.sizes)) {
    const item = result.sizes[key];
    const m = item.metrics;
    const heapEnd = m.heapEndUsedBytes;
    const cells = [
      String(item.rows),
      formatNumber(m.datasetLoadMs.medianMs),
      formatNumber(m.firstPreviewMs.medianMs),
      formatNumber(m.pageSwitchMs.medianMs, 2),
      formatNumber(m.instanceSwitchMs.medianMs, 2),
      formatNumber(m.labelPreviewMs.medianMs, 2),
      formatNumber(m.exportMs.medianMs),
      heapEnd === null ? "-" : (heapEnd / 1048576).toFixed(1),
    ];
    lines.push(cells.map((c, i) => c.padEnd(widths[i])).join(" "));
  }
  return lines.join("\n");
}

async function runNormal(browser, baseURL, size, options, environmentInfo) {
  const { context, page } = await openApp(browser, baseURL, { suspendDraft: true });
  try {
    if (options.profile) await page.evaluate(installProfiler);
    if (!environmentInfo.userAgent) Object.assign(environmentInfo, await page.evaluate(() => ({
      userAgent: navigator.userAgent,
      language: navigator.language,
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemoryGB: navigator.deviceMemory ?? null,
      crossOriginIsolated: self.crossOriginIsolated,
      performanceMemoryAvailable: !!(performance.memory),
    })));
    const datasetId = "perf-p2-normal-" + size + "-" + SEED.toString(16);
    const raw = await page.evaluate(normalScenario, {
      size, seed: SEED, datasetId, repeats: options.repeats, warmups: options.warmups, switchSteps: SWITCH_STEPS, exportPages: EXPORT_PAGES,
    });
    if (page.pageErrors.length) throw new Error("normal benchmark page errors: " + page.pageErrors.join("\n"));
    const runs = raw.runs;
    const flatten = (key) => runs.flatMap((run) => Array.isArray(run[key]) ? run[key] : [run[key]]);
    const heapsStart = runs.map((r) => r.heapStart?.used ?? null).filter((n) => n !== null);
    const heapsAfterLoad = runs.map((r) => r.heapAfterLoad?.used ?? null).filter((n) => n !== null);
    const heapsEnd = runs.map((r) => r.heapEnd?.used ?? null).filter((n) => n !== null);
    return {
      rows: size,
      setup: raw.setup,
      metrics: {
        datasetLoadMs: summarize(flatten("datasetLoadMs")),
        firstPreviewMs: summarize(flatten("firstPreviewMs")),
        pageSwitchMs: summarize(flatten("pageSwitchMs")),
        pageSwitchSequenceMs: summarize(runs.map((r) => r.pageSwitchMs.reduce((a, b) => a + b, 0))),
        instanceSwitchMs: summarize(flatten("instanceSwitchMs")),
        instanceSwitchSequenceMs: summarize(runs.map((r) => r.instanceSwitchMs.reduce((a, b) => a + b, 0))),
        exportMs: summarize(flatten("exportMs")),
        exportSvgBytes: runs.map((r) => r.exportSvgBytes),
        heapStartUsedBytes: heapsStart.length ? Math.max(...heapsStart) : null,
        heapAfterLoadUsedBytes: heapsAfterLoad.length ? Math.max(...heapsAfterLoad) : null,
        heapEndUsedBytes: heapsEnd.length ? Math.max(...heapsEnd) : null,
      },
      warmupExportMs: [],
      profile: raw.profile,
      raw,
    };
  } finally {
    await context.close();
  }
}

async function runLabel(browser, baseURL, size, options) {
  const { context, page } = await openApp(browser, baseURL, { suspendDraft: true });
  try {
    if (options.profile) await page.evaluate(installProfiler);
    const datasetId = "perf-p2-label-" + size + "-" + SEED.toString(16);
    const raw = await page.evaluate(labelScenario, { size, seed: SEED, datasetId, repeats: options.repeats, warmups: options.warmups });
    if (page.pageErrors.length) throw new Error("label benchmark page errors: " + page.pageErrors.join("\n"));
    return {
      coldFirstPreviewMs: round(raw.coldFirstPreviewMs),
      lastPageMs: raw.lastPageMs === null ? null : round(raw.lastPageMs),
      setup: raw.setup,
      metrics: {
        labelPreviewMs: summarize(raw.runs.map((r) => r.labelPreviewMs)),
        heapBeforeUsedBytes: raw.heapBefore?.used ?? null,
        heapEndUsedBytes: raw.heapAfter?.used ?? raw.runs[raw.runs.length - 1]?.heapEnd?.used ?? null,
      },
      profile: raw.profile,
      raw,
    };
  } finally {
    await context.close();
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const server = await startServer();
  const browser = await launchBrowser();
  const startedAt = new Date();
  const environment = {
    generatedAt: startedAt.toISOString(),
    platform: os.platform() + " " + os.release() + " " + os.arch(),
    node: process.version,
    cpu: (os.cpus()[0] || {}).model || "unknown",
    logicalCpus: os.cpus().length,
    totalMemoryBytes: os.totalmem(),
    browserVersion: browser.version(),
    userAgent: null,
    locale: "Asia/Shanghai",
  };
  const result = {
    environment,
    config: {
      seed: SEED,
      sizes: options.sizes,
      repeats: options.repeats,
      warmups: options.warmups,
      switchSteps: SWITCH_STEPS,
      exportPages: EXPORT_PAGES,
      design: "120x80mm: 静态标题 + 4 个绑定文字 + 图形 + 绑定条码；4 个实例带颜色覆盖；标签为 A4 2x2 50x25mm + 2 个绑定文字 + 图形",
      exportMethod: "App.io._renderExportPages + _getExportCanvas + _pageSVG，固定 3 页，不落盘；未启用打印历史冻结采集",
    },
    sizes: {},
  };
  try {
    for (const size of options.sizes) {
      const normal = await runNormal(browser, server.url, size, options, environment);
      const label = await runLabel(browser, server.url, size, options);
      result.sizes[String(size)] = {
        rows: size,
        metrics: {
          ...normal.metrics,
          labelPreviewMs: label.metrics.labelPreviewMs,
          labelColdFirstPreviewMs: { count: 1, medianMs: label.coldFirstPreviewMs, samplesMs: [label.coldFirstPreviewMs] },
          labelLastPageMs: { count: label.lastPageMs === null ? 0 : 1, medianMs: label.lastPageMs, samplesMs: label.lastPageMs === null ? [] : [label.lastPageMs] },
          normalHeapEndUsedBytes: normal.metrics.heapEndUsedBytes,
          labelHeapEndUsedBytes: label.metrics.heapEndUsedBytes,
          heapEndUsedBytes: Math.max(normal.metrics.heapEndUsedBytes ?? 0, label.metrics.heapEndUsedBytes ?? 0) || null,
        },
        normal: { setup: normal.setup, profile: normal.profile, raw: normal.raw },
        label: { setup: label.setup, profile: label.profile, raw: label.raw },
      };
      const m = result.sizes[String(size)].metrics;
      console.log(
        "[" + size + " rows] load=" + formatNumber(m.datasetLoadMs.medianMs) + "ms firstPreview=" + formatNumber(m.firstPreviewMs.medianMs) +
        "ms pageSwitch=" + formatNumber(m.pageSwitchMs.medianMs, 2) + "ms instanceSwitch=" + formatNumber(m.instanceSwitchMs.medianMs, 2) +
        "ms labelPreview=" + formatNumber(m.labelPreviewMs.medianMs, 2) + "ms export=" + formatNumber(m.exportMs.medianMs) + "ms",
      );
      if (options.profile) {
        const showProfile = (title, rows) => {
          if (!rows) return;
          console.log("  " + title + "（含子调用的累计耗时，仅用于定位）:");
          rows.slice(0, 18).forEach((row) => {
            console.log("    " + row.name.padEnd(34) + " calls=" + String(row.count).padStart(5) + " total=" + String(row.totalMs).padStart(9) + "ms avg=" + String(row.avgMs).padStart(8) + "ms max=" + String(row.maxMs).padStart(8) + "ms");
          });
        };
        showProfile("normal", normal.profile);
        showProfile("label", label.profile);
      }
    }
    result.finishedAt = new Date().toISOString();
    result.durationMs = Date.now() - startedAt.getTime();
    fs.mkdirSync(path.dirname(options.output), { recursive: true });
    fs.writeFileSync(options.output, JSON.stringify(result, null, 2) + "\n", "utf8");
    console.log("");
    console.log(formatTable(result));
    console.log("");
    console.log("JSON: " + options.output + " (" + result.durationMs + " ms total)");
  } finally {
    await browser.close();
    await server.close();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error && error.stack ? error.stack : error);
    process.exitCode = 1;
  });
}

module.exports = { parseArgs, summarize };
