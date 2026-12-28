const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const checker = require("../../scripts/check-project");

function makeFixture(t, manifest, papers = {}, options = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "paperstudio-check-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "static"), { recursive: true });
  fs.mkdirSync(path.join(root, "templates"), { recursive: true });
  fs.writeFileSync(path.join(root, "static/app.js"), options.appJs ?? '"use strict";\n');
  fs.writeFileSync(
    path.join(root, "templates/templates.json"),
    typeof manifest === "string" ? manifest : JSON.stringify(manifest, null, 2),
    { encoding: "utf8" },
  );
  fs.mkdirSync(path.join(root, "templates/thumbs"), { recursive: true });
  for (const [rel, content] of Object.entries(papers)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, typeof content === "string" ? content : JSON.stringify(content, null, 2));
  }
  return root;
}

function standardManifest(entries = []) {
  return [
    {
      id: "tpl_1",
      name: "标准模板",
      thumbnail: "./templates/thumbs/tpl_1.png",
      url: "./templates/tpl_1.paper",
    },
    ...entries,
  ];
}

function validPaper() {
  return {
    version: 1,
    timestamp: 1700000000000,
    canvasData: { objects: [{ type: "text", text: "标题" }] },
  };
}

function captureConsole(fn) {
  const logs = [];
  const errors = [];
  const originalLog = console.log;
  const originalError = console.error;
  console.log = (...args) => logs.push(args.join(" "));
  console.error = (...args) => errors.push(args.join(" "));
  try {
    return { code: fn(), logs, errors };
  } finally {
    console.log = originalLog;
    console.error = originalError;
  }
}

test("正常模板清单、空白纸模板、资源路径与 .paper 结构通过检查", (t) => {
  const root = makeFixture(
    t,
    standardManifest([{ id: "blank_a4", name: "空白 A4", thumbnail: "./templates/thumbs/blank_a4.svg" }]),
    {
      "templates/tpl_1.paper": validPaper(),
      "templates/thumbs/tpl_1.png": "",
      "templates/thumbs/blank_a4.svg": "",
    },
  );
  assert.deepEqual(checker.runCheck(root), { ok: true, issues: [] });
  assert.deepEqual(checker.runCheck(checker.PROJECT_ROOT), { ok: true, issues: [] });
});

test("重复 id 被明确指出", (t) => {
  const root = makeFixture(
    t,
    standardManifest([{ id: "tpl_1", name: "另一模板", thumbnail: "./templates/thumbs/tpl_1.png" }]),
    {
      "templates/tpl_1.paper": validPaper(),
      "templates/thumbs/tpl_1.png": "",
    },
  );
  const { ok, issues } = checker.runCheck(root);
  assert.equal(ok, false);
  assert.ok(issues.some((issue) => issue.includes("id 重复") && issue.includes("tpl_1")), issues.join("\n"));
});

test("缺少 id 或 name 的清单条目被拒绝", (t) => {
  const root = makeFixture(
    t,
    [
      { id: "  ", name: "无 id", thumbnail: "./templates/thumbs/tpl_1.png" },
      { id: "no_name", name: "", thumbnail: "./templates/thumbs/tpl_1.png", url: null },
    ],
    { "templates/thumbs/tpl_1.png": "" },
  );
  const issues = checker.checkManifest(root);
  assert.ok(issues.some((issue) => issue.includes("缺少有效的 id")), issues.join("\n"));
  assert.ok(issues.some((issue) => issue.includes("缺少有效的 name")), issues.join("\n"));
  assert.ok(issues.some((issue) => issue.includes("url 路径为空")), issues.join("\n"));
});

test("缺失缩略图被明确指出", (t) => {
  const root = makeFixture(t, standardManifest(), { "templates/tpl_1.paper": validPaper() });
  const { ok, issues } = checker.runCheck(root);
  assert.equal(ok, false);
  assert.ok(
    issues.some((issue) => issue.includes("thumbnail") && issue.includes("templates/thumbs/tpl_1.png")),
    issues.join("\n"),
  );
});

test("缺失 .paper 文件被明确指出", (t) => {
  const root = makeFixture(t, standardManifest(), { "templates/thumbs/tpl_1.png": "" });
  const { ok, issues } = checker.runCheck(root);
  assert.equal(ok, false);
  assert.ok(issues.some((issue) => issue.includes("url") && issue.includes("templates/tpl_1.paper")), issues.join("\n"));
});

test("JSON 损坏时指出具体文件与原因", (t) => {
  const root = makeFixture(t, "{not json", { "templates/tpl_1.paper": "{" });
  const { ok, issues } = checker.runCheck(root);
  assert.equal(ok, false);
  assert.ok(issues.some((issue) => issue.includes("templates/templates.json") && issue.includes("JSON 解析失败")), issues.join("\n"));
  assert.ok(issues.some((issue) => issue.includes("templates/tpl_1.paper") && issue.includes("JSON 解析失败")), issues.join("\n"));
});

test("合法旧版项目缺少可选字段时仍能通过检查且不被改写", (t) => {
  const data = {
    version: 1,
    canvasData: { objects: [{ type: "rect", left: 10, top: 20, width: 100, height: 50 }] },
  };
  const snapshot = JSON.stringify(data);
  assert.deepEqual(checker.checkPaperData(data, "legacy.paper"), []);
  assert.equal(JSON.stringify(data), snapshot);
  const root = makeFixture(t, [], { "templates/legacy.paper": data });
  assert.deepEqual(checker.runCheck(root), { ok: true, issues: [] });
  assert.equal(fs.readFileSync(path.join(root, "templates/legacy.paper"), "utf8"), JSON.stringify(data, null, 2));
});

test("缺少 canvasData.objects 或对象 type 无效时被指出", () => {
  const issues = checker.checkPaperData({ canvasData: { objects: "bad" } }, "no-list.paper");
  assert.ok(issues.some((issue) => issue.includes("canvasData.objects")), issues.join("\n"));
  const badObjects = checker.checkPaperData(
    {
      canvasData: {
        objects: [
          { type: "" },
          { left: 1 },
          { type: "group", objects: [{ type: "rect" }, { type: "" }] },
          { type: "group", objects: "bad" },
        ],
      },
    },
    "bad.paper",
  );
  assert.equal(badObjects.filter((issue) => issue.includes("缺少有效的 type")).length, 3, badObjects.join("\n"));
  assert.ok(badObjects.some((issue) => issue.includes("子对象列表 objects 应为数组")), badObjects.join("\n"));
  assert.deepEqual(checker.checkPaperData(null, "null.paper"), ["null.paper: 项目内容不是有效对象"]);
});

test("batch 与 previewData 结构异常被指出，旧版缺省或 null 保持兼容", () => {
  const data = {
    canvasData: { objects: [{ type: "" }, { left: 1 }] },
    previewData: { objects: [{ type: "text" }] },
    batch: { templateData: { objects: [{ type: "i-text" }] }, instances: "bad" },
  };
  const issues = checker.checkPaperData(data, "bad.paper");
  assert.ok(issues.some((issue) => issue.includes("缺少有效的 type")), issues.join("\n"));
  assert.ok(issues.some((issue) => issue.includes("batch.instances")), issues.join("\n"));
  assert.equal(checker.checkPaperData({ ...validPaper(), previewData: { objects: "bad" } }, "x.paper").length, 1);
  assert.deepEqual(checker.checkPaperData({ ...validPaper(), batch: { templateData: null } }, "x.paper"), []);
  assert.deepEqual(
    checker.checkPaperData({ ...validPaper(), previewData: null, batch: null, settings: null, dataSource: null, frozenData: null }, "x.paper"),
    [],
  );
  const badBatch = checker.checkPaperData(
    {
      ...validPaper(),
      previewData: { objects: [{ type: "" }] },
      batch: {
        formatVersion: "old",
        templateData: { objects: [{ type: "" }] },
        identity: { sheet: 1 },
        instances: [null, { overrides: { props: [], added: [{ type: "" }], removedIds: "bad", order: {} } }],
      },
    },
    "batch.paper",
  );
  assert.ok(badBatch.some((issue) => issue.includes("formatVersion")), badBatch.join("\n"));
  assert.ok(badBatch.some((issue) => issue.includes("identity.sheet")), badBatch.join("\n"));
  assert.ok(badBatch.some((issue) => issue.includes("instances 第 1 项")), badBatch.join("\n"));
  assert.ok(badBatch.some((issue) => issue.includes("overrides.props 应为对象")), badBatch.join("\n"));
  assert.ok(badBatch.some((issue) => issue.includes("overrides.removedIds 应为数组")), badBatch.join("\n"));
  assert.ok(badBatch.some((issue) => issue.includes("overrides.added 第 1 个对象: 缺少有效的 type")), badBatch.join("\n"));
  const legacyBatch = checker.checkPaperData(
    { canvasData: { objects: [] }, batch: { templateData: { objects: [] }, instances: [{ id: "old", overrides: { props: {} } }] } },
    "legacy-batch.paper",
  );
  assert.deepEqual(legacyBatch, []);
});

test("非法资源路径被拒绝", (t) => {
  const root = makeFixture(t, standardManifest(), {
    "templates/tpl_1.paper": validPaper(),
    "templates/thumbs/tpl_1.png": "",
  });
  assert.deepEqual(checker.checkManifest(root), []);
  const bad = [
    standardManifest([{ id: "x", name: "越界", thumbnail: "../outside.png" }]),
    [{ id: "x", name: "无前缀", thumbnail: "templates/thumbs/x.png" }],
    [{ id: "x", name: "目录回溯", thumbnail: "./templates/thumbs/../../outside.png" }],
    [{ id: "x", name: "当前目录", thumbnail: "./templates/./x.png" }],
    [{ id: "x", name: "反斜杠", thumbnail: "./templates\\thumbs\\x.png" }],
  ];
  bad.forEach((manifest) => {
    const badRoot = makeFixture(t, manifest, {});
    const issues = checker.checkManifest(badRoot);
    assert.ok(issues.length > 0, JSON.stringify(manifest));
  });
});

test("static/app.js 语法错误被明确指出", (t) => {
  const root = makeFixture(t, [], {}, { appJs: "function broken( {\n" });
  const issues = checker.checkJsSyntax(root);
  assert.equal(issues.length, 1);
  assert.ok(issues[0].includes("static/app.js") && issues[0].includes("语法检查失败"), issues[0]);
  const result = checker.runCheck(root);
  assert.equal(result.ok, false);
  assert.ok(result.issues.some((issue) => issue.includes("static/app.js: 语法检查失败")));
});

test("CLI 入口遇到错误夹具时输出具体问题并返回非零退出码", (t) => {
  const root = makeFixture(t, standardManifest(), { "templates/thumbs/tpl_1.png": "" });
  const failed = captureConsole(() => checker.main(["--root", root]));
  assert.equal(failed.code, 1);
  assert.ok(failed.errors.some((line) => line.includes("检查失败")), failed.errors.join("\n"));
  assert.ok(failed.errors.some((line) => line.includes("templates/tpl_1.paper")), failed.errors.join("\n"));
  const okRoot = makeFixture(t, standardManifest(), {
    "templates/tpl_1.paper": validPaper(),
    "templates/thumbs/tpl_1.png": "",
  });
  const passed = captureConsole(() => checker.main(["--root", okRoot]));
  assert.equal(passed.code, 0);
  assert.match(passed.logs.join("\n"), /检查通过/);
  const badArg = captureConsole(() => checker.main(["--unknown"]));
  assert.equal(badArg.code, 1);
  assert.ok(badArg.errors.some((line) => line.includes("未知参数")), badArg.errors.join("\n"));
});
