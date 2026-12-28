const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startServer } = require('../helpers/static-server');
const { launchBrowser, openApp, waitForToast } = require('../helpers/browser');
const { readDownload } = require('../helpers/downloads');
const { businessView, normalizeProject } = require('../helpers/project-normalize');

const FIXTURES = path.resolve(__dirname, '../fixtures');
let server;
let browser;

test.before(async () => {
  server = await startServer();
  browser = await launchBrowser();
});
test.after(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
});

async function withApp(fn, options = {}) {
  const { context, page } = await openApp(browser, server.url, options);
  try {
    await fn(page);
    assert.deepEqual(page.pageErrors, [], '页面不应出现未捕获异常');
  } finally {
    await context.close();
  }
}

test('项目保存并重新加载：纸张、文字样式、图形、条码、表格、自定义属性与变量绑定保持一致', async () => {
  await withApp(async (page) => {
    const created = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      const paper = window.__psTest.setPaper(148, 210, false);
      const dataset = await window.__psTest.saveLocalDataset({
        name: '项目回归数据',
        tables: [{ name: 'Sheet1', fields: ['姓名', '编号'], rows: [{ 姓名: '张三', 编号: 'A-001' }, { 姓名: '李四', 编号: 'B-002' }] }],
      });
      if (!(await App.dataSource.loadLocalDataset(dataset.id))) throw new Error('测试数据加载失败');

      App.tools.addText();
      const text = App.canvas.getActiveObject();
      text.set({
        left: 40.25, top: 60.5, fontSize: 32, fontFamily: 'SourceHanSansCN', fontWeight: 'bold', fontStyle: 'italic',
        fill: '#1d4ed8', textAlign: 'center', charSpacing: 35, lineHeight: 1.25, angle: -8, opacity: 0.85,
        prefix: '客户：', suffix: '。', prefixRaw: '客户：', suffixRaw: '。',
      });
      text.dataBinding = { type: 'variable', sheet: 'Sheet1', field: '姓名' };
      text.rawContent = '';
      text.set('editable', false);
      App.history.saveState();

      App.tools.addShape('rect');
      const rect = App.canvas.getActiveObject();
      rect.set({ left: 110, top: 120, width: 180, height: 95, angle: 18, fill: '#f97316', opacity: 0.7, stroke: '#111827', strokeWidth: 2, rx: 8, ry: 8 });
      App.history.saveState();

      await App.tools.addBarcode();
      const barcode = App.canvas.getActiveObject();
      barcode.set({ left: 55, top: 185, angle: 0 });
      App.history.saveState();

      const cell = (textValue, binding) => {
        const value = App.tableEditor.createCell();
        value.text = textValue;
        value.fontFamily = 'SourceHanSansCN';
        value.fontSize = 15;
        value.textColor = '#0f172a';
        value.bg = '#f8fafc';
        value.borderColor = '#334155';
        value.borderWidth = 1;
        if (binding) value.dataBinding = binding;
        return value;
      };
      const table = await window.__psTest.addTable(2, 2, (r, c) => {
        if (r === 0) return cell(c === 0 ? '姓名' : '编号', null);
        return c === 0 ? cell('', { type: 'variable', sheet: 'Sheet1', field: '姓名' }) : cell('', { type: 'variable', sheet: 'Sheet1', field: '编号' });
      });
      table.set({ left: 310, top: 320, angle: 4 });
      App.history.saveState();

      App.batch.invalidate();
      await App.dataSource.renderPage(0);
      const snapshot = App.project.buildSnapshot({ includeDataSource: true });
      const live = window.__psTest.objects().map((o) => ({
        id: o.id, type: o.type, isTable: !!o.isTable, isBarcode: !!o.isBarcode, rawContent: o.rawContent, text: o.text,
        tableCells: o.isTable ? o.tableData.cells.map((row) => row.map((c) => c.text)) : undefined,
      }));
      return { datasetId: dataset.id, paper, snapshot, live };
    });
    assert.deepEqual(created.paper.w, 148);
    assert.deepEqual(created.paper.h, 210);
    const types = created.live.map((o) => o.type);
    assert.ok(types.includes('i-text'), '应包含文字');
    assert.ok(types.includes('rect'), '应包含图形');
    assert.ok(created.live.some((o) => o.isBarcode), '应包含条码');
    assert.ok(created.live.some((o) => o.isTable), '应包含表格');
    const boundBefore = created.live.find((o) => o.type === 'i-text');
    assert.equal(boundBefore.rawContent, '张三');

    const [download] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => App.io.saveProject())]);
    assert.match(download.suggestedFilename(), /\.paper$/);
    const savedText = (await readDownload(download)).toString('utf8');
    const savedFile = JSON.parse(savedText);
    assert.deepEqual(businessView(created.snapshot), businessView(savedFile), '保存入口写出的文件应等于当前工程快照');
    assert.ok(savedFile.thumbnail.startsWith('data:image/png;base64,'), '保存文件应带缩略图');

    const reloaded = await page.evaluate(async (text) => {
      // 在重新加载之前改动当前画布，确保后续状态确实来自保存文件。
      App.tools.addText();
      const file = new File([text], 'roundtrip.paper', { type: 'application/json' });
      const ok = await App.io.loadProject(file);
      const textObj = App.canvas.getObjects().find((o) => o.type === 'i-text');
      const tableObj = App.canvas.getObjects().find((o) => o.isTable);
      const snapshot = App.project.buildSnapshot({ includeDataSource: true });
      return {
        ok, snapshot,
        paper: { ...App.state.currentPaper },
        baseWidth: App.state.baseWidth, baseHeight: App.state.baseHeight,
        text: { rawContent: textObj.rawContent, text: textObj.text, fontFamily: textObj.fontFamily, fontSize: textObj.fontSize, fontWeight: textObj.fontWeight, fontStyle: textObj.fontStyle, fill: textObj.fill, angle: textObj.angle, opacity: textObj.opacity, dataBinding: textObj.dataBinding },
        tableCells: tableObj.tableData.cells.map((row) => row.map((c) => c.text)),
        tableBindings: tableObj.tableData.cells.flat().map((c) => c.dataBinding).filter(Boolean),
        loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
      };
    }, savedText);
    assert.equal(reloaded.ok, true);
    assert.equal(reloaded.loadingHidden, true);
    assert.deepEqual(reloaded.paper, { w: 148, h: 210 });
    assert.ok(Math.abs(reloaded.baseWidth - 148 * 3.7795) < 0.001);
    assert.equal(reloaded.text.rawContent, '张三');
    assert.equal(reloaded.text.text, '客户：张三。');
    assert.deepEqual(reloaded.text.dataBinding, { type: 'variable', sheet: 'Sheet1', field: '姓名' });
    assert.equal(reloaded.text.fontWeight, 'bold');
    assert.equal(reloaded.text.fontStyle, 'italic');
    assert.equal(reloaded.text.fill, '#1d4ed8');
    assert.equal(reloaded.text.fontFamily, 'SourceHanSansCN');
    assert.equal(reloaded.tableBindings.length, 2);
    assert.deepEqual(normalizeProject(reloaded.snapshot), normalizeProject(savedFile), '规范化后的项目数据（忽略时间戳、缩略图、临时会话）应一致');
    assert.deepEqual(businessView(reloaded.snapshot), businessView(savedFile));
    assert.deepEqual(reloaded.tableCells[1], ['张三', 'A-001'], '表格中的字段绑定应随数据源解析');

    const switched = await page.evaluate(async () => {
      await App.dataSource.renderPage(1);
      const textObj = App.canvas.getObjects().find((o) => o.type === 'i-text');
      return { raw: textObj.rawContent, text: textObj.text, binding: textObj.dataBinding, pages: App.dataSource.calculateTotalPages() };
    });
    assert.equal(switched.raw, '李四', '重新加载后变量绑定应继续响应数据页切换');
    assert.equal(switched.text, '客户：李四。');
    assert.equal(switched.pages, 2);
    assert.equal(switched.binding.field, '姓名');
  }, { suspendDraft: true });
});

test('旧项目缺少版本、缩略图、数据源、批量信息和部分设置时仍能加载', async () => {
  await withApp(async (page) => {
    const legacy = JSON.parse(fs.readFileSync(path.join(FIXTURES, 'legacy-minimal.paper'), 'utf8'));
    const ok = await page.evaluate(async (data) => {
      const file = new File([JSON.stringify(data)], 'legacy-minimal.paper', { type: 'application/json' });
      return await App.io.loadProject(file);
    }, legacy);
    assert.equal(ok, true);
    const loaded = await page.evaluate(() => ({
      objects: window.__psTest.objects().map((o) => ({ type: o.type, id: o.id, text: o.text, left: o.left, top: o.top, fontSize: o.fontSize, printBackground: o.printBackground })),
      paper: { ...App.state.currentPaper }, paperSize: document.getElementById('paperSize').value, paperType: App.state.paperType,
      dataSourceActive: App.state.dataSource.isActive, batchTemplate: App.state.batch.templateData,
      loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
    }));
    assert.equal(loaded.objects.length, 1);
    assert.equal(loaded.objects[0].type, 'i-text');
    assert.equal(loaded.objects[0].text, '旧项目文字');
    assert.equal(loaded.objects[0].id, 'legacy-title');
    assert.equal(loaded.objects[0].printBackground, false);
    assert.equal(loaded.objects[0].fontSize, 24);
    assert.equal(loaded.paperSize, 'A5');
    assert.equal(loaded.paperType, 'ruled');
    assert.deepEqual(loaded.paper, { w: 148, h: 210 });
    assert.equal(loaded.dataSourceActive, false);
    assert.equal(loaded.batchTemplate, null);
    assert.equal(loaded.loadingHidden, true);
  }, { suspendDraft: true });
});

test('无效项目文件加载失败时保留当前画布，之后仍可加载正常项目', async () => {
  await withApp(async (page) => {
    const before = await page.evaluate(async () => {
      App.tools.addText();
      const obj = App.canvas.getActiveObject();
      obj.rawContent = '原有设计不可丢失';
      obj.set('text', '原有设计不可丢失');
      App.history.saveState();
      return JSON.stringify(App.project.buildSnapshot({ includeDataSource: true }));
    });
    const invalidText = fs.readFileSync(path.join(FIXTURES, 'invalid-object.paper'), 'utf8');
    const failed = await page.evaluate(async (text) => {
      const file = new File([text], 'invalid-object.paper', { type: 'application/json' });
      const ok = await App.io.loadProject(file);
      return {
        ok, text: App.canvas.getObjects().map((o) => o.text).filter(Boolean),
        toast: document.getElementById('canvasToastContainer').innerText,
        loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        renderOnAddRemove: App.canvas.renderOnAddRemove, suspendRender: !!App.paper._suspendRender, historyLocked: App.history.locked,
      };
    }, invalidText);
    assert.equal(failed.ok, false);
    assert.deepEqual(failed.text, ['原有设计不可丢失']);
    assert.match(failed.toast, /当前设计已保留/);
    assert.match(failed.toast, /无法恢复|对象|加载失败/);
    assert.equal(failed.loadingHidden, true);
    assert.equal(failed.renderOnAddRemove, true);
    assert.equal(failed.suspendRender, false);
    assert.equal(failed.historyLocked, false);

    const malformed = await page.evaluate(async () => {
      const ok = await App.io.loadProject(new File(['{not-json'], 'broken.paper'));
      return { ok, text: App.canvas.getObjects().map((o) => o.text).filter(Boolean), toast: document.getElementById('canvasToastContainer').innerText };
    });
    assert.equal(malformed.ok, false);
    assert.deepEqual(malformed.text, ['原有设计不可丢失']);
    assert.match(malformed.toast, /JSON/);

    const normal = await page.evaluate(async (snapshotText) => {
      const data = JSON.parse(snapshotText);
      data.canvasData.objects[0].rawContent = '重新加载成功';
      data.canvasData.objects[0].text = '重新加载成功';
      const ok = await App.io.loadProjectData(data);
      return { ok, text: App.canvas.getObjects().map((o) => o.text).filter(Boolean) };
    }, before);
    assert.equal(normal.ok, true);
    assert.deepEqual(normal.text, ['重新加载成功']);
  }, { suspendDraft: true });
});

test('创建、修改、删除后撤销与重做可逆，撤销后的新操作会丢弃旧重做分支', async () => {
  await withApp(async (page) => {
    const result = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      const snap = () => ({ index: App.history.index, length: App.history.stack.length, texts: App.canvas.getObjects().filter((o) => !o.isGrid).map((o) => o.rawContent ?? o.text ?? '') });
      App.history.reset();
      const out = {};
      out.baseline = snap();
      App.tools.addText();
      const obj = App.canvas.getActiveObject();
      out.created = snap();
      await App.history.undo();
      out.undoCreate = snap();
      await App.history.redo();
      out.redoCreate = snap();
      const active = App.canvas.getActiveObject() || App.canvas.getObjects()[0];
      App.canvas.setActiveObject(active);
      active.rawContent = '第二版';
      active.set({ text: '第二版', left: active.left + 88 });
      App.canvas.fire('object:modified', { target: active });
      out.modifiedAgain = snap();
      await App.history.undo();
      out.undoModify = snap();
      await App.history.redo();
      out.redoModify = snap();
      const toDelete = App.canvas.getObjects().find((o) => o.type === 'i-text');
      App.canvas.setActiveObject(toDelete);
      await App.tools.deleteActive();
      out.deleted = snap();
      await App.history.undo();
      out.undoDelete = snap();
      await App.history.redo();
      out.redoDelete = snap();
      // 回到创建后的状态，然后执行新操作，原重做分支应按现有设计被截断。
      await App.history.undo();
      await App.history.undo();
      await App.history.undo();
      const beforeBranch = snap();
      App.tools.addShape('rect');
      const afterBranch = snap();
      const redoResult = await App.history.redo();
      out.branch = { beforeBranch, afterBranch, redoResult, afterRedo: snap(), types: App.canvas.getObjects().filter((o) => !o.isGrid).map((o) => o.type) };
      return out;
    });
    assert.equal(result.baseline.texts.length, 0);
    assert.deepEqual(result.created.texts, ['双击编辑文本']);
    assert.equal(result.created.index, 1);
    assert.deepEqual(result.undoCreate.texts, []);
    assert.equal(result.undoCreate.index, 0);
    assert.deepEqual(result.redoCreate.texts, ['双击编辑文本']);
    assert.deepEqual(result.modifiedAgain.texts, ['第二版']);
    assert.equal(result.modifiedAgain.index, 2);
    assert.equal(result.modifiedAgain.length, 3);
    assert.deepEqual(result.undoModify.texts, ['双击编辑文本']);
    assert.equal(result.undoModify.index, 1);
    assert.deepEqual(result.redoModify.texts, ['第二版']);
    assert.equal(result.redoModify.index, 2);
    assert.deepEqual(result.deleted.texts, []);
    assert.deepEqual(result.undoDelete.texts, ['第二版']);
    assert.deepEqual(result.redoDelete.texts, []);
    assert.deepEqual(result.branch.beforeBranch.texts, []);
    assert.equal(result.branch.afterBranch.length, 2, '撤销后的新操作应截断原重做分支');
    assert.deepEqual(result.branch.types, ['rect']);
    assert.equal(result.branch.redoResult, false);
    assert.equal(result.branch.afterRedo.index, result.branch.afterBranch.index);
    assert.deepEqual(result.branch.afterRedo.texts, ['']);
  }, { suspendDraft: true });
});
