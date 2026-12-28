const test = require('node:test');
const assert = require('node:assert/strict');
const { loadAppVm } = require('../helpers/app-vm');

test('毫米换算与 96 DPI 约定在可接受误差内', () => {
  const { Utils, CONFIG } = loadAppVm();
  assert.equal(CONFIG.DPI, 96);
  assert.ok(Math.abs(Utils.mm2px(25.4) - 96) < 0.01);
  assert.ok(Math.abs(Utils.mm2px(120) - (120 / 25.4) * 96) < 0.01);
  assert.ok(Math.abs(Utils.px2mm(Utils.mm2px(80)) - 80) < 1e-9);
  assert.equal(Utils.pt2px(20), Math.round(20 * 1.3333));
});

test('本地数据集校验会统一字符串单元格并拒绝损坏的结构', () => {
  const { App } = loadAppVm();
  const checked = App.localData.validateDataset({
    name: '  客户名单  ',
    tables: [{ name: 'Sheet1', fields: [' 姓名 ', '数量'], rows: [{ 姓名: '张三', 数量: 12, 空列: '' }] }],
  });
  assert.equal(checked.name, '客户名单');
  assert.deepEqual(Array.from(checked.tables[0].fields), ['姓名', '数量']);
  assert.deepEqual(JSON.parse(JSON.stringify(checked.tables[0].rows)), [{ 姓名: '张三', 数量: '12' }]);
  assert.equal(checked.schema, 1);
  assert.throws(() => App.localData.validateDataset(null), /结构无效/);
  assert.throws(() => App.localData.validateDataset({ name: 'x', tables: [{ name: 'T', fields: ['a'], rows: [{ b: '1' }] }] }), /未定义列/);
});

test('本地数据集转工作簿保留表名、字段文本和行值', () => {
  const XLSX = { utils: { encode_cell: ({ r, c }) => `r${r}c${c}`, encode_range: ({ s, e }) => `${s.r},${s.c}-${e.r},${e.c}` } };
  const { App } = loadAppVm({ XLSX });
  const workbook = App.localData.toWorkbook({ tables: [{ name: '客户', fields: ['姓名', '编号'], rows: [{ 姓名: '张三', 编号: 'A-1' }] }] });
  assert.deepEqual(Array.from(workbook.SheetNames), ['客户']);
  assert.equal(workbook.Sheets['客户'].r0c0.v, '姓名');
  assert.equal(workbook.Sheets['客户'].r1c0.v, '张三');
  assert.equal(workbook.Sheets['客户'].r1c1.v, 'A-1');
  assert.equal(workbook.Sheets['客户'].r0c1.t, 's');
  assert.equal(workbook.Sheets['客户']['!ref'], '0,0-1,1');
});

function batchHarness() {
  const { App } = loadAppVm();
  const rows = [{ 姓名: '张三', 城市: '上海' }, { 姓名: '李四', 城市: '北京' }, { 姓名: '王五', 城市: '深圳' }];
  const templateData = {
    version: '5.3.0',
    objects: [
      { id: 'src', type: 'i-text', left: 20, top: 20, text: '通用标题', rawContent: '通用标题', syncMode: 'share', sharedId: 'title' },
      { id: 'ref', type: 'i-text', left: 20, top: 60, text: '', rawContent: '', syncMode: 'ref', refId: 'title' },
      { id: 'name', type: 'i-text', left: 20, top: 100, text: '', rawContent: '', dataBinding: { type: 'variable', sheet: 'Sheet1', field: '姓名' } },
    ],
  };
  App.state.batch = { formatVersion: 2, templateId: 'tpl', templateRevision: 1, templateData, identity: { sheet: 'Sheet1', field: '' }, activeInstanceId: '', activePageIndex: 0, instances: [] };
  App.state.dataSource = { isActive: true, workbook: null, currentSheet: 'Sheet1', sheetNames: ['Sheet1'], data: rows, headers: ['姓名', '城市'], copyField: '', printRows: null, currentDataIndex: 0, imageDirId: null };
  App.dataSource._sheetCache = { Sheet1: rows };
  const makeInstance = (id, idx, overrides) => ({ id, pageIndex: idx, source: { sheet: 'Sheet1', rowIndex: idx, copyIndex: 0, copies: 1, itemIndex: idx }, overrides: overrides || App.batch._emptyOverrides() });
  return { App, templateData, makeInstance };
}

test('批量解析按数据行绑定，并按实例隔离共享内容且不回写模板', () => {
  const { App, templateData, makeInstance } = batchHarness();
  const templateBefore = JSON.stringify(templateData);
  const overridesA = App.batch._emptyOverrides();
  overridesA.content.src = { rawContent: '甲页专属' };
  const pageA = makeInstance('a', 0, overridesA);
  const pageB = makeInstance('b', 1);
  const resolvedA = App.batch.resolveInstance(pageA);
  const resolvedB = App.batch.resolveInstance(pageB);
  const byId = (resolved, id) => resolved.objects.find((obj) => obj.id === id);
  assert.equal(byId(resolvedA, 'name').rawContent, '张三');
  assert.equal(byId(resolvedB, 'name').rawContent, '李四');
  assert.equal(byId(resolvedA, 'src').rawContent, '甲页专属');
  assert.equal(byId(resolvedA, 'ref').rawContent, '甲页专属');
  assert.equal(byId(resolvedB, 'src').rawContent, '通用标题');
  assert.equal(byId(resolvedB, 'ref').rawContent, '通用标题');
  assert.equal(JSON.stringify(templateData), templateBefore, '解析实例不能改写模板基础层');
  const resolvedAgain = App.batch.resolveInstance(pageB);
  assert.equal(byId(resolvedAgain, 'ref').rawContent, '通用标题');
  assert.equal(byId(resolvedAgain, 'name').rawContent, '李四');
});

test('共享内容计算只在同一实例内查找来源，并支持前缀后缀与缺失引用', () => {
  const { App } = loadAppVm();
  const sourceA = { batchInstanceId: 'a', syncMode: 'share', sharedId: 's1', rawContent: '甲页文字' };
  const refA = { batchInstanceId: 'a', syncMode: 'ref', refId: 's1', rawContent: '', prefixRaw: '[', suffixRaw: ']' };
  const sourceB = { batchInstanceId: 'b', syncMode: 'share', sharedId: 's1', rawContent: '乙页文字' };
  const refB = { batchInstanceId: 'b', syncMode: 'ref', refId: 's1', rawContent: '' };
  const missing = { batchInstanceId: 'b', syncMode: 'ref', refId: 'nope', rawContent: '' };
  App.canvas = { getObjects: () => [sourceA, refA, sourceB, refB, missing] };
  assert.equal(App.content.compute(refA), '[甲页文字]');
  assert.equal(App.content.compute(refB), '乙页文字');
  assert.equal(App.content.compute(missing), '{引用丢失}');
  assert.equal(App.content.findObjectBySharedId('s1', refB), sourceB);
  const interpolation = { rawContent: '标题-{s1}', syncMode: 'none', batchInstanceId: 'c' };
  assert.equal(App.content.compute(interpolation, true), '标题-{s1}', '跨实例引用不应解析到其他实例来源');
  const globalInterpolation = { rawContent: '标题-{s1}', syncMode: 'none' };
  assert.equal(App.content.compute(globalInterpolation, true), '标题-甲页文字', '无实例上下文时保留原有全局共享行为');
});

test('份数规则将合法数量展开为虚拟页，异常值回退为一份', () => {
  const { App } = loadAppVm();
  App.state.paperType = 'ruled';
  App.canvas = { getObjects: () => [] };
  App.state.batch = { templateData: { objects: [] }, instances: [] };
  App.state.dataSource = {
    isActive: true, workbook: null, currentSheet: '客户', currentDataIndex: 0, printRows: null, copyField: '数量',
    data: [{ 数量: '2' }, { 数量: '1' }, { 数量: '0' }, { 数量: 'abc' }, { 数量: '3' }],
  };
  App.paper.getSettings = () => ({ labelQuantity: 1 });
  App.dataSource._invalidateVirtual();
  const items = App.dataSource.getLabelItems();
  assert.deepEqual(Array.from(items, (item) => item.rowIndex), [0, 0, 1, 2, 3, 4, 4, 4]);
  assert.deepEqual(Array.from(items, (item) => item.copyIndex), [0, 1, 0, 0, 0, 0, 1, 2]);
  assert.equal(App.dataSource._vmFallbackRows, 2);
  App.state.dataSource.copyField = '';
  assert.equal(App.dataSource.calculateTotalPages(), 5, '未启用份数字段时每个数据行是一页');
});
