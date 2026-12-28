const test = require('node:test');
const assert = require('node:assert/strict');
const { loadAppVm } = require('../helpers/app-vm');

function draftHarness() {
  const silentConsole = { ...console, error: () => {}, warn: () => {} };
  const { App, Utils, context } = loadAppVm({ console: silentConsole });
  const toasts = [];
  Utils.toast = (text, type) => toasts.push({ text, type });
  let stored;
  let writeError = null;
  let readError = null;
  let writes = 0;
  context.idbKeyval = {
    get: async () => { if (readError) throw readError; return stored; },
    set: async (key, value) => { writes++; if (writeError) throw writeError; stored = JSON.parse(JSON.stringify(value)); },
    del: async () => { stored = undefined; },
  };
  App.project.buildSnapshot = () => ({ canvasData: { objects: [] }, settings: { type: 'blank' } });
  App.draft.ready = true;
  App.draft._sessionId = 'session-a';
  App.draft._pendingList = [];
  return { App, Utils, toasts, context, getStored: () => stored, setWriteError: (e) => { writeError = e; }, setReadError: (e) => { readError = e; }, getWrites: () => writes };
}

test('草稿写入失败保留待保存状态、合并提示、不写入列表；恢复后可真正保存', async () => {
  const h = draftHarness();
  const { App, toasts } = h;
  h.setWriteError(new Error('模拟配额不足'));
  App.draft.hasPending = true;
  App.draft._pendingVersion = 1;
  const first = await App.draft.save();
  assert.equal(first, false);
  assert.equal(App.draft.hasPending, true);
  assert.equal(App.draft.lastSavedAt, null);
  assert.match(App.draft.lastError.message, /配额不足/);
  assert.equal(App.draft._pendingList.length, 0);
  assert.equal(h.getStored(), undefined);
  assert.equal(toasts.length, 1);
  assert.equal(toasts[0].type, 'error');
  assert.match(toasts[0].text, /自动保存草稿失败/);
  assert.match(toasts[0].text, /保存/);
  await App.draft.save();
  assert.equal(toasts.length, 1, '30 秒内同类失败不应重复弹提示');
  assert.equal(h.getStored(), undefined);
  const writesBeforeRecovery = h.getWrites();
  h.setWriteError(null);
  const ok = await App.draft.save();
  assert.equal(ok, true);
  assert.equal(App.draft.hasPending, false);
  assert.equal(App.draft.lastError, null);
  assert.ok(App.draft.lastSavedAt > 0);
  assert.equal(App.draft._pendingList.length, 1);
  assert.equal(App.draft._pendingList[0].draftSessionId, 'session-a');
  assert.equal(h.getStored().length, 1);
  assert.ok(h.getWrites() > writesBeforeRecovery);
});

test('读取已有草稿失败时不能用空列表覆盖浏览器中仍可恢复的草稿', async () => {
  const h = draftHarness();
  const { App, toasts } = h;
  // 先成功保存一份，然后模拟下一次保存时读取失败。
  await App.draft.save();
  assert.equal(h.getStored().length, 1);
  const previous = JSON.stringify(h.getStored());
  const writes = h.getWrites();
  h.setReadError(new Error('模拟读取失败'));
  const ok = await App.draft.save();
  assert.equal(ok, false);
  assert.equal(App.draft.hasPending, true);
  assert.match(App.draft.lastError.message, /读取失败/);
  assert.equal(h.getWrites(), writes, '读取失败后不应发起覆盖写入');
  assert.equal(JSON.stringify(h.getStored()), previous, '原有草稿列表必须保持不变');
  assert.match(toasts.at(-1).text, /模拟读取失败/);
});

test('关联数据集缺失时保留引用元数据与绑定环境，不调用清空式的数据源 close', async () => {
  const { App, Utils } = loadAppVm();
  const toasts = [];
  Utils.toast = (text, type) => toasts.push({ text, type });
  let closed = 0;
  let uiUpdates = 0;
  let navUpdates = 0;
  App.dataSource.updateUI = () => { uiUpdates++; };
  App.dataSource.updateNavUI = () => { navUpdates++; };
  App.dataSource.close = async () => { closed++; };
  App.dataSource.loadLocalDataset = async (id, opts) => {
    assert.equal(id, 'dataset-gone');
    assert.equal(opts.fromProject, true);
    App.dataSource._lastLocalLoadFailure = 'missing';
    return false;
  };
  App.state.batch = { identity: { sheet: '', field: '编号' }, templateData: { objects: [{ id: 'a' }] }, activeInstanceId: 'inst-1', activePageIndex: 0, instances: [{ id: 'inst-1', overrides: { props: { a: { fill: 'red' } } } }] };
  App.state.dataSource = { isActive: false, sourceKind: '', datasetId: '', fileName: '', copyField: '数量', identityField: '', currentSheet: '' };
  App.state.paperType = 'ruled';
  App.state.dataSource.getOutputPageIndices = () => [0, 1, 2];
  App.dataSource.getOutputPageIndices = () => [0, 1, 2];
  App.paper.getSettings = () => ({ labelCols: 1, labelRows: 1, labelQuantity: 1 });
  App.canvas = { getObjects: () => [] };
  const meta = { sourceKind: 'local', datasetId: 'dataset-gone', fileName: '客户名单', currentSheet: '客户', identityField: '编号', imgDirId: 'dir-1' };
  const result = await App.dataSource.syncFromProject(meta);
  assert.equal(result, false);
  assert.equal(closed, 0, '不能用 close 清空仍可恢复的引用');
  const s = App.state.dataSource;
  assert.equal(s.isUnavailable, true);
  assert.equal(s.unavailableReason, 'missing');
  assert.equal(s.isActive, false);
  assert.equal(s.sourceKind, 'local');
  assert.equal(s.datasetId, 'dataset-gone');
  assert.equal(s.fileName, '客户名单');
  assert.equal(s.currentSheet, '客户');
  assert.equal(s.identityField, '编号');
  assert.equal(s.copyField, '数量');
  assert.equal(s.imgDirId, 'dir-1');
  assert.equal(s.data.length, 0);
  assert.equal(s.workbook, null);
  assert.equal(App.batch.state.instances[0].overrides.props.a.fill, 'red', '缺失数据集不能清空已有实例覆盖');
  assert.equal(App.batch.state.templateData.objects.length, 1);
  assert.equal(App.dataSource.calculateTotalPages(), 1, '缺失数据源不按空数据展开页面');
  assert.ok(uiUpdates >= 1 && navUpdates >= 1);
  assert.equal(toasts.length, 1);
  assert.equal(toasts[0].type, 'error');
  assert.match(toasts[0].text, /关联数据源不可用/);
  assert.match(toasts[0].text, /项目设计和字段绑定已保留/);
});
