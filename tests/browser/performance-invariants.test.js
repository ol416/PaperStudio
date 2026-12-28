const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('../helpers/static-server');
const { launchBrowser, openApp } = require('../helpers/browser');

let server;
let browser;
test.before(async () => { server = await startServer(); browser = await launchBrowser(); });
test.after(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function withApp(fn) {
  const { context, page } = await openApp(browser, server.url, { suspendDraft: true });
  try {
    await fn(page);
    assert.deepEqual(page.pageErrors, [], '页面不应出现未捕获异常');
  } finally {
    await context.close();
  }
}

test('覆盖统计缓存随单页例外的新增、切换和清除即时失效，模板基础层保持不变', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      const loaded = await window.__psTest.loadCsvText('姓名\n甲\n乙\n丙\n丁', 'override-cache.csv');
      App.tools.addText();
      const txt = App.canvas.getActiveObject();
      txt.set({ left: 96, top: 80, fill: '#1d4ed8', fontSize: 28 });
      txt.dataBinding = { type: 'variable', sheet: loaded.sheet, field: '姓名' };
      txt.rawContent = '';
      App.history.saveState();
      await App.dataSource.renderPage(0);
      const id = App.canvas.getObjects().find((o) => o.type === 'i-text').id;
      const templateFill = () => App.batch.state.templateData.objects.find((o) => o.id === id).fill;
      const pages = () => App.batch.getModifiedInstances().map((item) => item.pageIndex);
      const initial = pages();
      App.batch.toggleExceptionMode();
      let current = App.canvas.getObjects().find((o) => o.id === id);
      current.set({ fill: '#dc2626' });
      current.setCoords();
      App.history.saveState();
      const afterFirst = pages();
      const afterFirstCached = pages();
      await App.dataSource.renderPage(1);
      current = App.canvas.getObjects().find((o) => o.id === id);
      const secondDefaultFill = current.fill;
      App.batch.toggleExceptionMode();
      current.set({ fill: '#16a34a' });
      current.setCoords();
      App.history.saveState();
      const afterSecond = pages();
      await App.dataSource.renderPage(0);
      current = App.canvas.getObjects().find((o) => o.id === id);
      const firstReturnFill = current.fill;
      const templateWhileOverrides = templateFill();
      await App.batch.clearCurrentOverrides();
      const afterClear = pages();
      current = App.canvas.getObjects().find((o) => o.id === id);
      return {
        initial, afterFirst, afterFirstCached, secondDefaultFill, afterSecond,
        firstReturnFill, templateWhileOverrides, afterClear,
        firstAfterClearFill: current.fill, templateFinal: templateFill(),
      };
    });
    assert.deepEqual(r.initial, []);
    assert.deepEqual(r.afterFirst, [0]);
    assert.deepEqual(r.afterFirstCached, [0], '重复读取应命中缓存且结果一致');
    assert.equal(r.secondDefaultFill, '#1d4ed8', '第 2 页未修改时继续使用模板颜色');
    assert.deepEqual(r.afterSecond, [0, 1], '新增第 2 页例外后缓存必须失效并重新汇总');
    assert.equal(r.firstReturnFill, '#dc2626', '返回第 1 页仍应保留显式例外');
    assert.equal(r.templateWhileOverrides, '#1d4ed8', '单页例外不得回写模板基础层');
    assert.deepEqual(r.afterClear, [1], '清除第 1 页例外后只应保留第 2 页');
    assert.equal(r.firstAfterClearFill, '#1d4ed8', '清除后应恢复模板颜色');
    assert.equal(r.templateFinal, '#1d4ed8');
  });
});

test('绑定条码同配置刷新只生成一次，换行、修改配置或重新载入对象后仍会重绘', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      window.__psTest.setPaper(120, 80, true);
      const loaded = await window.__psTest.loadCsvText('编号\nPS-001\nPS-002\nPS-003', 'barcode-cache.csv');
      const barcode = await window.__psTest.addBarcode('INITIAL');
      barcode.set({ left: 140, top: 70 });
      barcode.dataBinding = { type: 'variable', sheet: loaded.sheet, field: '编号' };
      barcode.rawContent = '';
      barcode.prefix = '编号：';
      barcode.prefixRaw = '编号：';
      barcode.suffix = '';
      barcode.suffixRaw = '';
      barcode.syncMode = 'none';
      App.history.saveState();
      let generated = 0;
      const originalGenerate = App.barcode.generateSVG;
      App.barcode.generateSVG = function (...args) {
        generated++;
        return originalGenerate.apply(this, args);
      };
      const findBarcode = () => App.canvas.getObjects().find((o) => o.isBarcode);
      const geometry = (obj) => JSON.stringify(obj.toObject().objects || []);
      try {
        await App.dataSource.renderPage(0);
        let current = findBarcode();
        const page0 = {
          text: current.barcodeConfig.text, raw: current.rawContent, generated, geometry: geometry(current),
          rendered: App.barcode.isRenderedConfig(current, current.barcodeConfig),
        };
        const firstObject = current;
        await App.dataSource.renderPage(1);
        current = findBarcode();
        const page1 = {
          text: current.barcodeConfig.text, raw: current.rawContent, generated, geometry: geometry(current),
          rendered: App.barcode.isRenderedConfig(current, current.barcodeConfig), newObject: current !== firstObject,
        };
        const beforeConfigChange = generated;
        current.barcodeConfig = { ...current.barcodeConfig, color: '#ff0000' };
        await App.content.render(current);
        const changed = findBarcode();
        const configChanged = {
          color: changed.barcodeConfig.color, text: changed.barcodeConfig.text, generated,
          rendered: App.barcode.isRenderedConfig(changed, changed.barcodeConfig), replaced: changed !== current,
        };
        await App.dataSource.renderPage(2);
        const last = findBarcode();
        return {
          page0, page1, beforeConfigChange, configChanged,
          page2: { text: last.barcodeConfig.text, raw: last.rawContent, generated, rendered: App.barcode.isRenderedConfig(last, last.barcodeConfig), replacedFromChanged: last !== changed },
        };
      } finally {
        App.barcode.generateSVG = originalGenerate;
      }
    });
    assert.deepEqual({ text: r.page0.text, raw: r.page0.raw, generated: r.page0.generated, rendered: r.page0.rendered }, { text: '编号：PS-001', raw: 'PS-001', generated: 1, rendered: true });
    assert.deepEqual({ text: r.page1.text, raw: r.page1.raw, generated: r.page1.generated, rendered: r.page1.rendered, newObject: r.page1.newObject }, { text: '编号：PS-002', raw: 'PS-002', generated: 2, rendered: true, newObject: true });
    assert.notEqual(r.page1.geometry, r.page0.geometry, '换行后条码图形应随新编号重绘');
    assert.equal(r.beforeConfigChange, 2, '切页时 hydrate 已按当前行生成，后续内容刷新不应同配置再生成一次');
    assert.equal(r.configChanged.color, '#ff0000');
    assert.equal(r.configChanged.text, '编号：PS-002');
    assert.equal(r.configChanged.generated, 3, '配置变化必须重新生成条码');
    assert.equal(r.configChanged.rendered, true);
    assert.equal(r.configChanged.replaced, true);
    assert.equal(r.page2.text, '编号：PS-003');
    assert.equal(r.page2.raw, 'PS-003');
    assert.equal(r.page2.generated, 4, '重新载入模板对象后即使配置相同也必须生成当前行条码');
    assert.equal(r.page2.rendered, true);
    assert.equal(r.page2.replacedFromChanged, true);
  });
});

test('实例协调缓存在数据重载、身份字段和虚拟份数字段变化后仍正确重建实例', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      const base = await window.__psTest.loadCsvText('姓名,编号,数量\n甲,A-001,2\n乙,A-002,1\n丙,A-003,3', 'reconcile-base.csv');
      App.tools.addText();
      const txt = App.canvas.getActiveObject();
      txt.set({ left: 80, top: 80, fontSize: 26 });
      txt.dataBinding = { type: 'variable', sheet: base.sheet, field: '姓名' };
      txt.rawContent = '';
      App.history.saveState();
      await App.dataSource.renderPage(0);
      const readName = () => App.canvas.getObjects().find((o) => o.type === 'i-text').rawContent;
      const summary = () => ({
        total: App.dataSource.calculateTotalPages(),
        instances: App.batch.state.instances.filter((i) => i.source && i.source.itemIndex >= 0).length,
        cachedTotal: App.batch._reconcileCache?.totalPages ?? null,
        name: readName(),
        page: App.batch.state.activePageIndex,
      });
      const initial = summary();
      await App.dataSource.renderPage(2);
      const switched = summary();
      await App.dataSource.renderPage(0);
      const returned = summary();
      await window.__psTest.loadCsvText('姓名,编号,数量\n一,A-101,2\n二,A-102,1\n三,A-103,3\n四,A-104,2', 'reconcile-reload.csv');
      await App.dataSource.renderPage(3);
      const afterReload = summary();
      const reloadedName3 = readName();
      App.dataSource.setIdentityField('编号');
      await window.__psTest.wait(30);
      await App.dataSource.renderPage(0);
      const identityKeys = App.batch.state.instances
        .filter((i) => i.source && i.source.itemIndex >= 0)
        .map((i) => i.recordKey)
        .sort();
      await App.dataSource.setCopyField('数量');
      const virtualInfo = {
        total: App.dataSource.calculateTotalPages(),
        cachedTotal: App.batch._reconcileCache?.totalPages ?? null,
        cacheCopyField: App.batch._reconcileCache?.copyField ?? null,
      };
      await App.dataSource.renderPage(3);
      const virtualPage3 = { name: readName(), page: App.batch.state.activePageIndex, source: JSON.parse(JSON.stringify(App.batch.state.instances.find((i) => i.id === App.batch.state.activeInstanceId).source)) };
      await App.dataSource.setCopyField('');
      const afterClearCopies = { total: App.dataSource.calculateTotalPages(), cachedTotal: App.batch._reconcileCache?.totalPages ?? null, cacheCopyField: App.batch._reconcileCache?.copyField ?? null };
      App.batch.reset();
      App.batch.invalidate();
      await App.dataSource.renderPage(0);
      const afterReset = { cacheTemplateObjects: App.batch.state.templateData?.objects?.length || 0, ...summary() };
      await App.dataSource.renderPage(3);
      const afterResetPage3 = summary();
      return { initial, switched, returned, afterReload, reloadedName3, identityKeys, virtualInfo, virtualPage3, afterClearCopies, afterReset, afterResetPage3 };
    });
    assert.deepEqual(r.initial, { total: 3, instances: 3, cachedTotal: 3, name: '甲', page: 0 });
    assert.deepEqual(r.switched, { total: 3, instances: 3, cachedTotal: 3, name: '丙', page: 2 });
    assert.deepEqual(r.returned, { total: 3, instances: 3, cachedTotal: 3, name: '甲', page: 0 });
    assert.deepEqual(r.afterReload, { total: 4, instances: 4, cachedTotal: 4, name: '四', page: 3 }, '重载不同数据后页数、实例和缓存必须更新');
    assert.equal(r.reloadedName3, '四');
    assert.deepEqual(r.identityKeys, ['id:编号:A-101#copy:0', 'id:编号:A-102#copy:0', 'id:编号:A-103#copy:0', 'id:编号:A-104#copy:0']);
    assert.deepEqual(r.virtualInfo, { total: 8, cachedTotal: 8, cacheCopyField: '数量' }, '设置份数字段后应按 2+1+3+2 展开为 8 页，并失效旧缓存');
    assert.equal(r.virtualPage3.name, '三');
    assert.deepEqual({ page: r.virtualPage3.page, rowIndex: r.virtualPage3.source.rowIndex, copyIndex: r.virtualPage3.source.copyIndex, copies: r.virtualPage3.source.copies, itemIndex: r.virtualPage3.source.itemIndex }, { page: 3, rowIndex: 2, copyIndex: 0, copies: 3, itemIndex: 3 });
    assert.equal(r.afterClearCopies.total, 4);
    assert.equal(r.afterClearCopies.cachedTotal, 4);
    assert.equal(r.afterClearCopies.cacheCopyField, '');
    assert.equal(r.afterReset.total, 4);
    assert.ok(r.afterReset.cacheTemplateObjects >= 1, 'reset 后重新渲染应重新建立模板');
    assert.equal(r.afterReset.name, '一');
    assert.deepEqual(r.afterResetPage3, { total: 4, instances: 4, cachedTotal: 4, name: '四', page: 3 }, 'reset 后下一次渲染必须丢弃旧缓存并重建全部实例');
  });
});
