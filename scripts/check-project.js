#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const MANIFEST_REL = "templates/templates.json";
const TEMPLATE_PREFIX = "./templates/";
const APP_JS_REL = "static/app.js";

function isPlainObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

// 模板清单和 .paper 中的路径统一使用正斜杠，便于跨平台静态托管。
function resolveTemplateAsset(rootDir, value) {
  if (typeof value !== "string" || !value.trim()) {
    return { ok: false, reason: "路径为空" };
  }
  if (value !== value.trim()) {
    return { ok: false, reason: `路径不能包含首尾空白：${value}` };
  }
  if (!value.startsWith(TEMPLATE_PREFIX)) {
    return { ok: false, reason: `路径必须以 ${TEMPLATE_PREFIX} 开头：${value}` };
  }
  if (value.includes("\\") || value.includes("//") || /[?#\u0000-\u001f]/.test(value)) {
    return { ok: false, reason: `路径包含非法片段：${value}` };
  }
  const segments = value.slice(TEMPLATE_PREFIX.length).split("/");
  if (segments.some((segment) => !segment || segment === "." || segment === "..")) {
    return { ok: false, reason: `路径包含非法片段：${value}` };
  }
  const templatesDir = path.resolve(rootDir, "templates");
  const abs = path.resolve(rootDir, value);
  const relativeToTemplates = path.relative(templatesDir, abs);
  if (!relativeToTemplates || relativeToTemplates.startsWith("..") || path.isAbsolute(relativeToTemplates)) {
    return { ok: false, reason: `路径超出模板目录：${value}` };
  }
  return { ok: true, abs, display: `templates/${segments.join("/")}` };
}

function checkRegularFile(fsImpl, abs, display) {
  let stat;
  try {
    stat = fsImpl.statSync(abs);
  } catch (error) {
    return `指向的文件不存在：${display}`;
  }
  if (!stat.isFile()) return `指向的路径不是文件：${display}`;
  return "";
}

function checkManifest(rootDir, fsImpl = fs) {
  const issues = [];
  const manifestPath = path.join(rootDir, MANIFEST_REL);
  let text;
  try {
    text = fsImpl.readFileSync(manifestPath, "utf8");
  } catch (error) {
    issues.push(`${MANIFEST_REL}: 无法读取（${error.message}）`);
    return issues;
  }
  let manifest;
  try {
    manifest = JSON.parse(text);
  } catch (error) {
    issues.push(`${MANIFEST_REL}: JSON 解析失败（${error.message}）`);
    return issues;
  }
  if (!Array.isArray(manifest)) {
    issues.push(`${MANIFEST_REL}: 顶层应为数组`);
    return issues;
  }
  const seenIds = new Set();
  manifest.forEach((entry, index) => {
    const at = `${MANIFEST_REL}[${index}]`;
    if (!isPlainObject(entry)) {
      issues.push(`${at}: 条目不是有效对象`);
      return;
    }
    const id = entry.id;
    const label = `${at} (${typeof id === "string" && id.trim() ? id : "无 id"})`;
    if (typeof id !== "string" || !id.trim()) {
      issues.push(`${label}: 缺少有效的 id`);
    } else if (id !== id.trim()) {
      issues.push(`${label}: id 不能包含首尾空白`);
    } else if (seenIds.has(id)) {
      issues.push(`${label}: id 重复（${id}）`);
    } else {
      seenIds.add(id);
    }
    if (typeof entry.name !== "string" || !entry.name.trim()) {
      issues.push(`${label}: 缺少有效的 name`);
    }
    for (const field of ["thumbnail", "url"]) {
      // 空白纸模板允许没有 url；其余条目仍校验 url 指向的 .paper 文件。
      if (field === "url" && entry.url === undefined) continue;
      const resolved = resolveTemplateAsset(rootDir, entry[field]);
      if (!resolved.ok) {
        issues.push(`${label}: ${field} ${resolved.reason}`);
        continue;
      }
      if (field === "url" && !resolved.abs.toLowerCase().endsWith(".paper")) {
        issues.push(`${label}: url 必须指向 .paper 文件：${entry.url}`);
        continue;
      }
      const fileIssue = checkRegularFile(fsImpl, resolved.abs, resolved.display);
      if (fileIssue) issues.push(`${label}: ${field} ${fileIssue}`);
    }
  });
  return issues;
}

function checkObjectList(objects, label, issues) {
  objects.forEach((obj, index) => {
    const at = `${label}第 ${index + 1} 个对象`;
    if (!isPlainObject(obj)) {
      issues.push(`${at}: 不是有效对象`);
      return;
    }
    if (typeof obj.type !== "string" || !obj.type.trim()) {
      issues.push(`${at}: 缺少有效的 type`);
    }
    if (obj.objects !== undefined) {
      if (!Array.isArray(obj.objects)) {
        issues.push(`${at}: 子对象列表 objects 应为数组`);
      } else {
        checkObjectList(obj.objects, `${at}的子对象`, issues);
      }
    }
  });
}

function checkOverrides(overrides, label, issues) {
  if (!isPlainObject(overrides)) {
    issues.push(`${label}: 应为对象`);
    return;
  }
  for (const key of ["props", "content", "binding"]) {
    const value = overrides[key];
    if (value !== undefined && value !== null && !isPlainObject(value)) {
      issues.push(`${label}.${key} 应为对象`);
    }
  }
  for (const key of ["removedIds", "order"]) {
    const value = overrides[key];
    if (value !== undefined && value !== null && !Array.isArray(value)) {
      issues.push(`${label}.${key} 应为数组`);
    }
  }
  if (overrides.added !== undefined && overrides.added !== null) {
    if (!Array.isArray(overrides.added)) {
      issues.push(`${label}.added 应为数组`);
    } else {
      checkObjectList(overrides.added, `${label}.added `, issues);
    }
  }
}

function checkBatch(batch, label, issues) {
  if (batch.formatVersion !== undefined && batch.formatVersion !== null) {
    const version = Number(batch.formatVersion);
    if (!Number.isFinite(version) || version < 1) issues.push(`${label}.formatVersion 应为正数`);
  }
  if (batch.templateData !== undefined && batch.templateData !== null) {
    const template = batch.templateData;
    if (!isPlainObject(template) || !Array.isArray(template.objects)) {
      issues.push(`${label}.templateData 缺少有效的 objects 数组`);
    } else {
      checkObjectList(template.objects, `${label}.templateData `, issues);
    }
  }
  if (batch.identity !== undefined && batch.identity !== null) {
    if (!isPlainObject(batch.identity)) {
      issues.push(`${label}.identity 应为对象`);
    } else {
      for (const key of ["sheet", "field"]) {
        if (batch.identity[key] !== undefined && typeof batch.identity[key] !== "string") {
          issues.push(`${label}.identity.${key} 应为字符串`);
        }
      }
    }
  }
  if (batch.instances === undefined || batch.instances === null) return;
  if (!Array.isArray(batch.instances)) {
    issues.push(`${label}.instances 应为数组`);
    return;
  }
  batch.instances.forEach((instance, index) => {
    const at = `${label}.instances 第 ${index + 1} 项`;
    if (!isPlainObject(instance)) {
      issues.push(`${at}: 不是有效对象`);
      return;
    }
    if (instance.overrides !== undefined && instance.overrides !== null) {
      checkOverrides(instance.overrides, `${at}.overrides`, issues);
    }
  });
}

function checkPaperData(data, label) {
  const issues = [];
  if (!isPlainObject(data)) {
    issues.push(`${label}: 项目内容不是有效对象`);
    return issues;
  }
  if (!isPlainObject(data.canvasData) || !Array.isArray(data.canvasData.objects)) {
    issues.push(`${label}: 缺少有效的 canvasData.objects`);
  } else {
    checkObjectList(data.canvasData.objects, `${label}画布 `, issues);
  }
  for (const key of ["settings", "dataSource", "frozenData", "previewData", "batch"]) {
    const value = data[key];
    if (value === undefined || value === null) continue;
    if (!isPlainObject(value)) {
      issues.push(`${label}: ${key} 格式无效（应为对象）`);
    }
  }
  if (isPlainObject(data.previewData)) {
    if (!Array.isArray(data.previewData.objects)) {
      issues.push(`${label}: previewData 缺少有效的 objects 数组`);
    } else {
      checkObjectList(data.previewData.objects, `${label}当前页预览 `, issues);
    }
  }
  if (isPlainObject(data.batch)) {
    checkBatch(data.batch, `${label} batch`, issues);
  }
  return issues;
}

function checkPaperFile(rootDir, relPath, fsImpl = fs) {
  const display = String(relPath).split(path.sep).join("/");
  const abs = path.resolve(rootDir, relPath);
  let text;
  try {
    text = fsImpl.readFileSync(abs, "utf8");
  } catch (error) {
    return [`${display}: 无法读取（${error.message}）`];
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return [`${display}: JSON 解析失败（${error.message}）`];
  }
  return checkPaperData(data, display);
}

function checkAllPapers(rootDir, fsImpl = fs) {
  const dir = path.join(rootDir, "templates");
  let entries;
  try {
    entries = fsImpl.readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    return [`templates/: 无法读取模板目录（${error.message}）`];
  }
  const issues = [];
  entries
    .filter((entry) => (entry.isFile() || entry.isSymbolicLink()) && entry.name.toLowerCase().endsWith(".paper"))
    .map((entry) => entry.name)
    .sort()
    .forEach((name) => {
      issues.push(...checkPaperFile(rootDir, `templates/${name}`, fsImpl));
    });
  return issues;
}

// 与 node --check 同样只做脚本语法编译，不执行应用代码，也不依赖再派生 Node 进程。
function checkJsSyntax(rootDir, fsImpl = fs) {
  const abs = path.resolve(rootDir, APP_JS_REL);
  let source;
  try {
    source = fsImpl.readFileSync(abs, "utf8");
  } catch (error) {
    return [`${APP_JS_REL}: 无法读取（${error.message}）`];
  }
  try {
    new vm.Script(source, { filename: APP_JS_REL });
    return [];
  } catch (error) {
    return [`${APP_JS_REL}: 语法检查失败（${error.message}）`];
  }
}

function runCheck(rootDir = PROJECT_ROOT, fsImpl = fs) {
  const issues = [
    ...checkJsSyntax(rootDir, fsImpl),
    ...checkManifest(rootDir, fsImpl),
    ...checkAllPapers(rootDir, fsImpl),
  ];
  return { ok: issues.length === 0, issues };
}

function main(argv = process.argv.slice(2)) {
  let rootDir = PROJECT_ROOT;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--root" && argv[i + 1]) {
      rootDir = path.resolve(argv[++i]);
    } else {
      console.error(`未知参数：${argv[i]}`);
      return 1;
    }
  }
  const { ok, issues } = runCheck(rootDir);
  if (ok) {
    console.log("检查通过：JavaScript 语法、模板清单、模板资源与 .paper 结构均正常");
    return 0;
  }
  console.error(`检查失败，共 ${issues.length} 项问题：`);
  issues.forEach((issue) => console.error(`  - ${issue}`));
  return 1;
}

if (require.main === module) {
  process.exitCode = main();
}

module.exports = {
  PROJECT_ROOT,
  checkManifest,
  checkPaperData,
  checkPaperFile,
  checkAllPapers,
  checkJsSyntax,
  runCheck,
  main,
};
