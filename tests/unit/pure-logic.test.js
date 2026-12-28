const test = require('node:test');
const assert = require('node:assert/strict');
const pure = require('../../static/pure-logic.js');

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.keys(value).forEach((key) => deepFreeze(value[key]));
  return value;
}

function near(actual, expected, epsilon = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= epsilon, actual + ' !~ ' + expected);
}

test('isPlainObject 与 hasAnyOwnKeys 覆盖空值、数组和继承属性边界', () => {
  assert.equal(pure.isPlainObject({}), true);
  assert.equal(pure.isPlainObject(Object.create(null)), true);
  assert.equal(pure.isPlainObject(null), false);
  assert.equal(pure.isPlainObject([]), false);
  assert.equal(pure.isPlainObject('x'), false);
  assert.equal(pure.hasAnyOwnKeys({ a: 1 }), true);
  assert.equal(pure.hasAnyOwnKeys({ a: undefined }), true);
  assert.equal(pure.hasAnyOwnKeys({}), false);
  assert.equal(pure.hasAnyOwnKeys(Object.create({ inherited: 1 })), false);
  assert.equal(pure.hasAnyOwnKeys(null), false);
  assert.equal(pure.hasAnyOwnKeys([1]), true);
  assert.equal(pure.hasAnyOwnKeys([]), false);
});

test('mergeInstanceObjects 合并样式、绑定、增删和顺序，且不改写模板基础层与覆盖输入', () => {
  const template = deepFreeze([
    {
      id: 'a', type: 'i-text', left: 10, top: 20, fill: '#111111', text: 'A', rawContent: 'A',
      tags: ['x', 'y'], extra: { keep: true, nested: [1, 2] },
      dataBinding: { type: 'variable', sheet: 'S1', field: 'name' },
    },
    { id: 'b', type: 'rect', left: 5, width: 10, fill: '#222222' },
    { id: 'c', type: 'i-text', rawContent: 'to remove' },
  ]);
  const overrides = deepFreeze({
    props: {
      a: { left: 99, fill: '#ff0000', tags: ['z'], extra: { nested: [3] } },
      b: { opacity: 0.5, fill: null },
      c: { left: 1 },
      missing: { left: 2 },
    },
    binding: { a: { field: 'code', sheet: 'S2' } },
    content: { a: { rawContent: '仅由 resolveInstance 处理' } },
    removedIds: ['c', 'not-there'],
    added: [
      { id: 'd', type: 'text', rawContent: 'added', left: 1, nested: { ok: true } },
      { id: 'a', type: 'rect', left: 777 },
      { type: 'no-id' },
      null,
    ],
    order: ['b', 'd', 'missing', 'a', 'b'],
  });
  const templateBefore = JSON.stringify(template);
  const overridesBefore = JSON.stringify(overrides);
  const merged = pure.mergeInstanceObjects(template, overrides);
  assert.deepEqual(merged.map((o) => o.id), ['b', 'd', 'a']);
  const a = merged.find((o) => o.id === 'a');
  const b = merged.find((o) => o.id === 'b');
  const d = merged.find((o) => o.id === 'd');
  assert.equal(a.left, 99);
  assert.equal(a.fill, '#ff0000');
  assert.deepEqual(a.tags, ['z']);
  assert.deepEqual(a.extra, { keep: true, nested: [3] });
  assert.deepEqual(a.dataBinding, { type: 'variable', sheet: 'S2', field: 'code' });
  assert.equal(a.rawContent, 'A', 'content 覆盖由 resolveInstance 后续按数据上下文解析');
  assert.equal(b.opacity, 0.5);
  assert.equal(b.fill, null, '显式 null 是有效属性覆盖');
  assert.equal(d.rawContent, 'added');
  assert.deepEqual(d.nested, { ok: true });
  assert.equal(new Set(merged.map((o) => o.id)).size, merged.length, '重复 added/order 不应产生重复对象');
  assert.equal(JSON.stringify(template), templateBefore, '模板基础层必须保持不变');
  assert.equal(JSON.stringify(overrides), overridesBefore, '覆盖配置必须保持不变');

  a.left = 1;
  a.extra.nested.push(99);
  a.tags.push('mutated');
  d.nested.ok = false;
  assert.equal(template[0].left, 10);
  assert.deepEqual(template[0].extra.nested, [1, 2]);
  assert.deepEqual(template[0].tags, ['x', 'y']);
  assert.equal(d.nested.ok, false);
  assert.equal(overrides.added[0].nested.ok, true, '新增对象也必须与覆盖输入独立');
  assert.notEqual(merged[0], template[1], '返回对象必须与模板独立');
});

test('mergeInstanceObjects 兼容空输入、缺失可选集合与旧版仅 props 的覆盖', () => {
  assert.deepEqual(pure.mergeInstanceObjects(undefined, undefined), []);
  assert.deepEqual(pure.mergeInstanceObjects(null, { props: { a: { left: 2 } } }), []);
  assert.deepEqual(pure.mergeInstanceObjects([], {}), []);
  const legacyTemplate = deepFreeze([{ id: 'a', type: 'rect', left: 1, fill: '#000', nested: { keep: 1, change: 1 } }]);
  const legacyOverrides = deepFreeze({ props: { a: { fill: '#fff', nested: { change: 2 } } } });
  const merged = pure.mergeInstanceObjects(legacyTemplate, legacyOverrides);
  assert.deepEqual(merged, [{ id: 'a', type: 'rect', left: 1, fill: '#fff', nested: { keep: 1, change: 2 } }]);
  const withBinding = pure.mergeInstanceObjects([{ id: 'x', type: 'text' }], { binding: { x: { type: 'variable', field: '姓名' } }, added: 'bad', removedIds: null });
  assert.deepEqual(withBinding[0].dataBinding, { type: 'variable', field: '姓名' });
  assert.equal(JSON.stringify(legacyTemplate), JSON.stringify([{ id: 'a', type: 'rect', left: 1, fill: '#000', nested: { keep: 1, change: 1 } }]));
});

test('buildVirtualPageMap 正常展开份数并保留行顺序与原始输入', () => {
  const rows = deepFreeze([{ 数量: '2' }, { 数量: '1' }, { 数量: '3' }]);
  const options = deepFreeze({ rows, field: '数量', defaultCopies: 1, maxRowCopies: 999, maxTotalCopies: 5000 });
  const before = JSON.stringify(options);
  const result = pure.buildVirtualPageMap(options);
  assert.deepEqual(result, {
    map: [
      { rowIndex: 0, copyIndex: 0, copies: 2 },
      { rowIndex: 0, copyIndex: 1, copies: 2 },
      { rowIndex: 1, copyIndex: 0, copies: 1 },
      { rowIndex: 2, copyIndex: 0, copies: 3 },
      { rowIndex: 2, copyIndex: 1, copies: 3 },
      { rowIndex: 2, copyIndex: 2, copies: 3 },
    ],
    truncated: false,
    rowTruncated: false,
    fallbackRows: 0,
  });
  result.map[0].copies = 99;
  assert.equal(JSON.stringify(options), before, '结果修改不应回写输入行');
  assert.equal(rows[0].数量, '2');
});

test('buildVirtualPageMap 对空输入、非法份数、单行/总量上限和数字文本做边界处理', () => {
  assert.deepEqual(pure.buildVirtualPageMap(), { map: [], truncated: false, rowTruncated: false, fallbackRows: 0 });
  assert.deepEqual(pure.buildVirtualPageMap({ rows: [{ n: 2 }], field: '' }), { map: [], truncated: false, rowTruncated: false, fallbackRows: 0 });
  assert.deepEqual(pure.buildVirtualPageMap({ rows: [], field: 'n' }), { map: [], truncated: false, rowTruncated: false, fallbackRows: 0 });
  assert.deepEqual(pure.buildVirtualPageMap(null), { map: [], truncated: false, rowTruncated: false, fallbackRows: 0 });
  const rows = deepFreeze([{ n: '0' }, { n: '-2' }, { n: 'abc' }, { n: '' }, { n: null }, { n: undefined }, { n: {} }, { n: '  ' }]);
  const fallback = pure.buildVirtualPageMap({ rows, field: 'n', defaultCopies: 2 });
  assert.equal(fallback.fallbackRows, rows.length);
  assert.equal(fallback.map.length, rows.length * 2);
  assert.deepEqual(fallback.map.slice(0, 2), [
    { rowIndex: 0, copyIndex: 0, copies: 2 },
    { rowIndex: 0, copyIndex: 1, copies: 2 },
  ]);
  const numeric = pure.buildVirtualPageMap({ rows: [{ n: 2 }, { n: ' 3 ' }, { n: '4份' }, { n: 1.9 }], field: 'n', defaultCopies: 1 });
  assert.deepEqual(numeric.map.map((item) => [item.rowIndex, item.copyIndex, item.copies]), [
    [0, 0, 2], [0, 1, 2], [1, 0, 3], [1, 1, 3], [1, 2, 3], [2, 0, 4], [2, 1, 4], [2, 2, 4], [2, 3, 4], [3, 0, 1],
  ]);
  const capped = pure.buildVirtualPageMap({ rows: [{ n: '9' }, { n: '1' }], field: 'n', defaultCopies: 1, maxRowCopies: 2, maxTotalCopies: 2 });
  assert.deepEqual(capped, {
    map: [{ rowIndex: 0, copyIndex: 0, copies: 2 }, { rowIndex: 0, copyIndex: 1, copies: 2 }],
    truncated: true,
    rowTruncated: true,
    fallbackRows: 0,
  });
  const defaultCopies = pure.buildVirtualPageMap({ rows: [{ n: 'bad' }, { n: 1 }], field: 'n', defaultCopies: 0, maxTotalCopies: 2 });
  assert.deepEqual(defaultCopies.map.map((item) => item.rowIndex), [0, 1]);
  assert.equal(defaultCopies.fallbackRows, 1);
});

test('resolveVirtualPage 解析边界页号、空映射回退并返回独立对象', () => {
  const map = deepFreeze([{ rowIndex: 0, copyIndex: 0, copies: 2 }, { rowIndex: 0, copyIndex: 1, copies: 2 }, { rowIndex: 2, copyIndex: 2, copies: 3 }]);
  assert.deepEqual(pure.resolveVirtualPage(map, 0), { rowIndex: 0, copyIndex: 0, copies: 2 });
  assert.deepEqual(pure.resolveVirtualPage(map, 1), { rowIndex: 0, copyIndex: 1, copies: 2 });
  assert.deepEqual(pure.resolveVirtualPage(map, 2.9), { rowIndex: 2, copyIndex: 2, copies: 3 });
  assert.deepEqual(pure.resolveVirtualPage(map, 999), { rowIndex: 2, copyIndex: 2, copies: 3 });
  assert.deepEqual(pure.resolveVirtualPage(map, -5), { rowIndex: 0, copyIndex: 0, copies: 2 });
  assert.deepEqual(pure.resolveVirtualPage(map, 'not-a-number'), { rowIndex: 0, copyIndex: 0, copies: 2 });
  const first = pure.resolveVirtualPage(map, 0);
  first.copies = 99;
  assert.equal(map[0].copies, 2);
  assert.deepEqual(pure.resolveVirtualPage([], 3), { rowIndex: 3, copyIndex: 0, copies: 1 });
  assert.deepEqual(pure.resolveVirtualPage(null, -2), { rowIndex: 0, copyIndex: 0, copies: 1 });
  assert.deepEqual(pure.resolveVirtualPage([], '7'), { rowIndex: 7, copyIndex: 0, copies: 1 });
});

test('getProjectLoadError 兼容旧版缺省/null 字段，并对当前可选结构给出原有错误文案', () => {
  const legacy = deepFreeze({ version: 1, canvasData: { objects: [] } });
  assert.equal(pure.getProjectLoadError(legacy), null);
  assert.equal(pure.getProjectLoadError({}), null);
  assert.equal(pure.getProjectLoadError({
    settings: {}, dataSource: {}, frozenData: {}, previewData: { objects: [{ type: 'text' }] },
    batch: { templateData: { objects: [{ type: 'rect' }] }, instances: [] },
    canvasData: { objects: [{ type: 'group', objects: [{ type: '' }] }, { type: 'rect' }] },
  }), null);
  assert.equal(pure.getProjectLoadError({ canvasData: { objects: [] }, settings: null, dataSource: null, frozenData: null, previewData: null, batch: null }), null);
  assert.equal(pure.getProjectLoadError({ canvasData: { objects: [{ type: ' ' }] } }), null, '加载预检保持旧行为：空白 type 交给后续 Fabric 预检');
  assert.equal(pure.getProjectLoadError({ batch: { templateData: null } }), null);
  assert.equal(pure.getProjectLoadError(null), '文件内容不是有效的项目对象');
  assert.equal(pure.getProjectLoadError([]), '文件内容不是有效的项目对象');
  assert.equal(pure.getProjectLoadError('text'), '文件内容不是有效的项目对象');
  for (const [key, label] of [['settings', '项目设置'], ['dataSource', '数据源信息'], ['frozenData', '冻结数据'], ['previewData', '当前页预览'], ['batch', '批量页面']]) {
    const data = { [key]: [] };
    assert.equal(pure.getProjectLoadError(data), label + '格式无效');
  }
  assert.equal(pure.getProjectLoadError({ batch: { templateData: [] } }), '批量页面模板格式无效');
  assert.equal(pure.getProjectLoadError({ batch: { templateData: {} } }), '批量页面模板格式无效');
  assert.equal(pure.getProjectLoadError({ canvasData: {} }), '画布缺少有效的对象列表');
  assert.equal(pure.getProjectLoadError({ canvasData: { objects: {} } }), '画布缺少有效的对象列表');
  assert.equal(pure.getProjectLoadError({ canvasData: { objects: [{ type: 'rect' }, { type: '' }] } }), '画布第 2 个对象缺少类型，无法恢复');
  assert.equal(pure.getProjectLoadError({ canvasData: { objects: [{ type: 'rect' }, null] } }), '画布第 2 个对象缺少类型，无法恢复');
  assert.equal(pure.getProjectLoadError({ batch: { templateData: { objects: [{ type: 'rect' }, { type: 'text' }, { type: 1 }] } } }), '批量模板第 3 个对象缺少类型，无法恢复');
  assert.equal(pure.getProjectLoadError({ previewData: { objects: 'bad' } }), '当前页预览缺少有效的对象列表');
  assert.equal(pure.getProjectLoadError({ previewData: { objects: [{ type: 'rect' }, {}] } }), '当前页预览第 2 个对象缺少类型，无法恢复');
});

test('collectProjectStructureIssues 报告嵌套/批次结构问题，兼容旧版且不修改输入', () => {
  const legacy = deepFreeze({ version: 1, canvasData: { objects: [{ type: 'rect' }] } });
  assert.deepEqual(pure.collectProjectStructureIssues(legacy, 'legacy.paper'), []);
  assert.deepEqual(pure.collectProjectStructureIssues(null, 'null.paper'), ['null.paper: 项目内容不是有效对象']);
  const valid = deepFreeze({
    canvasData: { objects: [{ type: 'group', objects: [{ type: 'rect' }] }] },
    previewData: { objects: [] },
    batch: { formatVersion: 2, identity: { sheet: 'S', field: 'id' }, instances: [{ overrides: { props: {}, content: {}, binding: {}, added: [{ type: 'rect' }], removedIds: [], order: [] } }], templateData: { objects: [{ type: 'i-text' }] } },
  });
  assert.deepEqual(pure.collectProjectStructureIssues(valid, 'valid.paper'), []);
  const bad = deepFreeze({
    canvasData: { objects: [{ type: '' }, { left: 1 }, { type: 'group', objects: [{ type: 'rect' }, { type: '' }] }, { type: 'group', objects: 'bad' }] },
    previewData: { objects: [{ type: 'text' }] },
    batch: {
      formatVersion: 'old', identity: { sheet: 1 },
      templateData: { objects: [{ type: '' }] },
      instances: [null, { overrides: { props: [], added: [{ type: '' }], removedIds: 'bad', order: {} } }],
    },
  });
  const before = JSON.stringify(bad);
  const issues = pure.collectProjectStructureIssues(bad, 'bad.paper');
  const has = (needle) => assert.ok(issues.some((issue) => issue.includes(needle)), needle + ' missing from ' + issues.join('\n'));
  has('缺少有效的 type');
  has('子对象列表 objects 应为数组');
  has('bad.paper batch.formatVersion 应为正数');
  has('bad.paper batch.identity.sheet 应为字符串');
  has('bad.paper batch.instances 第 1 项: 不是有效对象');
  has('bad.paper batch.instances 第 2 项.overrides.props 应为对象');
  has('bad.paper batch.instances 第 2 项.overrides.removedIds 应为数组');
  has('bad.paper batch.instances 第 2 项.overrides.order 应为数组');
  has('bad.paper batch.instances 第 2 项.overrides.added 第 1 个对象: 缺少有效的 type');
  assert.equal(JSON.stringify(bad), before);
  assert.ok(pure.collectProjectStructureIssues({}, 'empty.paper').includes('empty.paper: 缺少有效的 canvasData.objects'));
  assert.ok(pure.collectProjectStructureIssues({ canvasData: { objects: [] }, previewData: { objects: 'bad' } }, 'p.paper').some((issue) => issue.includes('previewData 缺少有效的 objects 数组')));
  assert.ok(pure.collectProjectStructureIssues({ canvasData: { objects: [] }, batch: { templateData: null, instances: null } }, 'p.paper').length === 0);
});

test('computePaperPixelSize / computeScaledPixelSize 覆盖正常、空值、异常值和取整边界', () => {
  const paper = pure.computePaperPixelSize(120, 80);
  near(paper.width, 453.54);
  near(paper.height, 302.36);
  assert.deepEqual(pure.computePaperPixelSize(10, 20, 4), { width: 40, height: 80 });
  assert.deepEqual(pure.computePaperPixelSize(0, 80), { width: 0, height: 0 });
  assert.deepEqual(pure.computePaperPixelSize(-1, 80), { width: 0, height: 0 });
  assert.deepEqual(pure.computePaperPixelSize(undefined, null), { width: 0, height: 0 });
  assert.deepEqual(pure.computePaperPixelSize('bad', 80), { width: 0, height: 0 });
  const fallbackFactor = pure.computePaperPixelSize(10, 20, -3);
  near(fallbackFactor.width, 37.795);
  near(fallbackFactor.height, 75.59);

  assert.deepEqual(pure.computeScaledPixelSize(453.54, 302.36, 2), { width: 907, height: 605 });
  assert.deepEqual(pure.computeScaledPixelSize(453.54, 302.36), { width: 454, height: 302 });
  assert.deepEqual(pure.computeScaledPixelSize(794, 1123, 0.5), { width: 397, height: 562 });
  assert.deepEqual(pure.computeScaledPixelSize(100.4, 100.5, 1), { width: 100, height: 101 });
  assert.deepEqual(pure.computeScaledPixelSize(0, 10, 2), { width: 0, height: 0 });
  assert.deepEqual(pure.computeScaledPixelSize(10, 20, 0), { width: 0, height: 0 });
  assert.deepEqual(pure.computeScaledPixelSize(10, 20, -1), { width: 0, height: 0 });
  assert.deepEqual(pure.computeScaledPixelSize('x', 20, 1), { width: 0, height: 0 });
  assert.deepEqual(pure.computeScaledPixelSize(undefined, null, undefined), { width: 0, height: 0 });
});

test('normalizeSnapshotForCompare 递归忽略空前后缀，保留非空/旧格式并兼容坏 JSON', () => {
  const snapshot = {
    kind: 'template-state',
    objects: [{ id: 'a', prefixRaw: '', suffixRaw: '', rawContent: 'x', nested: { prefixRaw: '', suffixRaw: '】', keep: 1 } }],
    overrides: { a: { content: { a: { prefixRaw: '【', suffixRaw: '' } } } },
  };
  const before = JSON.stringify(snapshot);
  assert.equal(pure.normalizeSnapshotForCompare(snapshot), before, '非字符串保持原行为：仅序列化，不做递归规范化');
  const normalized = pure.normalizeSnapshotForCompare(JSON.stringify(snapshot));
  assert.deepEqual(JSON.parse(normalized), {
    kind: 'template-state',
    objects: [{ id: 'a', rawContent: 'x', nested: { suffixRaw: '】', keep: 1 } }],
    overrides: { a: { content: { a: { prefixRaw: '【' } } } },
  });
  assert.equal(JSON.stringify(snapshot), before, '对象输入不得被修改');
  assert.equal(pure.normalizeSnapshotForCompare(JSON.stringify(snapshot)), normalized);
  const legacy = '{"id":"old","objects":[{"type":"i-text","text":"t"}]}';
  assert.equal(pure.normalizeSnapshotForCompare(legacy), legacy);
  assert.equal(pure.normalizeSnapshotForCompare('{broken'), '{broken');
  assert.equal(pure.normalizeSnapshotForCompare(''), '');
  assert.equal(pure.normalizeSnapshotForCompare('null'), 'null');
  assert.equal(pure.normalizeSnapshotForCompare(null), 'null');
  assert.equal(pure.normalizeSnapshotForCompare(undefined), undefined);
  assert.equal(pure.normalizeSnapshotForCompare('{"prefixRaw":"","suffixRaw":""}'), '{}');
  const withEmptyArrays = pure.normalizeSnapshotForCompare('{"arr":[{"prefixRaw":"","suffixRaw":""},null,"text"]}');
  assert.equal(withEmptyArrays, '{"arr":[{},null,"text"]}');
});
