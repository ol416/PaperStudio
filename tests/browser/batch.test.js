const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startServer } = require('../helpers/static-server');
const { launchBrowser, openApp } = require('../helpers/browser');

const FIXTURES = path.resolve(__dirname, '../fixtures');
const CSV = fs.readFileSync(path.join(FIXTURES, 'customers.csv'), 'utf8');
let server;
let browser;
test.before(async () => { server = await startServer(); browser = await launchBrowser(); });
test.after(async () => { if (browser) await browser.close(); if (server) await server.close(); });
async function withApp(fn) {
  const { context, page } = await openApp(browser, server.url, { suspendDraft: true });
  try { await fn(page); assert.deepEqual(page.pageErrors, []); } finally { await context.close(); }
}

test('加载 CSV 后字段绑定正确，切换数据页显示对应行，数据行数与页面数符合规则', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async (csv) => {
      await window.__psTest.ensureFonts();
      const loaded = await window.__psTest.loadCsvText(csv, 'customers.csv');
      App.tools.addText();
      const txt = App.canvas.getActiveObject();
      txt.set({ left: 80, top: 90, fill: '#111827', fontFamily: 'SourceHanSansCN' });
      txt.dataBinding = { type: 'variable', sheet: loaded.sheet, field: '姓名' };
      txt.rawContent = '';
      App.history.saveState();
      await App.dataSource.renderPage(0);
      const read = () => {
        const obj = App.canvas.getObjects().find((o) => o.type === 'i-text');
        return {
          raw: obj.rawContent, text: obj.text, binding: obj.dataBinding, id: obj.id,
          current: App.state.currentDataIndex, activePage: App.batch.state.activePageIndex,
          total: App.dataSource.calculateTotalPages(), instanceCount: App.batch.state.instances.length,
          warningHidden: document.getElementById('dsMissingWarning').classList.contains('hidden'),
        };
      };
      const page0 = read();
      await App.dataSource.nav('next');
      const page1 = read();
      await App.dataSource.nav('next');
      const page2 = read();
      await App.dataSource.nav('next');
      const clampedLast = read();
      const templateBinding = App.batch.state.templateData.objects.find((o) => o.id === page0.id)?.dataBinding;
      await App.dataSource.setCopyField('数量');
      const copiesTotal = App.dataSource.calculateTotalPages();
      const map = Array.from({ length: copiesTotal }, (_, i) => App.dataSource._resolveVirtual(i));
      const renderedRows = [];
      for (let i = 0; i < copiesTotal; i++) {
        await App.dataSource.renderPage(i);
        renderedRows.push(App.canvas.getObjects().find((o) => o.type === 'i-text').rawContent);
      }
      return { loaded, page0, page1, page2, clampedLast, templateBinding, copiesTotal, map, renderedRows, navTotal: document.getElementById('vdpTotal').innerText, navInput: document.getElementById('vdpIndexInput').value, navHidden: document.getElementById('dataNavBar').classList.contains('hidden') };
    }, CSV);
    assert.deepEqual(r.loaded.headers, ['姓名', '编号', '城市', '数量']);
    assert.equal(r.loaded.data.length, 3);
    assert.deepEqual(r.loaded.data.map((row) => row['姓名']), ['张三', '李四', '王五']);
    assert.equal(r.page0.total, 3);
    assert.equal(r.page0.instanceCount, 3);
    assert.equal(r.page0.warningHidden, true);
    assert.deepEqual(r.page0.binding, { type: 'variable', sheet: 'Sheet1', field: '姓名' });
    assert.equal(r.page0.raw, '张三');
    assert.equal(r.page1.raw, '李四');
    assert.equal(r.page1.current, 1);
    assert.equal(r.page1.activePage, 1);
    assert.equal(r.page2.raw, '王五');
    assert.equal(r.page2.current, 2);
    assert.equal(r.clampedLast.current, 2, '最后一页继续向后导航应保持在末页');
    assert.deepEqual(r.templateBinding, { type: 'variable', sheet: 'Sheet1', field: '姓名' });
    assert.equal(r.copiesTotal, 6, '份数字段 2/1/3 应展开为 6 页');
    assert.deepEqual(r.map.map((item) => item.rowIndex), [0, 0, 1, 2, 2, 2]);
    assert.deepEqual(r.map.map((item) => item.copyIndex), [0, 1, 0, 0, 1, 2]);
    assert.deepEqual(r.renderedRows, ['张三', '张三', '李四', '王五', '王五', '王五']);
    assert.equal(r.navHidden, false);
    assert.equal(r.navTotal, '6');
    assert.equal(r.navInput, '6');
  });
});

test('仅本页例外修改写入实例覆盖，来回切页仍保留且不污染模板基础层', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async (csv) => {
      await window.__psTest.ensureFonts();
      const loaded = await window.__psTest.loadCsvText(csv, 'customers.csv');
      App.tools.addText();
      const txt = App.canvas.getActiveObject();
      txt.set({ left: 96, top: 120, fill: '#111827', fontSize: 28 });
      txt.dataBinding = { type: 'variable', sheet: loaded.sheet, field: '姓名' };
      txt.rawContent = '';
      App.history.saveState();
      await App.dataSource.renderPage(0);
      const objectId = App.canvas.getObjects().find((o) => o.type === 'i-text').id;
      const base = JSON.parse(JSON.stringify(window.__psTest.templateObject(objectId)));
      App.batch.toggleExceptionMode();
      let current = App.canvas.getObjects().find((o) => o.id === objectId);
      current.set({ left: base.left + 33, fill: '#dc2626' });
      current.setCoords();
      App.history.saveState();
      const page0AfterEdit = {
        text: current.rawContent, left: current.left, fill: current.fill,
        instanceId: App.batch.state.activeInstanceId,
        overrides: JSON.parse(JSON.stringify(App.batch.state.instances.find((i) => i.source?.itemIndex === 0).overrides)),
        templateAfterPage0: JSON.parse(JSON.stringify(window.__psTest.templateObject(objectId))),
      };
      await App.dataSource.renderPage(1);
      current = App.canvas.getObjects().find((o) => o.id === objectId);
      const page1Default = { text: current.rawContent, left: current.left, fill: current.fill, instanceId: App.batch.state.activeInstanceId };
      App.batch.toggleExceptionMode();
      current.set({ left: base.left - 20, fill: '#16a34a' });
      current.setCoords();
      App.history.saveState();
      const page1AfterEdit = { text: current.rawContent, left: current.left, fill: current.fill };
      await App.dataSource.renderPage(0);
      current = App.canvas.getObjects().find((o) => o.id === objectId);
      const page0Return = { text: current.rawContent, left: current.left, fill: current.fill, active: App.batch.state.activePageIndex };
      await App.dataSource.renderPage(1);
      current = App.canvas.getObjects().find((o) => o.id === objectId);
      const page1Return = { text: current.rawContent, left: current.left, fill: current.fill };
      await App.dataSource.renderPage(2);
      current = App.canvas.getObjects().find((o) => o.id === objectId);
      const page2Default = { text: current.rawContent, left: current.left, fill: current.fill };
      return {
        base, objectId, page0AfterEdit, page1Default, page1AfterEdit, page0Return, page1Return, page2Default,
        templateAfterBoth: JSON.parse(JSON.stringify(window.__psTest.templateObject(objectId))),
        overrides: App.batch.state.instances.filter((i) => i.source?.itemIndex < 3).map((i) => ({ page: i.source.itemIndex, overrides: JSON.parse(JSON.stringify(i.overrides)) })),
      };
    }, CSV);
    assert.equal(r.page0AfterEdit.text, '张三');
    assert.equal(r.page0AfterEdit.left, r.base.left + 33);
    assert.equal(r.page0AfterEdit.fill, '#dc2626');
    assert.equal(r.page0AfterEdit.overrides.props[r.objectId].left, r.base.left + 33);
    assert.equal(r.page0AfterEdit.overrides.props[r.objectId].fill, '#dc2626');
    assert.equal(r.page0AfterEdit.templateAfterPage0.left, r.base.left, '单页修改不能写入模板位置');
    assert.equal(r.page0AfterEdit.templateAfterPage0.fill, r.base.fill, '单页修改不能写入模板颜色');
    assert.equal(r.page1Default.text, '李四');
    assert.equal(r.page1Default.left, r.base.left);
    assert.equal(r.page1Default.fill, r.base.fill);
    assert.notEqual(r.page1Default.instanceId, r.page0AfterEdit.instanceId);
    assert.equal(r.page1AfterEdit.text, '李四');
    assert.equal(r.page1AfterEdit.left, r.base.left - 20);
    assert.equal(r.page1AfterEdit.fill, '#16a34a');
    assert.equal(r.page0Return.text, '张三');
    assert.equal(r.page0Return.left, r.base.left + 33, '返回第 1 页后独立位置修改仍存在');
    assert.equal(r.page0Return.fill, '#dc2626');
    assert.equal(r.page0Return.active, 0);
    assert.equal(r.page1Return.text, '李四');
    assert.equal(r.page1Return.left, r.base.left - 20, '返回第 2 页后独立位置修改仍存在');
    assert.equal(r.page1Return.fill, '#16a34a');
    assert.equal(r.page2Default.text, '王五');
    assert.equal(r.page2Default.left, r.base.left, '未修改页面继续使用模板位置');
    assert.equal(r.page2Default.fill, r.base.fill);
    assert.equal(r.templateAfterBoth.left, r.base.left);
    assert.equal(r.templateAfterBoth.fill, r.base.fill);
    assert.deepEqual(r.templateAfterBoth.text, r.base.text);
    const p0 = r.overrides.find((item) => item.page === 0).overrides;
    const p1 = r.overrides.find((item) => item.page === 1).overrides;
    const p2 = r.overrides.find((item) => item.page === 2).overrides;
    assert.equal(p0.props[r.objectId].left, r.base.left + 33);
    assert.equal(p1.props[r.objectId].left, r.base.left - 20);
    assert.equal(p2.props[r.objectId], undefined, '第 3 页不应获得其他实例的覆盖');
  });
});

test('共享内容引用按实例隔离，例外修改不会串到其他数据行', async () => {
  await withApp(async (page) => {
    const r = await page.evaluate(async (csv) => {
      await window.__psTest.ensureFonts();
      const loaded = await window.__psTest.loadCsvText(csv, 'customers.csv');
      App.tools.addText();
      const source = App.canvas.getActiveObject();
      source.set({ left: 80, top: 110, syncMode: 'share', sharedId: 'headline', rawContent: '通用共享', text: '通用共享' });
      App.history.saveState();
      App.tools.addText();
      const ref = App.canvas.getActiveObject();
      ref.set({ left: 80, top: 180, syncMode: 'ref', refId: 'headline', sharedId: null, rawContent: '', text: '' });
      await App.content.render(ref);
      App.history.saveState();
      App.batch.invalidate();
      await App.dataSource.renderPage(0);
      const read = () => {
        const objs = window.__psTest.objects();
        const src = objs.find((o) => o.syncMode === 'share');
        const cmp = objs.find((o) => o.syncMode === 'ref');
        return {
          raw: src.rawContent, text: src.text, refRaw: cmp.rawContent, refValue: App.content.compute(cmp), refText: cmp.text,
          sameInstance: src.batchInstanceId === cmp.batchInstanceId,
          activePage: App.batch.state.activePageIndex,
        };
      };
      const page0Default = read();
      App.batch.toggleExceptionMode();
      let src = window.__psTest.objects().find((o) => o.syncMode === 'share');
      App.content.setRawContent(src, '甲页专属');
      const page0Edited = read();
      await App.dataSource.renderPage(1);
      const page1Default = read();
      App.batch.toggleExceptionMode();
      src = window.__psTest.objects().find((o) => o.syncMode === 'share');
      App.content.setRawContent(src, '乙页专属');
      const page1Edited = read();
      await App.dataSource.renderPage(0);
      const page0Return = read();
      await App.dataSource.renderPage(1);
      const page1Return = read();
      await App.dataSource.renderPage(2);
      const page2Default = read();
      const template = App.batch.state.templateData.objects;
      const tsrc = template.find((o) => o.syncMode === 'share');
      const tref = template.find((o) => o.syncMode === 'ref');
      return {
        page0Default, page0Edited, page1Default, page1Edited, page0Return, page1Return, page2Default,
        templateSource: { raw: tsrc.rawContent, text: tsrc.text, id: tsrc.id },
        templateRef: { raw: tref.rawContent, refId: tref.refId, syncMode: tref.syncMode },
        overrides: App.batch.state.instances.filter((i) => i.source?.itemIndex < 3).map((i) => ({ page: i.source.itemIndex, content: i.overrides.content })),
        sourceId: tsrc.id,
      };
    }, CSV);
    assert.equal(r.page0Default.raw, '通用共享');
    assert.equal(r.page0Default.text, '通用共享');
    assert.equal(r.page0Default.refValue, '通用共享');
    assert.equal(r.page0Default.refText, '通用共享');
    assert.equal(r.page0Default.sameInstance, true);
    assert.equal(r.page0Default.activePage, 0);
    assert.equal(r.page0Edited.raw, '甲页专属');
    assert.equal(r.page0Edited.refValue, '甲页专属', '同实例的引用计算值应同步更新');
    assert.equal(r.page0Edited.refText, '甲页专属');
    assert.equal(r.page1Default.raw, '通用共享', '第 1 页的例外不能串到第 2 页');
    assert.equal(r.page1Default.refValue, '通用共享');
    assert.equal(r.page1Default.refText, '通用共享');
    assert.equal(r.page1Edited.raw, '乙页专属');
    assert.equal(r.page1Edited.refValue, '乙页专属');
    assert.equal(r.page0Return.raw, '甲页专属');
    assert.equal(r.page0Return.refValue, '甲页专属');
    assert.equal(r.page0Return.refText, '甲页专属');
    assert.equal(r.page1Return.raw, '乙页专属');
    assert.equal(r.page1Return.refText, '乙页专属');
    assert.equal(r.page2Default.raw, '通用共享');
    assert.equal(r.page2Default.refValue, '通用共享');
    assert.equal(r.templateSource.raw, '通用共享', '实例共享内容覆盖不能回写模板来源');
    assert.equal(r.templateSource.text, '通用共享');
    assert.equal(r.templateRef.refId, 'headline');
    const p0 = r.overrides.find((item) => item.page === 0).content;
    const p1 = r.overrides.find((item) => item.page === 1).content;
    const p2 = r.overrides.find((item) => item.page === 2).content;
    assert.equal(p0[r.sourceId].rawContent, '甲页专属');
    assert.equal(p1[r.sourceId].rawContent, '乙页专属');
    assert.equal(p2[r.sourceId], undefined);
  });
});
