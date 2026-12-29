const test = require('node:test');
const assert = require('node:assert/strict');
const { loadAppVm } = require('../helpers/app-vm');
const plain = (value) => JSON.parse(JSON.stringify(value));

test('项目预检：为变量图片占位并收集文字、表格与组合内字体', () => {
  const { App } = loadAppVm();
  const objects = [
    { type: 'image', dataBinding: { type: 'variable' }, src: '' },
    { type: 'image', src: './static/rotate.png' },
    { type: 'i-text', fontFamily: 'SourceHanSansCN', text: '标题' },
    { type: 'group', objects: [{ type: 'textbox', fontFamily: 'Custom Font' }] },
    { type: 'group', isTable: true, tableData: { cells: [[null, { fontFamily: 'SourceHanSerifCN-Bold' }]] } },
  ];
  assert.equal(App.io._fillImagePlaceholders(objects), true);
  assert.match(objects[0].src, /^data:image\/png;base64,/);
  assert.equal(objects[1].src, './static/rotate.png');
  assert.equal(App.io._fillImagePlaceholders(objects), false, '已占位或静态图片不应反复改写');
  const families = App.io._projectFontFamilies({
    canvasData: { objects },
    batch: { templateData: { objects: [{ type: 'i-text', fontFamily: 'Batch Font' }] } },
  });
  assert.deepEqual([...families].sort(), ['Batch Font', 'Custom Font', 'SourceHanSansCN', 'SourceHanSerifCN-Bold']);
});

test('历史备份可完整恢复各实例栈、活动键、索引与字节计数', () => {
  const { App } = loadAppVm();
  let uiUpdates = 0;
  App.history.updateUI = () => { uiUpdates++; };
  Object.assign(App.history, {
    stacks: { '__template__': ['a', 'b', 'c'], label1: ['x', 'y'] },
    stackSizesByKey: { '__template__': [1, 1, 1], label1: [1, 1] },
    totalsByKey: { '__template__': 3, label1: 2 },
    indicesByKey: { '__template__': 1, label1: 1 },
    activeKey: '__template__', stack: ['a', 'b', 'c'], stackSizes: [1, 1, 1], totalBytes: 3, index: 1, locked: true,
  });
  const backup = App.io._captureHistoryState();
  App.history.resetAll();
  App.history._ensure('__template__');
  App.history.stack.push('temporary'); App.history.stackSizes.push(9); App.history.totalBytes = 9; App.history.index = 0;
  App.history.stacks.dirty = ['z'];
  App.io._restoreHistoryState(backup);
  const h = App.history;
  assert.deepEqual(plain(h.stacks), { '__template__': ['a', 'b', 'c'], label1: ['x', 'y'] });
  assert.deepEqual(plain(h.stackSizesByKey), { '__template__': [1, 1, 1], label1: [1, 1] });
  assert.equal(h.activeKey, '__template__');
  assert.deepEqual(plain(h.stack), ['a', 'b', 'c']);
  assert.equal(h.index, 1);
  assert.equal(h.totalBytes, 3);
  assert.equal(h.locked, false);
  assert.ok(uiUpdates >= 1);
});

test('批量画布快照为新增对象分配稳定 ID 并同步回活对象', () => {
  const { App } = loadAppVm();
  const live = [{ type: 'i-text', text: '已有对象' }, { type: 'rect', fill: '#f00' }];
  App.canvas = {
    getObjects: () => live,
    toJSON: () => ({ objects: live.map((o) => ({ ...o })) }),
  };
  const first = App.batch._canvasJson();
  assert.equal(first.objects.length, 2);
  assert.ok(first.objects[0].id);
  assert.ok(first.objects[1].id);
  assert.equal(live[0].id, first.objects[0].id);
  assert.equal(live[1].id, first.objects[1].id);
  assert.equal(live[0].id === live[1].id, false);
  const second = App.batch._canvasJson();
  assert.equal(second.objects[0].id, first.objects[0].id, '再次提交不应重新生成 ID');
  assert.equal(second.objects[1].id, first.objects[1].id);
  assert.equal(live[0].id, first.objects[0].id);
});

function exportHarness() {
  const { App } = loadAppVm();
  const object = { id: 'txt-1', type: 'i-text', rawContent: '客户', isGrid: false };
  const container = { scrollLeft: 18, scrollTop: 26 };
  let active = object;
  const calls = [];
  App.state.paperType = 'ruled';
  App.state.paper = undefined;
  App.state.currentDataIndex = 1;
  App.state.hasUnsavedChanges = true;
  App.state.zoom = 0.75;
  App.state.label = { mode: 'design', previewPage: 0 };
  App.state.batch = { activePageIndex: 1, activeInstanceId: 'instance-2', templateData: null, instances: [] };
  App.state.dataSource = {
    isUnavailable: false,
    getOutputPageIndices: () => [0, 1, 2],
  };
  App.dataSource.renderPage = async (index) => {
    calls.push('render:' + index);
    App.state.currentDataIndex = index;
    App.state.batch.activePageIndex = index;
    App.state.batch.activeInstanceId = 'instance-' + (index + 1);
  };
  App.dataSource.updateNavUI = () => calls.push('nav');
  App.dataSource.getOutputPageIndices = () => [0, 1, 2];
  App.canvas = {
    getObjects: () => [object],
    getActiveObjects: () => (active ? [active] : []),
    getActiveObject: () => active,
    setActiveObject: (obj) => { active = obj; calls.push('select:' + obj.id); },
    discardActiveObject: () => { active = null; },
    requestRenderAll: () => calls.push('render'),
    viewportTransform: [0.75, 0, 0, 0.75, 12, 7],
    setViewportTransform: (vpt) => { App.canvas.viewportTransform = vpt.slice(); calls.push('vpt'); },
  };
  App.printHistory = { captureCurrentCanvas: async () => { calls.push('capture'); } };
  App.ui = { updateInspector: () => calls.push('inspector') };
  App.zoom = { apply: (scale) => { App.state.zoom = scale; calls.push('zoom:' + scale); } };
  App.content = { render: async () => {} };
  App.label = {};
  return { App, calls, container, object, originalVpt: App.canvas.viewportTransform.slice() };
}

test('导出页循环按数据页渲染，结束后恢复原页、选区、缩放与滚动；回调失败也恢复', async () => {
  const previousDocument = globalThis.document;
  const h = exportHarness();
  globalThis.document = { getElementById: (id) => (id === 'scrollContainer' ? h.container : null) };
  try {
    const visited = [];
    const results = await h.App.io._renderExportPages(async (i, count, size) => {
      visited.push({ i, count, current: h.App.state.currentDataIndex, size });
      return 'page-' + i;
    });
    assert.deepEqual(Array.from(results), ['page-0', 'page-1', 'page-2']);
    assert.deepEqual(visited.map((x) => x.i), [0, 1, 2]);
    assert.deepEqual(visited.map((x) => x.current), [0, 1, 2]);
    assert.equal(visited[0].size.w, 210, '回调应收到当前纸张宽度（默认 A4）');
    assert.equal(visited[0].size.h, 297, '回调应收到当前纸张高度（默认 A4）');
    assert.equal(h.App.state.currentDataIndex, 1, '应回到原数据页');
    assert.equal(h.App.state.batch.activePageIndex, 1);
    assert.equal(h.App.state.batch.activeInstanceId, 'instance-2');
    assert.equal(h.App.canvas.getActiveObject().id, 'txt-1', '应恢复原选中对象');
    assert.equal(h.App.state.zoom, 0.75);
    assert.deepEqual(h.App.canvas.viewportTransform, h.originalVpt);
    assert.equal(h.container.scrollLeft, 18);
    assert.equal(h.container.scrollTop, 26);
    assert.equal(h.App.state.hasUnsavedChanges, true);
    assert.ok(h.calls.includes('render:1'));

    let failure = null;
    await assert.rejects(
      () => h.App.io._renderExportPages(async (i) => { if (i === 2) throw new Error('第二页失败'); return i; }),
      (error) => { failure = error; return /第二页失败/.test(error.message); },
    );
    assert.match(failure.message, /第二页失败/);
    assert.equal(h.App.state.currentDataIndex, 1, '中途失败后应回到原数据页');
    assert.equal(h.App.batch.state.activeInstanceId, 'instance-2');
    assert.equal(h.App.canvas.getActiveObject().id, 'txt-1');
    assert.equal(h.App.state.zoom, 0.75);
    assert.deepEqual(h.App.canvas.viewportTransform, h.originalVpt);

    h.App.state.dataSource.isUnavailable = true;
    let cbCalled = false;
    await assert.rejects(() => h.App.io._renderExportPages(async () => { cbCalled = true; }), /关联数据源不可用/);
    assert.equal(cbCalled, false, '缺失数据源时不能生成任何页面');
    assert.equal(h.App.state.currentDataIndex, 1);
  } finally {
    globalThis.document = previousDocument;
  }
});

test('取消后的画布恢复失败必须按失败抛出，不能被取消标记掩盖', async () => {
  const previousDocument = globalThis.document;
  const originalConsoleError = console.error;
  const loggedErrors = [];
  console.error = (...args) => loggedErrors.push(args);
  const h = exportHarness();
  globalThis.document = { getElementById: (id) => (id === 'scrollContainer' ? h.container : null) };
  try {
    const task = h.App.io._beginOutputTask('svg');
    let release;
    let startedResolve;
    const gate = new Promise((resolve) => { release = resolve; });
    const started = new Promise((resolve) => { startedResolve = resolve; });
    const promise = h.App.io._renderExportPages(async () => {
      startedResolve();
      await gate;
      return 'late-page';
    }, { task, label: '正在导出 SVG' });
    await started;
    assert.equal(h.App.io.requestCancelOutput(), true);
    const originalRestore = h.App.io._restoreOutputViewState;
    h.App.io._restoreOutputViewState = async () => {
      throw new Error('模拟恢复失败');
    };
    release();
    let rejection = null;
    await assert.rejects(() => promise, (error) => {
      rejection = error;
      return true;
    });
    assert.equal(h.App.io._isOutputCancellation(rejection), false, '恢复失败不能继续标记为已取消');
    assert.equal(rejection.outputRestoreFailed, true, '必须标记恢复失败，供提示文案区分影响');
    assert.equal(typeof rejection.retryRestore, 'function', '恢复失败应携带可重试的恢复入口');
    assert.equal(task.restoreFailed, true);
    assert.match(rejection.message, /取消输出后恢复画布状态失败/);
    assert.match(rejection.message, /模拟恢复失败/);
    h.App.io._restoreOutputViewState = originalRestore;
    await rejection.retryRestore();
    assert.equal(h.App.state.currentDataIndex, 1, '重试恢复应再次执行输出前的画布状态恢复');
    assert.equal(h.App.canvas.getActiveObject().id, 'txt-1');
    assert.equal(h.App.state.zoom, 0.75);
    h.App.io._finishOutputTask(task, 'failed');
    assert.equal(h.App.io.getOutputTaskState().status, 'failed');
    assert.ok(loggedErrors.some((args) => args.some((part) => /恢复导出前的画布状态失败/.test(String(part)))), '技术详情仍应记录到控制台');
  } finally {
    console.error = originalConsoleError;
    globalThis.document = previousDocument;
  }
});
