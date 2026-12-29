const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startServer } = require('../helpers/static-server');
const { launchBrowser, openApp } = require('../helpers/browser');
const { readDownload } = require('../helpers/downloads');
const { businessView } = require('../helpers/project-normalize');

const FIXTURES = path.resolve(__dirname, '../fixtures');
const CSV = fs.readFileSync(path.join(FIXTURES, 'customers.csv'), 'utf8');
let server;
let browser;
test.before(async () => { server = await startServer(); browser = await launchBrowser(); });
test.after(async () => { if (browser) await browser.close(); if (server) await server.close(); });
async function withApp(fn, options = {}) {
  const { context, page } = await openApp(browser, server.url, options);
  try { await fn(page); assert.deepEqual(page.pageErrors, []); } finally { await context.close(); }
}

test('草稿写入失败时明确提示、不误报成功、不打断编辑，且保存项目仍可用', async () => {
  await withApp(async (page) => {
    const failed = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      window.__realIdbSet = idbKeyval.set;
      idbKeyval.set = async (key, value) => {
        if (key === App.draft.storageKey) {
          const error = new Error('模拟存储空间不足');
          error.name = 'QuotaExceededError';
          throw error;
        }
        return window.__realIdbSet.call(idbKeyval, key, value);
      };
      App.tools.addText();
      let text = App.canvas.getActiveObject();
      text.rawContent = '失败期间继续编辑';
      text.set('text', '失败期间继续编辑');
      App.history.saveState();
      const first = await App.draft.save();
      const afterFirst = {
        first, lastError: App.draft.lastError && App.draft.lastError.message, hasPending: App.draft.hasPending, lastSavedAt: App.draft.lastSavedAt,
        statusHidden: document.getElementById('draftSaveStatus').classList.contains('hidden'),
        statusText: document.getElementById('draftSaveStatus').innerText,
        toast: document.getElementById('canvasToastContainer').innerText,
      };
      await window.__psTest.wait(20);
      const second = await App.draft.save();
      const failureToasts = Array.from(document.querySelectorAll('#canvasToastContainer .toastify')).filter((el) => el.innerText.includes('自动保存草稿失败')).length;
      // 写入仍失败时继续编辑，内容不应被回滚或清空。
      App.tools.addShape('rect');
      text = App.canvas.getObjects().find((o) => o.type === 'i-text');
      text.rawContent = '失败后继续修改';
      text.set('text', '失败后继续修改');
      App.history.saveState();
      const storedAfterFailure = await idbKeyval.get(App.draft.storageKey);
      return {
        first, second, afterFirst, failureToasts, storedAfterFailure,
        objectCount: App.canvas.getObjects().filter((o) => !o.isGrid).length,
        text: text.text, statusStillVisible: !document.getElementById('draftSaveStatus').classList.contains('hidden'),
        lastSavedAtAfterEdits: App.draft.lastSavedAt,
      };
    });
    assert.equal(failed.first, false);
    assert.equal(failed.second, false);
    assert.match(failed.afterFirst.lastError, /存储空间不足/);
    assert.equal(failed.afterFirst.hasPending, true, '写入失败不能把待保存状态标记为完成');
    assert.equal(failed.afterFirst.lastSavedAt, null, '写入失败不能更新保存成功时间');
    assert.equal(failed.afterFirst.statusHidden, false);
    assert.match(failed.afterFirst.statusText, /草稿保存失败/);
    assert.match(failed.afterFirst.toast, /自动保存草稿失败/);
    assert.match(failed.afterFirst.toast, /保存/);
    assert.equal(failed.failureToasts, 1, '同类草稿写入错误应合并提示');
    assert.equal(failed.storedAfterFailure, undefined, '失败的写入不应落盘或写入半成品');
    assert.equal(failed.objectCount, 2);
    assert.equal(failed.text, '失败后继续修改');
    assert.equal(failed.statusStillVisible, true);
    assert.equal(failed.lastSavedAtAfterEdits, null);

    const [download] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => App.io.saveProject())]);
    assert.match(download.suggestedFilename(), /\.paper$/);
    const saved = JSON.parse((await readDownload(download)).toString('utf8'));
    assert.equal(saved.canvasData.objects.find((o) => o.type === 'i-text').rawContent, '失败后继续修改');
    assert.equal(saved.canvasData.objects.find((o) => o.type === 'rect') !== undefined, true);

    const recovered = await page.evaluate(async () => {
      idbKeyval.set = window.__realIdbSet;
      if (App.draft.timer) clearTimeout(App.draft.timer);
      App.draft.timer = null;
      const ok = await App.draft.save();
      const stored = await idbKeyval.get(App.draft.storageKey);
      return {
        ok, error: App.draft.lastError, hasPending: App.draft.hasPending, lastSavedAt: App.draft.lastSavedAt,
        statusHidden: document.getElementById('draftSaveStatus').classList.contains('hidden'),
        storedCount: Array.isArray(stored) ? stored.length : -1,
        storedText: stored?.[0]?.canvasData?.objects?.find((o) => o.type === 'i-text')?.rawContent,
        texts: App.canvas.getObjects().filter((o) => o.type === 'i-text').map((o) => o.text),
      };
    });
    assert.equal(recovered.ok, true);
    assert.equal(recovered.error, null);
    assert.equal(recovered.hasPending, false);
    assert.ok(recovered.lastSavedAt > 0);
    assert.equal(recovered.statusHidden, true);
    assert.equal(recovered.storedCount, 1);
    assert.equal(recovered.storedText, '失败后继续修改');
    assert.deepEqual(recovered.texts, ['失败后继续修改']);
  });
});

test('草稿内容无法恢复时保留当前画布、原草稿和列表，之后可恢复正常草稿', async () => {
  await withApp(async (page) => {
    const out = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      App.tools.addText();
      const obj = App.canvas.getActiveObject();
      obj.rawContent = '当前工作不能丢失';
      obj.set('text', '当前工作不能丢失');
      App.history.saveState();
      const good = JSON.parse(JSON.stringify(App.project.buildSnapshot({ includeDataSource: true })));
      clearTimeout(App.draft.timer);
      App.draft.timer = null;
      App.draft.suspend();
      const broken = JSON.parse(JSON.stringify(good));
      broken.draftSessionId = 'broken-draft-session';
      broken.canvasData.objects = [{ type: 'definitely-not-a-fabric-object', left: 10, top: 10 }];
      await idbKeyval.set(App.draft.storageKey, [broken]);
      await App.draft.checkDraft();
      const ok = await App.draft.restore(0);
      const storedAfterFailure = await idbKeyval.get(App.draft.storageKey);
      const afterFailure = {
        ok, texts: App.canvas.getObjects().filter((o) => !o.isGrid).map((o) => o.text),
        toast: document.getElementById('canvasToastContainer').innerText,
        loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        historyLocked: App.history.locked, renderOnAddRemove: App.canvas.renderOnAddRemove, suspendRender: !!App.paper._suspendRender,
        draftCount: App.draft._pendingList.length, storedSession: storedAfterFailure?.[0]?.draftSessionId,
        listSession: App.draft._pendingList[0]?.draftSessionId,
        lastError: App.io.lastLoadError,
      };
      const normal = JSON.parse(JSON.stringify(good));
      normal.draftSessionId = 'good-draft-session';
      const normalObj = normal.canvasData.objects.find((o) => o.type === 'i-text');
      normalObj.rawContent = '正常草稿内容';
      normalObj.text = '正常草稿内容';
      await idbKeyval.set(App.draft.storageKey, [normal]);
      await App.draft.checkDraft();
      const retry = await App.draft.restore(0);
      return { afterFailure, retry, textsAfterRetry: App.canvas.getObjects().filter((o) => !o.isGrid).map((o) => o.text), loadingHiddenAfterRetry: document.getElementById('loadingOverlay').classList.contains('hidden') };
    });
    assert.equal(out.afterFailure.ok, false);
    assert.match(out.afterFailure.toast, /草稿恢复失败/);
    assert.match(out.afterFailure.toast, /当前设计已保留/);
    assert.deepEqual(out.afterFailure.texts, ['当前工作不能丢失']);
    assert.equal(out.afterFailure.loadingHidden, true);
    assert.equal(out.afterFailure.historyLocked, false);
    assert.equal(out.afterFailure.renderOnAddRemove, true);
    assert.equal(out.afterFailure.suspendRender, false);
    assert.equal(out.afterFailure.draftCount, 1);
    assert.equal(out.afterFailure.storedSession, 'broken-draft-session', '失败恢复不能改写或删除原草稿记录');
    assert.equal(out.afterFailure.listSession, 'broken-draft-session');
    assert.match(out.afterFailure.lastError, /无法恢复|not-a-fabric-object|画布/i);
    assert.equal(out.retry, true);
    assert.deepEqual(out.textsAfterRetry, ['正常草稿内容']);
    assert.equal(out.loadingHiddenAfterRetry, true);
  });
});
test('本地数据集缺失时保留设计、绑定和单页覆盖，仍可编辑并再次保存；重试关联后恢复预览与导航', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      const clone = (value) => JSON.parse(JSON.stringify(value));
      await window.__psTest.ensureFonts();
      const dataset = await window.__psTest.saveLocalDataset({
        name: '客户名单',
        tables: [{ name: 'Sheet1', fields: ['姓名', '编号'], rows: [{ 姓名: '张三', 编号: 'A-001' }, { 姓名: '李四', 编号: 'A-002' }, { 姓名: '王五', 编号: 'A-003' }] }],
      });
      await window.__psTest.loadLocalDataset(dataset.id);
      App.tools.addText();
      let txt = App.canvas.getActiveObject();
      txt.set({ left: 90, top: 100, fill: '#111827', fontSize: 28 });
      txt.dataBinding = { type: 'variable', sheet: 'Sheet1', field: '姓名' };
      txt.rawContent = '';
      App.history.saveState();
      await App.dataSource.renderPage(0);
      const textId = txt.id;
      const templateBefore = clone(window.__psTest.templateObject(textId));
      App.batch.toggleExceptionMode();
      txt = App.canvas.getObjects().find((o) => o.id === textId);
      txt.set({ left: templateBefore.left + 24, fill: '#b45309' });
      txt.setCoords();
      App.history.saveState();
      const snapshot = clone(App.project.buildSnapshot({ includeDataSource: true }));
      const overridesBefore = clone(App.batch.state.instances.find((i) => i.source?.itemIndex === 0).overrides);
      await App.localData.removeDataset(dataset.id);

      const ok = await App.io.loadProjectData(clone(snapshot));
      const read = () => {
        const obj = App.canvas.getObjects().find((o) => o.id === textId);
        const inst = App.batch.state.instances.find((i) => i.source?.itemIndex === 0);
        return {
          raw: obj?.rawContent, text: obj?.text, binding: obj ? clone(obj.dataBinding) : null,
          fill: obj?.fill, left: obj?.left, objects: window.__psTest.objects().map((o) => o.type),
          isUnavailable: !!App.state.dataSource.isUnavailable, reason: App.state.dataSource.unavailableReason,
          isActive: !!App.state.dataSource.isActive, datasetId: App.state.dataSource.datasetId, fileName: App.state.dataSource.fileName,
          dataLength: App.state.dataSource.data.length, totalPages: App.dataSource.calculateTotalPages(),
          unavailableHidden: document.getElementById('dsUnavailableState').classList.contains('hidden'),
          unavailableText: document.getElementById('dsUnavailableText').innerText,
          loadedHidden: document.getElementById('dataLoadedState').classList.contains('hidden'),
          toast: document.getElementById('canvasToastContainer').innerText,
          loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
          instanceCount: App.batch.state.instances.length, overrides: inst ? clone(inst.overrides) : null,
          templateCount: App.batch.state.templateData?.objects?.length || 0,
          navTotal: document.getElementById('vdpTotal').innerText,
          rowCountText: document.getElementById('dsRowCount').innerText,
        };
      };
      const afterLoad = read();
      const savedWhileMissing = clone(App.project.buildSnapshot({ includeDataSource: true }));
      // 缺失数据源期间仍可正常编辑设计。
      App.tools.addShape('circle');
      const shape = App.canvas.getActiveObject();
      shape.set({ left: 210, top: 190, fill: '#0ea5e9' });
      App.history.saveState();
      const afterEdit = { objects: window.__psTest.objects().map((o) => o.type), templateCount: App.batch.state.templateData?.objects?.length || 0 };
      await App.dataSource.retryUnavailableSource();
      const failedRetry = read();
      const secondSave = clone(savedWhileMissing);
      await App.localData.saveDataset({
        id: dataset.id, name: '客户名单',
        tables: [{ name: 'Sheet1', fields: ['姓名', '编号'], rows: [{ 姓名: '赵六', 编号: 'B-001' }, { 姓名: '钱七', 编号: 'B-002' }] }],
      });
      const reconnected = await App.dataSource.retryUnavailableSource();
      const afterRelink = read();
      const savedAfterRelink = clone(App.project.buildSnapshot({ includeDataSource: true }));
      return {
        datasetId: dataset.id, textId, templateBefore, overridesBefore, snapshotDataSource: snapshot.dataSource,
        ok, afterLoad, savedWhileMissing, afterEdit, failedRetry, secondSave, reconnected, afterRelink, savedAfterRelink,
        reconnectedToast: document.getElementById('canvasToastContainer').innerText,
      };
    });
    assert.equal(r.ok, true);
    assert.equal(r.snapshotDataSource.datasetId, r.datasetId);
    assert.equal(r.afterLoad.isUnavailable, true);
    assert.equal(r.afterLoad.reason, 'missing');
    assert.equal(r.afterLoad.isActive, false);
    assert.equal(r.afterLoad.datasetId, r.datasetId, '缺失时仍保留原数据集 ID');
    assert.equal(r.afterLoad.fileName, '客户名单');
    assert.equal(r.afterLoad.dataLength, 0, '不能用空数据伪装成已加载的数据集');
    assert.equal(r.afterLoad.totalPages, 1);
    assert.equal(r.afterLoad.unavailableHidden, false);
    assert.match(r.afterLoad.unavailableText, /客户名单/);
    assert.match(r.afterLoad.unavailableText, /已被删除|不可用/);
    assert.equal(r.afterLoad.loadedHidden, true);
    assert.match(r.afterLoad.toast, /关联数据源不可用/);
    assert.match(r.afterLoad.toast, /项目设计和字段绑定已保留/);
    assert.equal(r.afterLoad.loadingHidden, true);
    assert.equal(r.afterLoad.raw, '张三', '打开缺失数据源的项目不能把已保存的预览清空');
    assert.deepEqual(r.afterLoad.binding, { type: 'variable', sheet: 'Sheet1', field: '姓名' });
    assert.equal(r.afterLoad.left, r.templateBefore.left + 24);
    assert.equal(r.afterLoad.fill, '#b45309');
    assert.deepEqual(r.afterLoad.overrides.props[r.textId], r.overridesBefore.props[r.textId]);
    assert.equal(r.afterLoad.instanceCount, r.overridesBefore ? 3 : r.afterLoad.instanceCount);
    assert.equal(r.savedWhileMissing.dataSource.datasetId, r.datasetId, '再次保存仍应写出原数据集引用');
    assert.equal(r.savedWhileMissing.dataSource.sourceKind, 'local');
    assert.equal(r.savedWhileMissing.dataSource.fileName, '客户名单');
    assert.ok(r.savedWhileMissing.batch.instances.find((i) => i.source?.itemIndex === 0).overrides.props[r.textId], '批量单页覆盖应保存在工程中');
    assert.equal(r.afterEdit.objects.filter((type) => type === 'circle').length, 1, '缺失数据源时仍可新增对象');
    assert.equal(r.afterEdit.templateCount, 2, '缺失数据源时的设计编辑应写入模板');
    assert.equal(r.failedRetry.isUnavailable, true, '数据集仍未恢复时重试应保持缺失状态');
    assert.equal(r.secondSave.dataSource.datasetId, r.datasetId);
    assert.equal(r.reconnected, true);
    assert.equal(r.afterRelink.isUnavailable, false);
    assert.equal(r.afterRelink.isActive, true);
    assert.equal(r.afterRelink.datasetId, r.datasetId);
    assert.equal(r.afterRelink.dataLength, 2);
    assert.equal(r.afterRelink.totalPages, 2);
    assert.equal(r.afterRelink.unavailableHidden, true);
    assert.equal(r.afterRelink.loadedHidden, false);
    assert.equal(r.afterRelink.raw, '赵六', '重新关联后绑定预览应刷新为新数据');
    assert.deepEqual(r.afterRelink.binding, { type: 'variable', sheet: 'Sheet1', field: '姓名' });
    assert.equal(r.afterRelink.left, r.templateBefore.left + 24, '重新关联后原单页位置覆盖仍然生效');
    assert.equal(r.afterRelink.fill, '#b45309', '重新关联后原单页颜色覆盖仍然生效');
    assert.deepEqual(r.afterRelink.objects, ['i-text', 'circle']);
    assert.equal(r.afterRelink.navTotal, '2');
    assert.match(r.afterRelink.rowCountText, /2 条数据/);
    assert.match(r.reconnectedToast, /已重新关联数据源/);
    assert.equal(r.savedAfterRelink.dataSource.datasetId, r.datasetId);
    assert.equal(r.savedAfterRelink.dataSource.fileName, '客户名单');
    assert.equal(r.savedAfterRelink.batch.instances.find((i) => i.source?.itemIndex === 0).overrides.props[r.textId].fill, '#b45309');
  }, { suspendDraft: true });
});

test('缺失数据源的项目可从本地数据源列表重新选择另一个数据集并刷新预览', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      const clone = (value) => JSON.parse(JSON.stringify(value));
      await window.__psTest.ensureFonts();
      const first = await window.__psTest.saveLocalDataset({ name: '旧客户表', tables: [{ name: 'Sheet1', fields: ['姓名'], rows: [{ 姓名: '张三' }, { 姓名: '李四' }, { 姓名: '王五' }] }] });
      const second = await window.__psTest.saveLocalDataset({ name: '新客户表', tables: [{ name: 'Sheet1', fields: ['姓名'], rows: [{ 姓名: '周九' }, { 姓名: '吴十' }] }] });
      await window.__psTest.loadLocalDataset(first.id);
      App.tools.addText();
      const txt = App.canvas.getActiveObject();
      txt.dataBinding = { type: 'variable', sheet: 'Sheet1', field: '姓名' };
      txt.rawContent = '';
      App.history.saveState();
      await App.dataSource.renderPage(0);
      const snapshot = clone(App.project.buildSnapshot({ includeDataSource: true }));
      await App.localData.removeDataset(first.id);
      const ok = await App.io.loadProjectData(clone(snapshot));
      await App.dataSource.refreshUnavailableUI();
      const select = document.getElementById('dsRelinkSelect');
      const options = Array.from(select.options).map((o) => ({ value: o.value, text: o.textContent }));
      select.value = second.id;
      const relinked = await App.dataSource.relinkLocalFromPicker();
      const obj = App.canvas.getObjects().find((o) => o.type === 'i-text');
      return {
        firstId: first.id, secondId: second.id, ok, options, relinked,
        datasetId: App.state.dataSource.datasetId, fileName: App.state.dataSource.fileName,
        isActive: App.state.dataSource.isActive, isUnavailable: !!App.state.dataSource.isUnavailable,
        raw: obj.rawContent, text: obj.text, binding: clone(obj.dataBinding), pages: App.dataSource.calculateTotalPages(),
        unavailableHidden: document.getElementById('dsUnavailableState').classList.contains('hidden'),
        loadedHidden: document.getElementById('dataLoadedState').classList.contains('hidden'),
        rowCount: document.getElementById('dsRowCount').innerText, navTotal: document.getElementById('vdpTotal').innerText,
        savedSource: App.project.buildSnapshot({ includeDataSource: true }).dataSource,
        toast: document.getElementById('canvasToastContainer').innerText,
      };
    });
    assert.equal(r.ok, true);
    assert.ok(r.options.some((o) => o.value === r.secondId && /新客户表/.test(o.text)), '重新关联下拉框应列出可用本地数据源');
    assert.equal(r.relinked, true);
    assert.equal(r.datasetId, r.secondId);
    assert.equal(r.fileName, '新客户表');
    assert.equal(r.isActive, true);
    assert.equal(r.isUnavailable, false);
    assert.equal(r.raw, '周九');
    assert.equal(r.text, '周九');
    assert.deepEqual(r.binding, { type: 'variable', sheet: 'Sheet1', field: '姓名' });
    assert.equal(r.pages, 2);
    assert.equal(r.unavailableHidden, true);
    assert.equal(r.loadedHidden, false);
    assert.match(r.rowCount, /2 条数据/);
    assert.equal(r.navTotal, '2');
    assert.equal(r.savedSource.datasetId, r.secondId);
    assert.match(r.toast, /已重新关联数据源/);
  }, { suspendDraft: true });
});

test('对象恢复到一半失败时回滚原设计、纸张和历史，清理临时状态后可再次加载', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      const clone = (value) => JSON.parse(JSON.stringify(value));
      await window.__psTest.ensureFonts();
      window.__psTest.setPaper(100, 150, false);
      App.tools.addText();
      let text = App.canvas.getActiveObject();
      text.rawContent = '原来的设计';
      text.set('text', '原来的设计');
      App.canvas.fire('object:modified', { target: text });
      App.tools.addShape('rect');
      let rect = App.canvas.getActiveObject();
      rect.set({ left: 160, top: 190, fill: '#2563eb', angle: 12 });
      App.canvas.fire('object:modified', { target: rect });
      const before = clone(App.project.buildSnapshot({ includeDataSource: true }));
      const beforePaper = { ...App.state.currentPaper };
      const beforeHistory = { index: App.history.index, length: App.history.stack.length, totalBytes: App.history.totalBytes, textStack: clone(App.history.stack) };
      const next = clone(before);
      next.paperSize = 'CUSTOM';
      next.settings.customW = 200;
      next.settings.customH = 100;
      next.settings.paperOrientation = true;
      next.canvasData.objects = [];
      const newText = clone(before.canvasData.objects.find((o) => o.type === 'i-text'));
      newText.rawContent = '新的正常项目';
      newText.text = '新的正常项目';
      newText.left = 70;
      newText.top = 90;
      next.canvasData.objects.push(newText);
      next.batch = null;
      next.dataSource = null;

      const originalLoadFromJSON = App.canvas.loadFromJSON;
      let calls = 0;
      App.canvas.loadFromJSON = function (json, callback) {
        calls++;
        if (calls === 1) {
          this.clear();
          this.add(new fabric.IText('加载半成品', { left: 5, top: 5 }));
          throw new Error('模拟对象恢复失败');
        }
        return originalLoadFromJSON.call(this, json, callback);
      };
      let ok;
      let thrown = null;
      try {
        ok = await App.io.loadProjectData(clone(next));
      } catch (error) {
        thrown = String(error && error.message || error);
      }
      const after = clone(App.project.buildSnapshot({ includeDataSource: true }));
      const afterFailure = {
        ok, thrown, calls, paper: { ...App.state.currentPaper }, paperSize: document.getElementById('paperSize').value,
        objects: window.__psTest.objects().map((o) => ({ type: o.type, text: o.rawContent ?? o.text, left: o.left, fill: o.fill, angle: o.angle })),
        toast: document.getElementById('canvasToastContainer').innerText,
        loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        renderOnAddRemove: App.canvas.renderOnAddRemove, suspendRender: !!App.paper._suspendRender, historyLocked: App.history.locked,
        draftSuspended: App.draft._suspended,
        history: { index: App.history.index, length: App.history.stack.length, totalBytes: App.history.totalBytes, textStack: clone(App.history.stack) },
      };
      const undone = await App.history.undo();
      const afterUndo = { undone, texts: window.__psTest.objects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text), index: App.history.index };
      App.canvas.loadFromJSON = originalLoadFromJSON;
      const retryOk = await App.io.loadProjectData(clone(next));
      const afterRetry = {
        retryOk, paper: { ...App.state.currentPaper },
        texts: window.__psTest.objects().map((o) => o.rawContent ?? o.text),
        loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        toast: document.getElementById('canvasToastContainer').innerText,
      };
      return { before, beforePaper, beforeHistory, after, afterFailure, afterUndo, afterRetry };
    });
    assert.equal(r.afterFailure.ok, false);
    assert.equal(r.afterFailure.thrown, null, '加载失败应通过返回值报告，不应抛成未处理异常');
    assert.equal(r.afterFailure.calls, 2, '首次应用失败后应使用原快照执行一次回滚');
    assert.deepEqual(businessView(r.after), businessView(r.before), '回滚后的规范化工程数据应与加载前一致');
    assert.deepEqual(r.afterFailure.paper, r.beforePaper);
    assert.equal(r.afterFailure.paperSize, 'CUSTOM');
    assert.deepEqual(r.afterFailure.objects.map((o) => o.type), ['i-text', 'rect']);
    assert.equal(r.afterFailure.objects[0].text, '原来的设计');
    assert.equal(r.afterFailure.objects[1].fill, '#2563eb');
    assert.equal(r.afterFailure.objects[1].angle, 12);
    assert.ok(!r.afterFailure.objects.some((o) => o.text === '加载半成品' || o.text === '新的正常项目'));
    assert.match(r.afterFailure.toast, /项目加载失败/);
    assert.match(r.afterFailure.toast, /当前设计已保留/);
    assert.match(r.afterFailure.toast, /模拟对象恢复失败/);
    assert.equal(r.afterFailure.loadingHidden, true);
    assert.equal(r.afterFailure.renderOnAddRemove, true);
    assert.equal(r.afterFailure.suspendRender, false);
    assert.equal(r.afterFailure.historyLocked, false);
    assert.equal(r.afterFailure.draftSuspended, true);
    assert.equal(r.afterFailure.history.index, r.beforeHistory.index, '回滚不能丢失原撤销位置');
    assert.equal(r.afterFailure.history.length, r.beforeHistory.length, '回滚应恢复原撤销栈长度');
    assert.equal(r.afterFailure.history.totalBytes, r.beforeHistory.totalBytes);
    assert.deepEqual(r.afterFailure.history.textStack, r.beforeHistory.textStack);
    assert.equal(r.afterUndo.index, r.beforeHistory.index - 1);
    assert.deepEqual(r.afterUndo.texts, ['原来的设计']);
    assert.equal(r.afterRetry.retryOk, true);
    assert.deepEqual(r.afterRetry.paper, { w: 200, h: 100 });
    assert.deepEqual(r.afterRetry.texts, ['新的正常项目']);
    assert.equal(r.afterRetry.loadingHidden, true);
    assert.match(r.afterRetry.toast, /项目加载成功/);
  }, { suspendDraft: true });
});

test('异步对象恢复超时后回滚，迟到的恢复回调不能覆盖已还原的设计，随后可重试成功', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      const clone = (value) => JSON.parse(JSON.stringify(value));
      await window.__psTest.ensureFonts();
      window.__psTest.setPaper(110, 70, true);
      App.tools.addText();
      let text = App.canvas.getActiveObject();
      text.rawContent = '超时前的设计';
      text.set('text', '超时前的设计');
      App.history.saveState();
      const before = clone(App.project.buildSnapshot({ includeDataSource: true }));
      const next = clone(before);
      const newText = next.canvasData.objects.find((o) => o.type === 'i-text');
      newText.rawContent = '超时后的新项目';
      newText.text = '超时后的新项目';
      const originalLoadFromJSON = App.canvas.loadFromJSON;
      let calls = 0;
      App.canvas.loadFromJSON = function (json, callback) {
        calls++;
        if (calls === 1) {
          this.clear();
          this.add(new fabric.IText('等待恢复中', { left: 10, top: 10 }));
          window.__lateLoadCallback = callback;
          return this;
        }
        return originalLoadFromJSON.call(this, json, callback);
      };
      const ok = await App.io.loadProjectData(clone(next), { timeoutMs: 80 });
      const afterTimeout = {
        ok, calls, text: window.__psTest.objects().map((o) => o.rawContent ?? o.text), paper: { ...App.state.currentPaper },
        toast: document.getElementById('canvasToastContainer').innerText,
        loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        historyLocked: App.history.locked, suspendRender: !!App.paper._suspendRender,
      };
      const late = window.__lateLoadCallback;
      const lateIsFunction = typeof late === 'function';
      if (lateIsFunction) await late();
      const afterLate = { texts: window.__psTest.objects().map((o) => o.rawContent ?? o.text), paper: { ...App.state.currentPaper }, loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden') };
      App.canvas.loadFromJSON = originalLoadFromJSON;
      const retryOk = await App.io.loadProjectData(clone(next));
      return { before, afterTimeout, afterLate, lateIsFunction, retryOk, retryTexts: window.__psTest.objects().map((o) => o.rawContent ?? o.text), retryPaper: { ...App.state.currentPaper } };
    });
    assert.equal(r.afterTimeout.ok, false);
    assert.equal(r.afterTimeout.calls, 2);
    assert.match(r.afterTimeout.toast, /加载超时/);
    assert.match(r.afterTimeout.toast, /当前设计已保留/);
    assert.deepEqual(r.afterTimeout.text, ['超时前的设计']);
    assert.deepEqual(r.afterTimeout.paper, { w: 110, h: 70 });
    assert.equal(r.afterTimeout.loadingHidden, true);
    assert.equal(r.afterTimeout.historyLocked, false);
    assert.equal(r.afterTimeout.suspendRender, false);
    assert.equal(r.lateIsFunction, true);
    assert.deepEqual(r.afterLate.texts, ['超时前的设计'], '迟到回调必须因加载令牌过期而被忽略');
    assert.deepEqual(r.afterLate.paper, { w: 110, h: 70 });
    assert.equal(r.afterLate.loadingHidden, true);
    assert.equal(r.retryOk, true);
    assert.deepEqual(r.retryTexts, ['超时后的新项目']);
    assert.deepEqual(r.retryPaper, { w: 110, h: 70 });
  }, { suspendDraft: true });
});

test('内置字体预检失败时保持原画布与设置，修复字体后同一项目可以正常加载', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      const clone = (value) => JSON.parse(JSON.stringify(value));
      await window.__psTest.ensureFonts();
      window.__psTest.setPaper(130, 90, true);
      App.tools.addText();
      let text = App.canvas.getActiveObject();
      text.rawContent = '字体失败前';
      text.set('text', '字体失败前');
      App.history.saveState();
      const before = clone(App.project.buildSnapshot({ includeDataSource: true }));
      const next = clone(before);
      next.canvasData.objects[0].rawContent = '字体修复后';
      next.canvasData.objects[0].text = '字体修复后';
      const realEnsure = App.fontManager.ensureBundledFont;
      App.fontManager.ensureBundledFont = async (family, opts = {}) => {
        if (opts.strict) throw new Error('模拟字体文件损坏');
        return realEnsure.call(App.fontManager, family, opts);
      };
      const ok = await App.io.loadProjectData(clone(next));
      const failed = {
        ok, texts: window.__psTest.objects().map((o) => o.rawContent ?? o.text), paper: { ...App.state.currentPaper },
        toast: document.getElementById('canvasToastContainer').innerText,
        loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        historyLocked: App.history.locked, suspendRender: !!App.paper._suspendRender, renderOnAddRemove: App.canvas.renderOnAddRemove,
      };
      App.fontManager.ensureBundledFont = realEnsure;
      const retryOk = await App.io.loadProjectData(clone(next));
      return { failed, retryOk, retryTexts: window.__psTest.objects().map((o) => o.rawContent ?? o.text) };
    });
    assert.equal(r.failed.ok, false);
    assert.deepEqual(r.failed.texts, ['字体失败前']);
    assert.deepEqual(r.failed.paper, { w: 130, h: 90 });
    assert.match(r.failed.toast, /字体/);
    assert.match(r.failed.toast, /当前设计已保留/);
    assert.equal(r.failed.loadingHidden, true);
    assert.equal(r.failed.historyLocked, false);
    assert.equal(r.failed.suspendRender, false);
    assert.equal(r.failed.renderOnAddRemove, true);
    assert.equal(r.retryOk, true);
    assert.deepEqual(r.retryTexts, ['字体修复后']);
  }, { suspendDraft: true });
});

test('数据源在加载超时后才读取完成：迟到的本地恢复不得覆盖回滚后的画布、数据源与未保存标记', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      const clone = (value) => JSON.parse(JSON.stringify(value));
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      await window.__psTest.ensureFonts();
      window.__psTest.setPaper(100, 150, false);
      App.tools.addText();
      const text = App.canvas.getActiveObject();
      text.rawContent = '原来的设计';
      text.set('text', '原来的设计');
      App.history.saveState();
      App.state.hasUnsavedChanges = true;
      const before = clone(App.project.buildSnapshot({ includeDataSource: true }));
      const dataset = await window.__psTest.saveLocalDataset({
        name: '迟到数据',
        tables: [{ name: 'Sheet1', fields: ['姓名'], rows: [{ 姓名: '张三' }, { 姓名: '李四' }] }],
      });
      const next = clone(before);
      delete next.previewData;
      next.paperSize = 'CUSTOM';
      next.settings.customW = 200;
      next.settings.customH = 100;
      next.settings.paperOrientation = true;
      const nextText = next.canvasData.objects.find((o) => o.type === 'i-text');
      nextText.rawContent = '迟到的新项目';
      nextText.text = '迟到的新项目';
      next.dataSource = { sourceKind: 'local', datasetId: dataset.id, fileName: '迟到数据', currentSheet: 'Sheet1', identityField: '' };
      const realLoad = App.localData.load.bind(App.localData);
      let release;
      let waited = false;
      const gate = new Promise((resolve) => { release = resolve; });
      App.localData.load = async function (id) {
        if (id === dataset.id) {
          waited = true;
          await gate;
        }
        return realLoad(id);
      };
      const read = () => ({
        state: {
          texts: window.__psTest.objects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
          objectCount: window.__psTest.objects().length,
          paper: { w: App.state.currentPaper.w, h: App.state.currentPaper.h },
          paperSize: document.getElementById('paperSize').value,
          source: { isActive: !!App.state.dataSource.isActive, sourceKind: App.state.dataSource.sourceKind || '', datasetId: App.state.dataSource.datasetId || '', fileName: App.state.dataSource.fileName || '', isUnavailable: !!App.state.dataSource.isUnavailable, dataLength: Array.isArray(App.state.dataSource.data) ? App.state.dataSource.data.length : -1 },
          hasUnsavedChanges: !!App.state.hasUnsavedChanges,
          loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
          historyLocked: App.history.locked, renderOnAddRemove: App.canvas.renderOnAddRemove, suspendRender: !!App.paper._suspendRender,
        },
        toast: document.getElementById('canvasToastContainer').innerText,
      });
      const beforeState = read();
      const ok = await App.io.loadProjectData(clone(next), { timeoutMs: 70 });
      const immediate = read();
      release();
      await wait(180);
      App.localData.load = realLoad;
      const late = read();
      return { ok, waited, beforeState, immediate, late };
    });
    assert.equal(r.waited, true);
    assert.equal(r.ok, false);
    assert.equal(r.beforeState.state.hasUnsavedChanges, true);
    assert.deepEqual(r.immediate.state, r.beforeState.state, '超时回滚后应立即恢复原设计，且保留未保存标记');
    assert.deepEqual(r.late.state, r.beforeState.state, '迟到的 IndexedDB 数据源恢复结束后不得再写入画布、纸张、数据源或未保存标记');
    assert.match(r.immediate.toast, /加载超时/);
    assert.doesNotMatch(r.late.toast, /关联数据源不可用|文件读取失败|迟到数据/);
  }, { suspendDraft: true });
});

test('超时发生在数据源内部渲染阶段：迟到的 renderPage 不得写入已回滚的画布与界面', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      const clone = (value) => JSON.parse(JSON.stringify(value));
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      await window.__psTest.ensureFonts();
      window.__psTest.setPaper(110, 80, true);
      App.tools.addText();
      const text = App.canvas.getActiveObject();
      text.rawContent = '原始画布';
      text.set('text', '原始画布');
      App.history.saveState();
      const before = clone(App.project.buildSnapshot({ includeDataSource: true }));
      const dataset = await window.__psTest.saveLocalDataset({
        name: '迟到渲染数据',
        tables: [{ name: 'Sheet1', fields: ['姓名'], rows: [{ 姓名: '张三' }, { 姓名: '李四' }] }],
      });
      const next = clone(before);
      next.paperSize = 'CUSTOM';
      next.settings.customW = 90;
      next.settings.customH = 140;
      next.settings.paperOrientation = true;
      const nextText = next.canvasData.objects.find((o) => o.type === 'i-text');
      nextText.rawContent = '内部迟到的新项目';
      nextText.text = '内部迟到的新项目';
      next.dataSource = { sourceKind: 'local', datasetId: dataset.id, fileName: '迟到渲染数据', currentSheet: 'Sheet1', identityField: '' };
      const realRender = App.dataSource.renderPage.bind(App.dataSource);
      let delayed = false;
      let release;
      const gate = new Promise((resolve) => { release = resolve; });
      App.dataSource.renderPage = async function (index, opts) {
        if (!delayed) {
          delayed = true;
          await gate;
        }
        return await realRender(index, opts);
      };
      const read = () => ({
        state: {
          texts: window.__psTest.objects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
          paper: { w: App.state.currentPaper.w, h: App.state.currentPaper.h },
          dataActive: !!App.state.dataSource.isActive,
          dataId: App.state.dataSource.datasetId || '',
          dataName: App.state.dataSource.fileName || '',
          hasUnsavedChanges: !!App.state.hasUnsavedChanges,
          loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
          historyLocked: App.history.locked, renderOnAddRemove: App.canvas.renderOnAddRemove, suspendRender: !!App.paper._suspendRender,
        },
        toast: document.getElementById('canvasToastContainer').innerText,
      });
      App.state.hasUnsavedChanges = true;
      const beforeState = read();
      const ok = await App.io.loadProjectData(clone(next), { timeoutMs: 70 });
      const immediate = read();
      release();
      await wait(180);
      App.dataSource.renderPage = realRender;
      const late = read();
      return { ok, delayed, beforeState, immediate, late };
    });
    assert.equal(r.delayed, true);
    assert.equal(r.ok, false);
    assert.deepEqual(r.immediate.state.texts, ['原始画布']);
    assert.deepEqual(r.immediate.state.paper, { w: 110, h: 80 });
    assert.equal(r.immediate.state.dataActive, false);
    assert.equal(r.immediate.state.hasUnsavedChanges, true, '回滚必须恢复加载前的未保存标记');
    assert.deepEqual(r.late.state, r.immediate.state, '迟到的内部 renderPage 不得覆写数据源、画布、提示或界面状态');
    assert.notEqual(r.late.state.dataName, '迟到渲染数据');
    assert.doesNotMatch(r.late.toast, /本地数据源加载失败|关联数据源不可用/);
  }, { suspendDraft: true });
});

test('回滚恢复原始未保存标记：原为 false 时加载失败回滚后仍为 false', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      const clone = (value) => JSON.parse(JSON.stringify(value));
      await window.__psTest.ensureFonts();
      App.tools.addText();
      const text = App.canvas.getActiveObject();
      text.rawContent = '已保存的基线';
      text.set('text', '已保存的基线');
      App.history.saveState();
      App.state.hasUnsavedChanges = false;
      const before = clone(App.project.buildSnapshot({ includeDataSource: true }));
      const next = clone(before);
      next.canvasData.objects[0].rawContent = '新项目';
      next.canvasData.objects[0].text = '新项目';
      const originalLoad = App.canvas.loadFromJSON;
      let calls = 0;
      App.canvas.loadFromJSON = function (json, callback) {
        calls++;
        if (calls === 1) throw new Error('模拟应用阶段失败');
        return originalLoad.call(this, json, callback);
      };
      const ok = await App.io.loadProjectData(next);
      App.canvas.loadFromJSON = originalLoad;
      const after = window.__psTest.objects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text);
      return { ok, calls, after, hasUnsavedChanges: App.state.hasUnsavedChanges };
    });
    assert.equal(r.ok, false);
    assert.equal(r.calls, 2);
    assert.deepEqual(r.after, ['已保存的基线']);
    assert.equal(r.hasUnsavedChanges, false);
  }, { suspendDraft: true });
});

test('草稿状态条提供重试保存入口：重试失败保留工作，成功后清理错误并落盘', async () => {
  await withApp(async (page) => {
    const failed = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      window.__realIdbSet = idbKeyval.set;
      window.__failDraftFlag = true;
      idbKeyval.set = async (key, value) => {
        if (key === App.draft.storageKey && window.__failDraftFlag) {
          const error = new Error('模拟磁盘写入失败');
          error.name = 'QuotaExceededError';
          throw error;
        }
        return window.__realIdbSet.call(idbKeyval, key, value);
      };
      App.tools.addText();
      let text = App.canvas.getActiveObject();
      text.rawContent = '重试前文本';
      text.set('text', '重试前文本');
      App.history.saveState();
      await App.draft.save();
      clearTimeout(App.draft.timer);
      App.draft.timer = null;
      App.tools.addShape('rect');
      text = App.canvas.getObjects().find((o) => o.type === 'i-text');
      text.rawContent = '重试后最新修改';
      text.set('text', '重试后最新修改');
      App.history.saveState();
      clearTimeout(App.draft.timer);
      App.draft.timer = null;
      const status = document.getElementById('draftSaveStatus');
      const retryBtn = document.getElementById('draftRetryBtn');
      const saveBtn = document.getElementById('draftSaveProjectBtn');
      const beforeRetry = {
        visible: !status.classList.contains('hidden'),
        text: status.innerText,
        retryText: retryBtn.innerText,
        retryDisabled: retryBtn.disabled,
        saveText: saveBtn.innerText,
        saveOnclick: saveBtn.getAttribute('onclick'),
        lastError: App.draft.lastError && App.draft.lastError.message,
      };
      const retryFail = await App.draft.retrySave();
      const afterRetryFail = {
        retryFail,
        visible: !status.classList.contains('hidden'),
        text: status.innerText,
        retryDisabled: retryBtn.disabled,
        lastError: App.draft.lastError && App.draft.lastError.message,
        hasPending: App.draft.hasPending,
        lastSavedAt: App.draft.lastSavedAt,
        canvasTexts: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        objectCount: window.__psTest.objects().length,
        failureToasts: Array.from(document.querySelectorAll('#canvasToastContainer .toastify')).filter((el) => el.innerText.includes('自动保存草稿失败')).length,
      };
      window.__failDraftFlag = false;
      return { beforeRetry, afterRetryFail };
    });
    assert.equal(failed.beforeRetry.visible, true);
    assert.match(failed.beforeRetry.text, /自动草稿保存失败/);
    assert.match(failed.beforeRetry.text, /当前修改尚未保存/);
    assert.equal(failed.beforeRetry.retryText, '重试保存');
    assert.equal(failed.beforeRetry.retryDisabled, false);
    assert.equal(failed.beforeRetry.saveText, '保存项目');
    assert.match(failed.beforeRetry.saveOnclick, /App\.io\.saveProject/);
    assert.match(failed.beforeRetry.lastError, /模拟磁盘写入失败/);
    assert.equal(failed.afterRetryFail.retryFail, false);
    assert.equal(failed.afterRetryFail.visible, true);
    assert.match(failed.afterRetryFail.text, /自动草稿保存失败/);
    assert.equal(failed.afterRetryFail.retryDisabled, false);
    assert.match(failed.afterRetryFail.lastError, /模拟磁盘写入失败/);
    assert.equal(failed.afterRetryFail.hasPending, true);
    assert.equal(failed.afterRetryFail.lastSavedAt, null);
    assert.equal(failed.afterRetryFail.objectCount, 2);
    assert.deepEqual(failed.afterRetryFail.canvasTexts, ['重试后最新修改']);
    assert.equal(failed.afterRetryFail.failureToasts, 1, '重复失败不应堆积相同提示');

    // 恢复存储后直接点击状态条上的“重试保存”，验证入口绑定和最终落盘。
    await page.click('#draftRetryBtn');
    await page.waitForFunction(() => {
      const status = document.getElementById('draftSaveStatus');
      return status.classList.contains('hidden') && App.draft.lastError === null && App.draft.lastSavedAt > 0;
    });
    const recovered = await page.evaluate(async () => {
      const stored = await idbKeyval.get(App.draft.storageKey);
      idbKeyval.set = window.__realIdbSet;
      return {
        hasPending: App.draft.hasPending,
        lastError: App.draft.lastError,
        statusHidden: document.getElementById('draftSaveStatus').classList.contains('hidden'),
        statusLabel: document.querySelector('#draftSaveStatus > span').innerText,
        storedCount: Array.isArray(stored) ? stored.length : -1,
        storedText: stored?.[0]?.canvasData?.objects?.find((o) => o.type === 'i-text')?.rawContent,
        storedHasShape: !!stored?.[0]?.canvasData?.objects?.some((o) => o.type === 'rect'),
        toast: document.getElementById('canvasToastContainer').innerText,
        canvasText: App.canvas.getObjects().find((o) => o.type === 'i-text')?.rawContent,
      };
    });
    assert.equal(recovered.hasPending, false);
    assert.equal(recovered.lastError, null);
    assert.equal(recovered.statusHidden, true);
    assert.equal(recovered.statusLabel, '');
    assert.equal(recovered.storedCount, 1);
    assert.equal(recovered.storedText, '重试后最新修改');
    assert.equal(recovered.storedHasShape, true);
    assert.match(recovered.toast, /草稿已重新保存/);
    assert.equal(recovered.canvasText, '重试后最新修改');
  });
});

test('绑定图片加载失败时指出文件名并可重新选择图片，恢复后清理提示', async () => {
  await withApp(async (page) => {
    const out = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      const img = await window.__psTest.addImage('./static/rotate.png', { left: 100, top: 100 });
      img.imgDirId = 'missing-directory';
      img.dataBinding = { type: 'variable', sheet: 'Sheet1', field: '照片' };
      const state = { fail: true };
      App.dataSource.getImageBlob = async function () {
        if (state.fail) throw new Error('模拟图片目录不可用');
        return await (await fetch('./static/rotate.png')).blob();
      };
      await App.dataSource._updateImageAsync(img, 'missing-photo.png');
      const notice = document.querySelector('[data-notice-key^="image:"]');
      const before = {
        noticeText: notice ? notice.innerText : '',
        noticeAction: notice ? notice.querySelector('.notice-action-btn')?.innerText : '',
        usesPlaceholder: typeof img.getSrc === 'function' && img.getSrc().startsWith('data:image/svg+xml'),
        failKey: img.__imageNoticeKey || '',
        canvasCount: window.__psTest.objects().length,
      };
      const input = document.getElementById('imgReplaceInput');
      const originalClick = input.click.bind(input);
      let clicks = 0;
      input.click = () => { clicks++; };
      if (notice) notice.querySelector('.notice-action-btn')?.click();
      const afterAction = {
        clicks,
        selectedIsImage: App.canvas.getActiveObject() === img,
        canvasCount: window.__psTest.objects().length,
      };
      input.click = originalClick;
      state.fail = false;
      await App.dataSource._updateImageAsync(img, 'missing-photo.png');
      const afterRecovery = {
        noticeExists: !!document.querySelector('[data-notice-key^="image:"]'),
        usesBlob: typeof img.getSrc === 'function' && img.getSrc().startsWith('blob:'),
        noticeKey: img.__imageNoticeKey,
        canvasCount: window.__psTest.objects().length,
      };
      return { before, afterAction, afterRecovery };
    });
    assert.match(out.before.noticeText, /missing-photo\.png/);
    assert.match(out.before.noticeText, /加载失败/);
    assert.match(out.before.noticeText, /重新选择图片/);
    assert.equal(out.before.noticeAction, '重新选择图片');
    assert.equal(out.before.usesPlaceholder, true);
    assert.match(out.before.failKey, /^image:/);
    assert.ok(out.before.canvasCount >= 1);
    assert.equal(out.afterAction.clicks, 1, '恢复按钮应打开图片选择入口');
    assert.equal(out.afterAction.selectedIsImage, true, '恢复入口应选中对应图片');
    assert.equal(out.afterAction.canvasCount, out.before.canvasCount);
    assert.equal(out.afterRecovery.noticeExists, false, '图片恢复加载后应关闭错误提示');
    assert.equal(out.afterRecovery.usesBlob, true);
    assert.equal(out.afterRecovery.canvasCount, out.before.canvasCount);
  }, { suspendDraft: true });
});
