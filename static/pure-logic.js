/**
 * PaperStudio pure logic shared by the browser application and Node developer tools.
 * Plain classic script (no modules/bundler): loaded before static/app.js and exposed as
 * globalThis.PaperStudioPure, while Node scripts require() the same file.
 * Functions in this file must not read DOM/App state and must not mutate their inputs.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.PaperStudioPure = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_MM_TO_PX = 3.7795;
  const DEFAULT_MAX_ROW_COPIES = 999;
  const DEFAULT_MAX_TOTAL_COPIES = 5000;

  function isPlainObject(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
  }

  function hasAnyOwnKeys(value) {
    if (!value || typeof value !== "object") return false;
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) return true;
    }
    return false;
  }

  function cloneJson(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }

  // Mirrors the original App.batch._deepMerge write semantics, but the target is always
  // a private clone owned by mergeInstanceObjects; source objects are only read.
  function mergeInto(target, source) {
    if (!source || typeof source !== "object") return target;
    if (Array.isArray(source)) return cloneJson(source);
    const out = isPlainObject(target) ? target : {};
    Object.keys(source).forEach(function (key) {
      const value = source[key];
      if (value && typeof value === "object" && !Array.isArray(value)) {
        out[key] = mergeInto(out[key], value);
      } else {
        out[key] = cloneJson(value);
      }
    });
    return out;
  }

  /**
   * Build one instance's canvas objects from template base objects plus optional overrides.
   * Supports legacy/missing overrides and ignores malformed optional collections defensively.
   * Template objects and overrides are never modified; returned objects are independent clones.
   */
  function mergeInstanceObjects(templateObjects, overrides) {
    const sourceObjects = Array.isArray(templateObjects) ? templateObjects : [];
    const safeOverrides = isPlainObject(overrides) ? overrides : {};
    const removed = new Set(Array.isArray(safeOverrides.removedIds) ? safeOverrides.removedIds : []);
    let objects = sourceObjects.map(cloneJson).filter(function (obj) {
      return obj && !removed.has(obj.id);
    });
    const existingIds = new Set(objects.map(function (obj) { return obj.id; }));
    const added = Array.isArray(safeOverrides.added) ? safeOverrides.added : [];
    added.forEach(function (obj) {
      if (!obj || !obj.id || removed.has(obj.id) || existingIds.has(obj.id)) return;
      existingIds.add(obj.id);
      objects.push(cloneJson(obj));
    });

    const order = Array.isArray(safeOverrides.order) ? safeOverrides.order : [];
    if (order.length) {
      const ordered = [];
      const orderedIds = new Set();
      order.forEach(function (id) {
        if (orderedIds.has(id)) return;
        const obj = objects.find(function (item) { return item.id === id; });
        if (obj) {
          ordered.push(obj);
          orderedIds.add(id);
        }
      });
      objects.forEach(function (obj) {
        if (!orderedIds.has(obj.id)) {
          ordered.push(obj);
          orderedIds.add(obj.id);
        }
      });
      objects = ordered;
    }

    const props = isPlainObject(safeOverrides.props) ? safeOverrides.props : {};
    const binding = isPlainObject(safeOverrides.binding) ? safeOverrides.binding : {};
    objects.forEach(function (obj) {
      if (props[obj.id]) mergeInto(obj, props[obj.id]);
      if (binding[obj.id]) {
        obj.dataBinding = mergeInto(isPlainObject(obj.dataBinding) ? obj.dataBinding : {}, binding[obj.id]);
      }
    });
    return objects;
  }

  /**
   * Expand data rows into virtual pages using a copy-count field.
   * Returns fresh page items plus diagnostic counters; never mutates rows or options.
   */
  function buildVirtualPageMap(options) {
    const config = options || {};
    const rows = Array.isArray(config.rows) ? config.rows : [];
    const field = typeof config.field === "string" ? config.field : "";
    const requestedDefault = Number(config.defaultCopies);
    const defaultCopies = Number.isFinite(requestedDefault) && requestedDefault > 0 ? requestedDefault : 1;
    const maxRowCopies = Number.isInteger(config.maxRowCopies) && config.maxRowCopies > 0 ? config.maxRowCopies : DEFAULT_MAX_ROW_COPIES;
    const maxTotalCopies = Number.isInteger(config.maxTotalCopies) && config.maxTotalCopies > 0 ? config.maxTotalCopies : DEFAULT_MAX_TOTAL_COPIES;
    const result = { map: [], truncated: false, rowTruncated: false, fallbackRows: 0 };
    if (!field || rows.length === 0) return result;

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex];
      const raw = row ? row[field] : undefined;
      const rawText = String(raw === undefined || raw === null ? "" : raw).trim();
      const parsed = parseInt(rawText, 10);
      let copies;
      if (!rawText || !Number.isFinite(parsed) || parsed <= 0) {
        result.fallbackRows++;
        copies = defaultCopies;
      } else {
        if (parsed > maxRowCopies) result.rowTruncated = true;
        copies = Math.min(parsed, maxRowCopies);
      }
      for (let copyIndex = 0; copyIndex < copies; copyIndex++) {
        if (result.map.length >= maxTotalCopies) {
          result.truncated = true;
          break;
        }
        result.map.push({ rowIndex: rowIndex, copyIndex: copyIndex, copies: copies });
      }
      if (result.truncated) break;
    }
    return result;
  }

  /** Clamp a virtual page index and return a fresh row/copy descriptor. */
  function resolveVirtualPage(map, virtualIndex) {
    const numeric = Number(virtualIndex);
    const safeIndex = Math.max(0, Number.isFinite(numeric) ? Math.trunc(numeric) : 0);
    if (!Array.isArray(map) || map.length === 0) return { rowIndex: safeIndex, copyIndex: 0, copies: 1 };
    const item = map[Math.min(safeIndex, map.length - 1)];
    return { rowIndex: item.rowIndex, copyIndex: item.copyIndex, copies: item.copies };
  }

  function firstObjectTypeError(objects, label) {
    for (let i = 0; i < objects.length; i++) {
      const obj = objects[i];
      if (!isPlainObject(obj) || typeof obj.type !== "string" || !obj.type) {
        return label + "第 " + (i + 1) + " 个对象缺少类型，无法恢复";
      }
    }
    return null;
  }

  /**
   * Compatibility-preserving validation used by App.io._prepareProjectData before any state changes.
   * Returns the existing user-facing error text, or null when the structure is loadable.
   * Legacy files may omit canvasData/settings/batch/previewData; optional null is treated as absent.
   */
  function getProjectLoadError(data) {
    if (!isPlainObject(data)) return "文件内容不是有效的项目对象";
    const optionalObjects = [
      ["settings", "项目设置"],
      ["dataSource", "数据源信息"],
      ["frozenData", "冻结数据"],
      ["previewData", "当前页预览"],
      ["batch", "批量页面"],
    ];
    for (const [key, label] of optionalObjects) {
      const value = data[key];
      if (value !== undefined && value !== null && !isPlainObject(value)) return label + "格式无效";
    }
    if (data.batch && data.batch.templateData !== undefined && data.batch.templateData !== null) {
      const template = data.batch.templateData;
      if (!isPlainObject(template) || !Array.isArray(template.objects)) return "批量页面模板格式无效";
    }
    if (data.canvasData !== undefined && data.canvasData !== null) {
      if (!isPlainObject(data.canvasData) || !Array.isArray(data.canvasData.objects)) return "画布缺少有效的对象列表";
      const error = firstObjectTypeError(data.canvasData.objects, "画布");
      if (error) return error;
    }
    if (data.batch?.templateData?.objects) {
      const error = firstObjectTypeError(data.batch.templateData.objects, "批量模板");
      if (error) return error;
    }
    if (data.previewData !== undefined && data.previewData !== null) {
      if (!isPlainObject(data.previewData) || !Array.isArray(data.previewData.objects)) return "当前页预览缺少有效的对象列表";
      const error = firstObjectTypeError(data.previewData.objects, "当前页预览");
      if (error) return error;
    }
    return null;
  }

  function collectObjectListIssues(objects, label, issues) {
    objects.forEach(function (obj, index) {
      const at = label + "第 " + (index + 1) + " 个对象";
      if (!isPlainObject(obj)) {
        issues.push(at + ": 不是有效对象");
        return;
      }
      if (typeof obj.type !== "string" || !obj.type.trim()) {
        issues.push(at + ": 缺少有效的 type");
      }
      if (obj.objects !== undefined) {
        if (!Array.isArray(obj.objects)) issues.push(at + ": 子对象列表 objects 应为数组");
        else collectObjectListIssues(obj.objects, at + "的子对象", issues);
      }
    });
  }

  function collectOverridesIssues(overrides, label, issues) {
    if (!isPlainObject(overrides)) {
      issues.push(label + ": 应为对象");
      return;
    }
    ["props", "content", "binding"].forEach(function (key) {
      const value = overrides[key];
      if (value !== undefined && value !== null && !isPlainObject(value)) issues.push(label + "." + key + " 应为对象");
    });
    ["removedIds", "order"].forEach(function (key) {
      const value = overrides[key];
      if (value !== undefined && value !== null && !Array.isArray(value)) issues.push(label + "." + key + " 应为数组");
    });
    if (overrides.added !== undefined && overrides.added !== null) {
      if (!Array.isArray(overrides.added)) issues.push(label + ".added 应为数组");
      else collectObjectListIssues(overrides.added, label + ".added ", issues);
    }
  }

  function collectBatchIssues(batch, label, issues) {
    if (batch.formatVersion !== undefined && batch.formatVersion !== null) {
      const version = Number(batch.formatVersion);
      if (!Number.isFinite(version) || version < 1) issues.push(label + ".formatVersion 应为正数");
    }
    if (batch.templateData !== undefined && batch.templateData !== null) {
      const template = batch.templateData;
      if (!isPlainObject(template) || !Array.isArray(template.objects)) {
        issues.push(label + ".templateData 缺少有效的 objects 数组");
      } else {
        collectObjectListIssues(template.objects, label + ".templateData ", issues);
      }
    }
    if (batch.identity !== undefined && batch.identity !== null) {
      if (!isPlainObject(batch.identity)) {
        issues.push(label + ".identity 应为对象");
      } else {
        ["sheet", "field"].forEach(function (key) {
          if (batch.identity[key] !== undefined && typeof batch.identity[key] !== "string") {
            issues.push(label + ".identity." + key + " 应为字符串");
          }
        });
      }
    }
    if (batch.instances === undefined || batch.instances === null) return;
    if (!Array.isArray(batch.instances)) {
      issues.push(label + ".instances 应为数组");
      return;
    }
    batch.instances.forEach(function (instance, index) {
      const at = label + ".instances 第 " + (index + 1) + " 项";
      if (!isPlainObject(instance)) {
        issues.push(at + ": 不是有效对象");
        return;
      }
      if (instance.overrides !== undefined && instance.overrides !== null) {
        collectOverridesIssues(instance.overrides, at + ".overrides", issues);
      }
    });
  }

  /**
   * Full read-only .paper structure report used by scripts/check-project.js.
   * Unknown extra fields are allowed for older/newer project compatibility.
   */
  function collectProjectStructureIssues(data, label) {
    const prefix = label || "";
    const issues = [];
    if (!isPlainObject(data)) {
      issues.push(prefix + ": 项目内容不是有效对象");
      return issues;
    }
    if (!isPlainObject(data.canvasData) || !Array.isArray(data.canvasData.objects)) {
      issues.push(prefix + ": 缺少有效的 canvasData.objects");
    } else {
      collectObjectListIssues(data.canvasData.objects, prefix + "画布 ", issues);
    }
    ["settings", "dataSource", "frozenData", "previewData", "batch"].forEach(function (key) {
      const value = data[key];
      if (value === undefined || value === null) return;
      if (!isPlainObject(value)) issues.push(prefix + ": " + key + " 格式无效（应为对象）");
    });
    if (isPlainObject(data.previewData)) {
      if (!Array.isArray(data.previewData.objects)) {
        issues.push(prefix + ": previewData 缺少有效的 objects 数组");
      } else {
        collectObjectListIssues(data.previewData.objects, prefix + "当前页预览 ", issues);
      }
    }
    if (isPlainObject(data.batch)) collectBatchIssues(data.batch, prefix + " batch", issues);
    return issues;
  }

  /** Convert physical paper millimetres to Fabric canvas pixels (96 DPI convention). */
  function computePaperPixelSize(widthMm, heightMm, mmToPx) {
    const width = Number(widthMm);
    const height = Number(heightMm);
    const factor = Number(mmToPx === undefined ? DEFAULT_MM_TO_PX : mmToPx);
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return { width: 0, height: 0 };
    const safeFactor = Number.isFinite(factor) && factor > 0 ? factor : DEFAULT_MM_TO_PX;
    return { width: width * safeFactor, height: height * safeFactor };
  }

  /** Integer pixel dimensions shown for PNG scale hints; invalid/zero scales produce zero. */
  function computeScaledPixelSize(width, height, scale) {
    const w = Number(width);
    const h = Number(height);
    const s = Number(scale === undefined ? 1 : scale);
    if (!Number.isFinite(w) || !Number.isFinite(h) || !Number.isFinite(s) || w <= 0 || h <= 0 || s <= 0) return { width: 0, height: 0 };
    return { width: Math.round(w * s), height: Math.round(h * s) };
  }

  /**
   * Build a truthful progress display from completed work units.
   * A non-positive total is indeterminate (percent 0, empty text); never fabricates percentages.
   * Input is never mutated.
   */
  function computeTaskProgress(done, total, unit) {
    const rawTotal = Number(total);
    const safeTotal = Number.isFinite(rawTotal) && rawTotal > 0 ? Math.trunc(rawTotal) : 0;
    const rawDone = Number(done);
    const safeDone = Number.isFinite(rawDone) && rawDone > 0 ? Math.trunc(rawDone) : 0;
    const clamped = safeTotal ? Math.min(safeDone, safeTotal) : safeDone;
    const percent = safeTotal ? Math.round((clamped / safeTotal) * 100) : 0;
    const label = typeof unit === "string" && unit ? unit : "页";
    return {
      done: clamped,
      total: safeTotal,
      determinate: safeTotal > 0,
      percent: percent,
      text: safeTotal ? "已处理 " + clamped + " / " + safeTotal + " " + label : "",
    };
  }

  /**
   * Comparison form used by history: treating empty prefixRaw/suffixRaw as equivalent to absence.
   * String input keeps the original fallback for invalid JSON; object input is never mutated.
   */
  function normalizeSnapshotForCompare(snapshot) {
    if (typeof snapshot !== "string") return JSON.stringify(snapshot);
    try {
      const value = JSON.parse(snapshot);
      const normalize = function (node) {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          node.forEach(normalize);
          return;
        }
        if (node.prefixRaw === "") delete node.prefixRaw;
        if (node.suffixRaw === "") delete node.suffixRaw;
        Object.keys(node).forEach(function (key) { normalize(node[key]); });
      };
      normalize(value);
      return JSON.stringify(value);
    } catch (error) {
      return snapshot;
    }
  }

  return {
    DEFAULT_MM_TO_PX,
    isPlainObject,
    hasAnyOwnKeys,
    cloneJson,
    mergeInstanceObjects,
    buildVirtualPageMap,
    resolveVirtualPage,
    getProjectLoadError,
    collectProjectStructureIssues,
    computePaperPixelSize,
    computeScaledPixelSize,
    computeTaskProgress,
    normalizeSnapshotForCompare,
  };
});
