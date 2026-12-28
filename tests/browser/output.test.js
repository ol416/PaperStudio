const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startServer } = require('../helpers/static-server');
const { launchBrowser, openApp } = require('../helpers/browser');
const { readDownload, waitForDownloads, parsePng, parsePdf, parseSvgRoot } = require('../helpers/downloads');

const FIXTURES = path.resolve(__dirname, '../fixtures');
const ARTIFACTS = path.resolve(__dirname, '../.artifacts/output');
const CSV = fs.readFileSync(path.join(FIXTURES, 'customers.csv'), 'utf8');
const LABEL_CSV = fs.readFileSync(path.join(FIXTURES, 'labels-5rows.csv'), 'utf8');
let server;
let browser;
test.before(async () => {
  fs.mkdirSync(ARTIFACTS, { recursive: true });
  server = await startServer();
  browser = await launchBrowser();
});
test.after(async () => { if (browser) await browser.close(); if (server) await server.close(); });
async function withApp(fn) {
  const { context, page } = await openApp(browser, server.url, { suspendDraft: true });
  try { await fn(page); assert.deepEqual(page.pageErrors, []); } finally { await context.close(); }
}
const near = (actual, expected, tolerance, message) => {
  assert.ok(Number.isFinite(actual), `${message}: expected a finite number, got ${actual}`);
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: expected ${expected} ± ${tolerance}, got ${actual}`);
};

async function captureView(page) {
  return await page.evaluate(() => {
    const active = App.canvas.getActiveObject();
    const ct = document.getElementById('scrollContainer');
    return {
      current: App.state.currentDataIndex,
      activePage: App.batch.state.activePageIndex,
      activeId: App.batch.state.activeInstanceId,
      zoom: App.state.zoom,
      vpt: App.canvas.viewportTransform.slice(),
      selected: active ? [active.id || active.templateObjectId] : [],
      scrollLeft: ct.scrollLeft, scrollTop: ct.scrollTop,
      loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
      visibleNames: App.canvas.getObjects().filter((o) => o.type === 'i-text').map((o) => o.rawContent),
    };
  });
}
async function assertViewRestored(page, original, label) {
  const current = await captureView(page);
  assert.equal(current.current, original.current, label + ': 当前数据页应恢复');
  assert.equal(current.activePage, original.activePage, label + ': 批量活动页应恢复');
  assert.equal(current.activeId, original.activeId, label + ': 活动实例应恢复');
  near(current.zoom, original.zoom, 1e-9, label + ': 缩放应恢复');
  assert.deepEqual(current.vpt, original.vpt, label + ': 视口变换应恢复');
  assert.deepEqual(current.selected, original.selected, label + ': 选中对象应恢复');
  near(current.scrollLeft, original.scrollLeft, 0.5, label + ': 水平滚动位置应恢复');
  near(current.scrollTop, original.scrollTop, 0.5, label + ': 垂直滚动位置应恢复');
  assert.equal(current.loadingHidden, true, label + ': 加载遮罩应关闭');
  assert.deepEqual(current.visibleNames, original.visibleNames, label + ': 画布文字应仍为原始页内容');
}

test('标准混合设计的 PNG/SVG/PDF/打印：输出尺寸、页数、每页数据与导出前后状态一致', async () => {
  await withApp(async (page) => {
    const design = await page.evaluate(async (csv) => {
      const info = await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      await App.dataSource.renderPage(1);
      const target = App.canvas.getObjects().find((o) => o.type === 'i-text' && o.dataBinding?.field === '姓名');
      App.canvas.setActiveObject(target);
      App.canvas.requestRenderAll();
      App.zoom.apply(0.65);
      document.getElementById('scrollContainer').scrollLeft = 16;
      document.getElementById('scrollContainer').scrollTop = 12;
      return { ...info, textCount: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).length, hasTable: App.canvas.getObjects().some((o) => o.isTable), hasBarcode: App.canvas.getObjects().some((o) => o.isBarcode), hasImage: App.canvas.getObjects().some((o) => o.type === 'image' && !o.isBarcode) };
    }, CSV);
    assert.deepEqual({ w: design.paper.w, h: design.paper.h }, { w: 120, h: 80 });
    near(design.paper.baseWidth, 453.54, 0.01, '基础宽度');
    near(design.paper.baseHeight, 302.36, 0.01, '基础高度');
    assert.equal(design.rows.length, 3);
    assert.ok(design.textCount >= 3);
    assert.equal(design.hasTable, true);
    assert.equal(design.hasBarcode, true);
    assert.equal(design.hasImage, true);
    const original = await captureView(page);
    assert.equal(original.current, 1);
    assert.equal(original.visibleNames.includes('李四'), true);
    const expectedNames = ['张三', '李四', '王五'];
    const expectedCodes = ['A-001', 'A-002', 'A-003'];

    // PNG：96 DPI × 2 倍输出，允许 1 px 的 canvas 整数舍入。
    await page.evaluate(() => { document.getElementById('pngTransparent').checked = false; App.io.setPngScale(2); });
    const pngDownloads = await waitForDownloads(page, () => page.evaluate(() => App.io.exportPNG()), 3, 60000);
    await assertViewRestored(page, original, 'PNG 导出后');
    const pngBuffers = [];
    for (const [i, download] of pngDownloads.entries()) {
      assert.match(download.suggestedFilename(), new RegExp(`_${i + 1}_2x\\.png$`));
      const buffer = await readDownload(download);
      fs.writeFileSync(path.join(ARTIFACTS, `mixed-page-${i + 1}-2x.png`), buffer);
      pngBuffers.push(buffer);
      const png = parsePng(buffer);
      near(png.width, (120 / 25.4) * 96 * 2, 1.01, `PNG 第 ${i + 1} 页宽度`);
      near(png.height, (80 / 25.4) * 96 * 2, 1.01, `PNG 第 ${i + 1} 页高度`);
    }
    assert.notDeepEqual(pngBuffers[0], pngBuffers[1], '不同数据页的 PNG 应呈现不同内容');
    assert.notDeepEqual(pngBuffers[1], pngBuffers[2]);

    // SVG：物理尺寸 mm，viewBox 与画布设计坐标一致；每页只含当前数据行。
    const svgDownloads = await waitForDownloads(page, () => page.evaluate(() => App.io.exportSVG()), 3, 60000);
    await assertViewRestored(page, original, 'SVG 导出后');
    const svgTexts = [];
    for (const [i, download] of svgDownloads.entries()) {
      assert.match(download.suggestedFilename(), new RegExp(`_${i + 1}_\\d+\\.svg$`));
      const text = (await readDownload(download)).toString('utf8');
      fs.writeFileSync(path.join(ARTIFACTS, `mixed-page-${i + 1}.svg`), text);
      svgTexts.push(text);
      const root = parseSvgRoot(text);
      assert.equal(root.width, '120mm');
      assert.equal(root.height, '80mm');
      assert.equal(root.viewBox.length, 4);
      assert.equal(root.viewBox[0], 0);
      assert.equal(root.viewBox[1], 0);
      near(root.viewBox[2], design.paper.baseWidth, 0.02, 'SVG viewBox 宽度');
      near(root.viewBox[3], design.paper.baseHeight, 0.02, 'SVG viewBox 高度');
      assert.match(text, /<text\b/, 'SVG 应包含文字');
      assert.match(text, /<image\b/, 'SVG 应包含位图图片');
      assert.match(text, /<rect\b/, 'SVG 应包含图形与表格边框');
      assert.ok(text.includes(expectedNames[i]), `SVG 第 ${i + 1} 页应包含当前行姓名 ${expectedNames[i]}`);
      assert.ok(text.includes(expectedCodes[i]), `SVG 第 ${i + 1} 页应包含当前行编号 ${expectedCodes[i]}`);
      for (let j = 0; j < expectedNames.length; j++) {
        if (j !== i) {
          assert.ok(!text.includes(expectedNames[j]), `SVG 第 ${i + 1} 页不应出现其他行姓名 ${expectedNames[j]}`);
          assert.ok(!text.includes(expectedCodes[j]), `SVG 第 ${i + 1} 页不应出现其他行编号 ${expectedCodes[j]}`);
        }
      }
    }

    // 连续第二次导出 SVG 应与第一次逐字节一致，画布对象不能累积偏移。
    const svgAgain = await waitForDownloads(page, () => page.evaluate(() => App.io.exportSVG()), 3, 60000);
    await assertViewRestored(page, original, '第二次 SVG 导出后');
    for (const [i, download] of svgAgain.entries()) {
      assert.equal((await readDownload(download)).toString('utf8'), svgTexts[i], `连续导出第 ${i + 1} 页 SVG 不应产生偏移`);
    }

    // PDF：页数、MediaBox（pt 转 mm）和每页同尺寸。
    const pdfDownloads = await waitForDownloads(page, () => page.evaluate(() => App.io.exportPDF()), 1, 90000);
    await assertViewRestored(page, original, 'PDF 导出后');
    const pdfBuffer = await readDownload(pdfDownloads[0]);
    fs.writeFileSync(path.join(ARTIFACTS, 'mixed.pdf'), pdfBuffer);
    assert.match(pdfDownloads[0].suggestedFilename(), /\.pdf$/);
    const pdf = parsePdf(pdfBuffer);
    assert.match(pdf.header, /^%PDF-/);
    assert.equal(pdf.pages, 3, 'PDF 应为 3 页');
    assert.ok(pdf.boxes.length >= 1, 'PDF 应可读取 MediaBox');
    for (const box of pdf.boxes) {
      near((box.width * 25.4) / 72, 120, 0.1, 'PDF 页宽(mm)');
      near((box.height * 25.4) / 72, 80, 0.1, 'PDF 页高(mm)');
    }
    assert.ok(pdf.bytes > 3000, 'PDF 应包含实际页面内容');

    // 打印：仅替换浏览器原生打印对话框，使无头环境可检查生成的打印文档。
    await page.evaluate(() => {
      const originalCreate = App.io._createPrintIframe;
      window.__originalCreatePrintIframe = originalCreate;
      App.io._createPrintIframe = function (css) {
        const frame = originalCreate.call(this, css);
        frame.__printCalls = 0;
        frame.contentWindow.print = function () { frame.__printCalls++; };
        return frame;
      };
    });
    await page.evaluate(() => App.io.print());
    await assertViewRestored(page, original, '打印生成后');
    const printed = await page.evaluate(() => {
      const frame = document.getElementById('print-iframe-sandbox');
      const doc = frame.contentWindow.document;
      return {
        printCalls: frame.__printCalls,
        pageCount: doc.body.children.length,
        style: doc.querySelector('style').textContent,
        pages: Array.from(doc.body.children).map((el) => {
          const svg = el.querySelector('svg');
          return { width: el.style.width, height: el.style.height, overflow: el.style.overflow, viewBox: svg?.getAttribute('viewBox') || '', text: el.textContent, images: svg ? svg.querySelectorAll('image').length : 0, svgWidth: svg?.getAttribute('width') || '', svgHeight: svg?.getAttribute('height') || '' };
        }),
      };
    });
    assert.equal(printed.printCalls, 1);
    assert.equal(printed.pageCount, 3, '打印文档应生成 3 个物理页');
    assert.match(printed.style, /size:\s*120mm\s+80mm/i);
    for (let i = 0; i < printed.pages.length; i++) {
      const p = printed.pages[i];
      assert.equal(p.width, '120mm');
      assert.equal(p.height, '80mm');
      assert.equal(p.overflow, 'hidden');
      assert.equal(p.viewBox.split(/\s+/).length, 4);
      const vb = p.viewBox.split(/\s+/).map(Number);
      near(vb[2], design.paper.baseWidth, 0.02, `打印第 ${i + 1} 页 viewBox 宽`);
      near(vb[3], design.paper.baseHeight, 0.02, `打印第 ${i + 1} 页 viewBox 高`);
      assert.ok(p.text.includes(expectedNames[i]), `打印第 ${i + 1} 页应使用第 ${i + 1} 行数据`);
      for (let j = 0; j < expectedNames.length; j++) if (j !== i) assert.ok(!p.text.includes(expectedNames[j]));
      assert.ok(p.images >= 1, '打印页应保留位图图片');
    }
  });
});
test('标签排版输出：2×2 标签 A4 页数与纸张尺寸正确，单标签覆盖只出现在对应物理页，设计态可恢复', async () => {
  await withApp(async (page) => {
    const built = await page.evaluate(async (csv) => {
      const info = await window.__psTest.buildLabelSheet(csv);
      await App.label.enterDesign();
      const accent = window.__psTest.objects().find((o) => o.type === 'rect' && !o.isGrid);
      App.canvas.setActiveObject(accent);
      App.canvas.requestRenderAll();
      App.zoom.apply(0.8);
      return {
        ...info, mode: App.state.label.mode, designObjects: window.__psTest.objects().length, accentId: accent.id,
        designPaper: { ...App.state.currentPaper }, designBaseWidth: App.state.baseWidth, designBaseHeight: App.state.baseHeight,
      };
    }, LABEL_CSV);
    assert.equal(built.pages, 2, '5 条数据按每张纸 4 个标签排版应输出 2 页');
    assert.equal(built.previewObjects, 12, '第一张纸应有 4 个标签，每个标签 3 个对象');
    assert.equal(built.mode, 'design');
    assert.equal(built.designObjects, 3);
    assert.deepEqual(built.sheetPaper, { w: 210, h: 297 });
    near(built.sheetBaseWidth, 793.695, 0.01, 'A4 排版基础宽度');
    near(built.sheetBaseHeight, 1122.5115, 0.01, 'A4 排版基础高度');
    assert.deepEqual(built.designPaper, { w: 50, h: 25 }, '设计态纸张是单张标签尺寸');
    near(built.designBaseWidth, 188.975, 0.01, '单张标签设计宽度');
    near(built.designBaseHeight, 94.4875, 0.01, '单张标签设计高度');

    const originalDesign = await captureView(page);
    assert.deepEqual(originalDesign.selected, [built.accentId]);
    const designDownloads = await waitForDownloads(page, () => page.evaluate(() => App.io.exportSVG()), 2, 60000);
    assert.equal(designDownloads.length, 2, '从标签设计态导出仍应按排版后的物理页输出');
    await assertViewRestored(page, originalDesign, '标签设计态导出 SVG 后');
    const afterDesignExport = await page.evaluate(() => ({
      mode: App.state.label.mode, objectCount: window.__psTest.objects().length, pageType: App.state.paperType,
      previewObjects: window.__psTest.objects().map((o) => ({ type: o.type, text: o.rawContent ?? o.text })),
    }));
    assert.equal(afterDesignExport.mode, 'design', '从标签设计态导出后必须回到设计态');
    assert.equal(afterDesignExport.objectCount, 3, '设计态画布不应残留排版生成的多个标签');
    assert.equal(afterDesignExport.pageType, 'label');
    const designSvgFirst = (await readDownload(designDownloads[0])).toString('utf8');
    fs.writeFileSync(path.join(ARTIFACTS, 'labels-design-state-page1.svg'), designSvgFirst);
    assert.ok(designSvgFirst.includes('张三'));
    assert.ok(designSvgFirst.includes('李四'));
    assert.ok(!designSvgFirst.includes('钱七'));

    const modified = await page.evaluate(async () => {
      await App.label.enterPreview();
      await App.label.renderPreview();
      const pageObjects = () => window.__psTest.objects();
      const originList = pageObjects().filter((o) => o.batchLabelOrigin).map((o) => o.batchLabelOrigin);
      const minX = Math.min(...originList.map((p) => p.x));
      const minY = Math.min(...originList.map((p) => p.y));
      const sameOrigin = (o) => o.batchLabelOrigin && Math.abs(o.batchLabelOrigin.x - minX) < 0.01 && Math.abs(o.batchLabelOrigin.y - minY) < 0.01;
      const accent = pageObjects().find((o) => sameOrigin(o) && o.type === 'rect');
      const instanceId = accent.batchInstanceId;
      const accentTemplateId = accent.templateObjectId;
      accent.set('fill', '#dc2626');
      App.canvas.setActiveObject(accent);
      App.canvas.requestRenderAll();
      App.history.saveState();
      const instance = App.batch.state.instances.find((i) => i.id === instanceId);
      const afterAccent = JSON.parse(JSON.stringify(instance.overrides));
      const firstName = pageObjects().find((o) => sameOrigin(o) && o.batchInstanceId === instanceId && o.dataBinding?.field === '姓名');
      const nameTemplateId = firstName.templateObjectId;
      App.canvas.setActiveObject(firstName);
      App.content.setRawContent(firstName, '张三VIP');
      await App.label.renderPreview();
      const finalObjects = pageObjects();
      const renderedAccent = finalObjects.find((o) => o.batchInstanceId === instanceId && o.type === 'rect');
      const renderedName = finalObjects.find((o) => o.batchInstanceId === instanceId && o.dataBinding?.field === '姓名');
      App.canvas.setActiveObject(renderedName);
      App.canvas.requestRenderAll();
      App.zoom.apply(0.7);
      App.io.setPngScale(1);
      document.getElementById('pngTransparent').checked = true;
      document.getElementById('scrollContainer').scrollLeft = 13;
      document.getElementById('scrollContainer').scrollTop = 9;
      const finalInstance = App.batch.state.instances.find((i) => i.id === instanceId);
      return {
        instanceId, accentTemplateId, nameTemplateId, afterAccent, finalOverrides: JSON.parse(JSON.stringify(finalInstance.overrides)),
        accentFill: renderedAccent.fill, firstName: renderedName.rawContent, firstNameText: renderedName.text,
        accentCountOnPage: finalObjects.filter((o) => o.type === 'rect').length,
        previewPage: App.state.label.previewPage, mode: App.state.label.mode,
        templateAccentFill: window.__psTest.templateObject(accentTemplateId).fill,
        templateNameRaw: window.__psTest.templateObject(nameTemplateId).rawContent,
        names: finalObjects.filter((o) => o.dataBinding?.field === '姓名').map((o) => o.rawContent),
      };
    });
    assert.equal(modified.mode, 'preview');
    assert.equal(modified.accentFill, '#dc2626');
    assert.equal(modified.firstName, '张三VIP');
    assert.equal(modified.firstNameText, '张三VIP');
    assert.equal(modified.afterAccent.props[modified.accentTemplateId].fill, '#dc2626');
    assert.equal(modified.finalOverrides.props[modified.accentTemplateId].fill, '#dc2626');
    assert.equal(modified.finalOverrides.content[modified.nameTemplateId].rawContent, '张三VIP');
    assert.equal(modified.templateAccentFill, '#16a34a', '单标签样式覆盖不能回写模板');
    assert.notEqual(modified.templateNameRaw, '张三VIP', '单标签内容覆盖不能回写模板');
    assert.deepEqual(modified.names, ['张三VIP', '李四', '王五', '赵六'], '第一页仅第一个标签使用独立内容');
    assert.equal(modified.accentCountOnPage, 4);

    const original = await captureView(page);
    assert.equal(original.current, 0);
    assert.deepEqual(original.selected, [modified.nameTemplateId]);
    assert.ok(original.visibleNames.includes('张三VIP'));

    const pngDownloads = await waitForDownloads(page, () => page.evaluate(() => App.io.exportPNG()), 2, 60000);
    await assertViewRestored(page, original, '标签 PNG 导出后');
    const labelPngs = [];
    for (const [i, download] of pngDownloads.entries()) {
      assert.match(download.suggestedFilename(), new RegExp(`_${i + 1}_1x.*\\.png$`));
      const buffer = await readDownload(download);
      labelPngs.push(buffer);
      fs.writeFileSync(path.join(ARTIFACTS, `labels-page-${i + 1}-1x.png`), buffer);
      const png = parsePng(buffer);
      near(png.width, (210 / 25.4) * 96, 1.01, `标签 PNG 第 ${i + 1} 页宽度`);
      near(png.height, (297 / 25.4) * 96, 1.01, `标签 PNG 第 ${i + 1} 页高度`);
    }
    assert.notDeepEqual(labelPngs[0], labelPngs[1]);

    const svgDownloads = await waitForDownloads(page, () => page.evaluate(() => App.io.exportSVG()), 2, 60000);
    await assertViewRestored(page, original, '标签 SVG 导出后');
    const labelSvgs = [];
    for (const [i, download] of svgDownloads.entries()) {
      const text = (await readDownload(download)).toString('utf8');
      labelSvgs.push(text);
      fs.writeFileSync(path.join(ARTIFACTS, `labels-page-${i + 1}.svg`), text);
      const root = parseSvgRoot(text);
      assert.equal(root.width, '210mm');
      assert.equal(root.height, '297mm');
      near(root.viewBox[2], built.sheetBaseWidth, 0.02, '标签 SVG viewBox 宽度');
      near(root.viewBox[3], built.sheetBaseHeight, 0.02, '标签 SVG viewBox 高度');
      const lineCount = (text.match(/<line\b/g) || []).length;
      assert.equal(lineCount, 8, `第 ${i + 1} 页应恰好绘制 8 条裁切标记辅助线，重复项说明导出时重复添加了网格`);
    }
    const page1 = labelSvgs[0];
    const page2 = labelSvgs[1];
    assert.ok(page1.includes('张三VIP'), '第一页应体现第一个标签的独立文字覆盖');
    for (const name of ['李四', '王五', '赵六']) assert.ok(page1.includes(name), `第一页应包含 ${name}`);
    assert.ok(!page1.includes('钱七'), '第一页不应包含第二页数据行');
    assert.match(page1, /#dc2626|rgb\(220,\s*38,\s*38\)/i, '第一页应保留独立红色覆盖');
    assert.ok(page2.includes('钱七'), '第二页应包含第 5 条数据');
    for (const name of ['张三VIP', '李四', '王五', '赵六']) assert.ok(!page2.includes(name), `第二页不应串入第一页内容 ${name}`);
    assert.ok(!/#dc2626|rgb\(220,\s*38,\s*38\)/i.test(page2), '第一页的独立样式覆盖不应串到第二页');
    assert.match(page2, /#16a34a|rgb\(22,\s*163,\s*74\)/i, '第二页应保留模板默认颜色');
  });
});

test('纵向纸张的导出尺寸按实际毫米与 DPI 计算，改变缩放不影响输出且导出后恢复缩放状态', async () => {
  await withApp(async (page) => {
    const info = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      const paper = window.__psTest.setPaper(80, 120, false);
      const text = window.__psTest.addStaticText('纵向 Portrait 2026');
      text.set({ left: 28, top: 70, fontSize: 24, fontFamily: 'SourceHanSansCN', fill: '#0f172a' });
      App.tools.addShape('rect');
      const rect = App.canvas.getActiveObject();
      rect.set({ left: 215, top: 250, width: 80, height: 54, fill: '#7c3aed', opacity: 0.55, angle: -20 });
      App.history.saveState();
      document.getElementById('pngTransparent').checked = false;
      App.io.setPngScale(1);
      App.zoom.apply(0.5);
      App.canvas.discardActiveObject();
      return { paper, textWidth: text.width, textHeight: text.height };
    });
    assert.deepEqual({ w: info.paper.w, h: info.paper.h }, { w: 80, h: 120 });
    near(info.paper.baseWidth, 302.36, 0.01, '纵向基础宽度');
    near(info.paper.baseHeight, 453.54, 0.01, '纵向基础高度');

    const zoomedOut = await captureView(page);
    near(zoomedOut.zoom, 0.5, 1e-9, '导出前缩放');
    const png1 = await waitForDownloads(page, () => page.evaluate(() => App.io.exportPNG()), 1, 60000);
    await assertViewRestored(page, zoomedOut, '纵向 PNG（0.5x 缩放）导出后');
    const buffer1 = await readDownload(png1[0]);
    fs.writeFileSync(path.join(ARTIFACTS, 'portrait-80x120.png'), buffer1);
    const parsed1 = parsePng(buffer1);
    near(parsed1.width, (80 / 25.4) * 96, 1.01, '纵向 PNG 宽度');
    near(parsed1.height, (120 / 25.4) * 96, 1.01, '纵向 PNG 高度');

    await page.evaluate(() => { App.zoom.apply(1.8); document.getElementById('scrollContainer').scrollLeft = 11; document.getElementById('scrollContainer').scrollTop = 17; });
    const zoomedIn = await captureView(page);
    near(zoomedIn.zoom, 1.8, 1e-9, '第二次导出前缩放');
    assert.notEqual(zoomedIn.vpt[0], zoomedOut.vpt[0]);
    const png2 = await waitForDownloads(page, () => page.evaluate(() => App.io.exportPNG()), 1, 60000);
    await assertViewRestored(page, zoomedIn, '纵向 PNG（1.8x 缩放）导出后');
    const buffer2 = await readDownload(png2[0]);
    assert.deepEqual(parsePng(buffer2), parsed1, '缩放不应改变 PNG 像素尺寸');
    assert.ok(buffer1.equals(buffer2), '缩放不应改变 PNG 输出内容');

    const svg = await waitForDownloads(page, () => page.evaluate(() => App.io.exportSVG()), 1, 60000);
    await assertViewRestored(page, zoomedIn, '纵向 SVG 导出后');
    const svgText = (await readDownload(svg[0])).toString('utf8');
    fs.writeFileSync(path.join(ARTIFACTS, 'portrait-80x120.svg'), svgText);
    const svgRoot = parseSvgRoot(svgText);
    assert.equal(svgRoot.width, '80mm');
    assert.equal(svgRoot.height, '120mm');
    near(svgRoot.viewBox[2], 302.36, 0.02, '纵向 SVG viewBox 宽度');
    near(svgRoot.viewBox[3], 453.54, 0.02, '纵向 SVG viewBox 高度');
    assert.ok(svgText.includes('2026'));

    const pdfDownloads = await waitForDownloads(page, () => page.evaluate(() => App.io.exportPDF()), 1, 90000);
    await assertViewRestored(page, zoomedIn, '纵向 PDF 导出后');
    const pdfBuffer = await readDownload(pdfDownloads[0]);
    fs.writeFileSync(path.join(ARTIFACTS, 'portrait-80x120.pdf'), pdfBuffer);
    const pdf = parsePdf(pdfBuffer);
    assert.match(pdf.header, /^%PDF-/);
    assert.equal(pdf.pages, 1);
    assert.ok(pdf.boxes.length >= 1);
    near((pdf.boxes[0].width * 25.4) / 72, 80, 0.1, '纵向 PDF 页宽(mm)');
    near((pdf.boxes[0].height * 25.4) / 72, 120, 0.1, '纵向 PDF 页高(mm)');
  });
});

test('批量导出中途失败时恢复原页面、选中对象、缩放并清理加载遮罩，随后正常导出仍可使用', async () => {
  await withApp(async (page) => {
    const info = await page.evaluate(async (csv) => {
      await window.__psTest.ensureFonts();
      window.__psTest.setPaper(100, 70, true);
      await window.__psTest.loadCsvText(csv, 'customers.csv');
      await window.__psTest.addBoundField('姓名', { left: 42, top: 88, fontSize: 28, fontFamily: 'SourceHanSansCN', fill: '#0f172a' });
      await App.dataSource.renderPage(1);
      const text = App.canvas.getObjects().find((o) => o.type === 'i-text');
      App.canvas.setActiveObject(text);
      App.canvas.requestRenderAll();
      App.zoom.apply(0.9);
      document.getElementById('scrollContainer').scrollLeft = 9;
      document.getElementById('scrollContainer').scrollTop = 7;
      return { id: text.id, raw: text.rawContent, pages: App.dataSource.calculateTotalPages() };
    }, CSV);
    assert.equal(info.pages, 3);
    assert.equal(info.raw, '李四');
    const original = await captureView(page);
    assert.deepEqual(original.selected, [info.id]);

    const failure = await page.evaluate(async () => {
      const realGetCanvas = App.io._getExportCanvas.bind(App.io);
      window.__realGetExportCanvas = realGetCanvas;
      let calls = 0;
      App.io._getExportCanvas = async function (opts) {
        calls++;
        if (calls === 2) throw new Error('模拟第二页渲染失败');
        return await realGetCanvas(opts);
      };
      App.ui.hideLoading();
      await App.io.exportPNG();
      App.io._getExportCanvas = realGetCanvas;
      return {
        calls, toast: document.getElementById('canvasToastContainer').innerText,
        loadingHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        captureActive: !!App.printHistory._capture,
      };
    });
    assert.equal(failure.calls, 2);
    assert.match(failure.toast, /导出失败/);
    assert.match(failure.toast, /模拟第二页渲染失败/);
    assert.equal(failure.loadingHidden, true, '失败后加载遮罩必须关闭');
    assert.equal(failure.captureActive, false, '失败后应收起内容采集缓冲');
    assert.equal(page._downloads.length, 0, '中途失败不应产出半批下载文件');
    await assertViewRestored(page, original, 'PNG 导出中途失败后');

    const recovery = await waitForDownloads(page, () => page.evaluate(() => App.io.exportSVG()), 3, 60000);
    assert.equal(recovery.length, 3);
    await assertViewRestored(page, original, '失败后重新正常导出 SVG 后');
    const names = ['张三', '李四', '王五'];
    for (const [i, download] of recovery.entries()) {
      const text = (await readDownload(download)).toString('utf8');
      assert.ok(text.includes(names[i]));
      for (const other of names) if (other !== names[i]) assert.ok(!text.includes(other));
    }
  });
});

test('视觉一致性：标准混合设计的画布截图与导出 PNG 像素接近，并能区分背景被修改的错误输出', async () => {
  await withApp(async (page) => {
    const info = await page.evaluate(async (csv) => {
      await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      App.canvas.discardActiveObject();
      App.canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
      App.state.zoom = 1;
      App.canvas.setDimensions({ width: Math.round(App.state.baseWidth), height: Math.round(App.state.baseHeight) });
      App.canvas.setZoom(1);
      App.io.setPngScale(1);
      document.getElementById('pngTransparent').checked = false;
      App.zoom.apply(1);
      App.canvas.requestRenderAll();
      await window.__psTest.wait(100);
      return {
        canvasWidth: App.canvas.lowerCanvasEl.width,
        canvasHeight: App.canvas.lowerCanvasEl.height,
        active: !!App.canvas.getActiveObject(),
        objectTypes: window.__psTest.objects().map((o) => o.type),
      };
    }, CSV);
    assert.equal(info.active, false);
    assert.ok(info.canvasWidth > 300 && info.canvasHeight > 200);
    assert.ok(info.objectTypes.includes('i-text'));
    assert.ok(info.objectTypes.includes('rect'));
    assert.ok(info.objectTypes.includes('image'));
    assert.ok(info.objectTypes.includes('group'));

    // 直接截取 Fabric 下层画布（不含 DOM 工具栏或选择框），与用户通过导出入口取得的 PNG 比较。
    const screenshot = await page.locator('#paperCanvas').screenshot();
    fs.writeFileSync(path.join(ARTIFACTS, 'visual-live-canvas.png'), screenshot);
    const shotInfo = parsePng(screenshot);
    const exportedDownload = await waitForDownloads(page, () => page.evaluate(() => App.io.exportPNG()), 1, 60000);
    const exported = await readDownload(exportedDownload[0]);
    fs.writeFileSync(path.join(ARTIFACTS, 'visual-export.png'), exported);
    const exportInfo = parsePng(exported);
    near(shotInfo.width, exportInfo.width, 2, '截图与导出的宽度只在亚像素取整范围内不同');
    near(shotInfo.height, exportInfo.height, 2, '截图与导出的高度只在亚像素取整范围内不同');

    // 负面对照：把实时设计背景改为绿色再导出；若比较器失去敏感性，会把这张图也误判为一致。
    const negativeDownload = await waitForDownloads(page, async () => {
      await page.evaluate(() => {
        document.getElementById('paperBgColor').value = '#22c55e';
        App.paper.drawGrid();
        App.canvas.requestRenderAll();
      });
      await page.evaluate(() => App.io.exportPNG());
    }, 1, 60000);
    const negative = await readDownload(negativeDownload[0]);
    fs.writeFileSync(path.join(ARTIFACTS, 'visual-negative-background.png'), negative);

    const metrics = await page.evaluate(async ({ liveBase64, exportBase64, negativeBase64 }) => {
      async function normalize(base64, width, height) {
        const blob = await (await fetch('data:image/png;base64,' + base64)).blob();
        const bitmap = await createImageBitmap(blob);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bitmap, 0, 0, width, height);
        bitmap.close();
        return ctx.getImageData(0, 0, width, height).data;
      }
      function compare(a, b) {
        let sum = 0;
        let changed64 = 0;
        let changedPixels = 0;
        for (let i = 0; i < a.length; i += 4) {
          let largest = 0;
          for (let k = 0; k < 4; k++) {
            const delta = Math.abs(a[i + k] - b[i + k]);
            sum += delta;
            if (delta > largest) largest = delta;
          }
          if (largest > 16) changedPixels++;
          if (largest > 64) changed64++;
        }
        const pixels = a.length / 4;
        return {
          mae: sum / a.length,
          changedRatio: changedPixels / pixels,
          strongChangedRatio: changed64 / pixels,
        };
      }
      const W = 300, H = 200;
      const [live, exportedPixels, negativePixels] = await Promise.all([
        normalize(liveBase64, W, H),
        normalize(exportBase64, W, H),
        normalize(negativeBase64, W, H),
      ]);
      return { liveVsExport: compare(live, exportedPixels), liveVsWrongBackground: compare(live, negativePixels) };
    }, { liveBase64: screenshot.toString('base64'), exportBase64: exported.toString('base64'), negativeBase64: negative.toString('base64') });

    // 两种渲染均来自 Fabric，但截图含 CSS 亚像素取整、导出对粗体追加轻微描边：允许少量边缘抗锯齿差异。
    assert.ok(metrics.liveVsExport.mae < 8, `画布截图与 PNG 的平均通道误差应很小，实际 ${metrics.liveVsExport.mae}`);
    assert.ok(metrics.liveVsExport.changedRatio < 0.18, `明显不同的像素比例应受控，实际 ${metrics.liveVsExport.changedRatio}`);
    assert.ok(metrics.liveVsExport.strongChangedRatio < 0.07, `强差异像素应集中在文字/图形边缘，实际 ${metrics.liveVsExport.strongChangedRatio}`);
    assert.ok(metrics.liveVsWrongBackground.mae > 30, `错误背景应产生显著像素误差，实际 ${metrics.liveVsWrongBackground.mae}`);
    assert.ok(metrics.liveVsWrongBackground.strongChangedRatio > 0.3);
    assert.ok(metrics.liveVsExport.mae < metrics.liveVsWrongBackground.mae / 5, '正确导出的误差应远小于错误背景对照');
  });
});
