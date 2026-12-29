const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startServer } = require('../helpers/static-server');
const { launchBrowser, openApp } = require('../helpers/browser');
const { readDownload, waitForDownloads } = require('../helpers/downloads');

const FIXTURES = path.resolve(__dirname, '../fixtures');
const CSV = fs.readFileSync(path.join(FIXTURES, 'customers.csv'), 'utf8');
const LABEL_CSV = fs.readFileSync(path.join(FIXTURES, 'labels-5rows.csv'), 'utf8');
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
  const { context, page } = await openApp(browser, server.url, { suspendDraft: true, ...options });
  try {
    await fn(page);
    assert.deepEqual(page.pageErrors, []);
  } finally {
    await context.close();
  }
}

const near = (actual, expected, tolerance, message) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, message + ': expected ' + expected + ' ± ' + tolerance + ', got ' + actual);
};

test('批量导出显示真实页数，取消后恢复画布、选区、缩放并可继续编辑', async () => {
  await withApp(async (page) => {
    const original = await page.evaluate(async (csv) => {
      await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      await App.dataSource.renderPage(1);
      const target = App.canvas.getObjects().find((o) => o.type === 'i-text' && o.dataBinding?.field === '姓名');
      App.canvas.setActiveObject(target);
      App.canvas.requestRenderAll();
      App.zoom.apply(0.65);
      const sc = document.getElementById('scrollContainer');
      sc.scrollLeft = 16;
      sc.scrollTop = 12;
      const before = {
        current: App.state.currentDataIndex,
        activePage: App.batch.state.activePageIndex,
        activeId: App.batch.state.activeInstanceId,
        selectedKey: target.id || target.templateObjectId,
        zoom: App.state.zoom,
        vpt: App.canvas.viewportTransform.slice(),
        scrollLeft: sc.scrollLeft,
        scrollTop: sc.scrollTop,
        unsaved: !!App.state.hasUnsavedChanges,
        names: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
      };
      const realCapture = App.printHistory.captureCurrentCanvas.bind(App.printHistory);
      let captureCount = 0;
      let enteredResolve;
      let releaseResolve;
      window.__exportGate = {
        entered: new Promise((resolve) => { enteredResolve = resolve; }),
        release: new Promise((resolve) => { releaseResolve = resolve; }),
      };
      window.__releaseExport = releaseResolve;
      App.printHistory.captureCurrentCanvas = async function () {
        captureCount++;
        if (captureCount === 2) {
          enteredResolve();
          await window.__exportGate.release;
        }
        return realCapture();
      };
      window.__exportPromise = App.io.exportSVG();
      await window.__exportGate.entered;
      return before;
    }, CSV);

    const running = await page.evaluate(() => ({
      task: App.io.getOutputTaskState(),
      label: document.getElementById('loadingText').innerText,
      progress: document.getElementById('loadingProgressText').innerText,
      progressHidden: document.getElementById('loadingProgress').classList.contains('hidden'),
      ariaNow: document.getElementById('loadingProgressTrack').getAttribute('aria-valuenow'),
      cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
      overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
      printDisabled: document.getElementById('printBtn').disabled,
      exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
      svgDisabled: document.getElementById('exportSvgBtn').disabled,
      printTitle: document.getElementById('printBtn').title,
    }));
    assert.equal(running.task.status, 'running');
    assert.equal(running.task.kind, 'svg');
    assert.equal(running.task.cancellable, true);
    assert.equal(running.label, '正在导出 SVG');
    assert.equal(running.progress, '已处理 1 / 3 页');
    assert.equal(running.progressHidden, false);
    assert.equal(running.ariaNow, '33');
    assert.equal(running.cancelHidden, false);
    assert.equal(running.overlayHidden, false);
    assert.equal(running.printDisabled, true);
    assert.equal(running.exportMenuDisabled, true);
    assert.equal(running.svgDisabled, true);
    assert.match(running.printTitle, /输出任务进行中/);

    const cancelled = await page.evaluate(async () => {
      document.getElementById('loadingCancelBtn').click();
      const afterClick = {
        status: App.io.getOutputTaskState().status,
        label: document.getElementById('loadingText').innerText,
        cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
      };
      window.__releaseExport();
      await window.__exportPromise;
      const active = App.canvas.getActiveObject();
      const sc = document.getElementById('scrollContainer');
      return {
        afterClick,
        task: App.io.getOutputTaskState(),
        current: App.state.currentDataIndex,
        activePage: App.batch.state.activePageIndex,
        activeId: App.batch.state.activeInstanceId,
        selectedKey: active ? active.id || active.templateObjectId : '',
        zoom: App.state.zoom,
        vpt: App.canvas.viewportTransform.slice(),
        scrollLeft: sc.scrollLeft,
        scrollTop: sc.scrollTop,
        unsaved: !!App.state.hasUnsavedChanges,
        names: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        progressHidden: document.getElementById('loadingProgress').classList.contains('hidden'),
        cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
        cancelHandlerCleared: document.getElementById('loadingCancelBtn').onclick === null,
        captureActive: !!App.printHistory._capture,
        toast: document.getElementById('canvasToastContainer').innerText,
        outputNotice: !!document.querySelector('[data-notice-key="output"]'),
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
        svgDisabled: document.getElementById('exportSvgBtn').disabled,
        confirmDisabled: document.getElementById('exportPngConfirmBtn').disabled,
      };
    });
    assert.equal(cancelled.afterClick.status, 'cancelling');
    assert.equal(cancelled.afterClick.label, '正在取消输出...');
    assert.equal(cancelled.afterClick.cancelHidden, true);
    assert.equal(cancelled.task.status, 'cancelled');
    assert.equal(cancelled.task.done, 1, '取消前只完成了第一页');
    assert.equal(cancelled.task.total, 3);
    assert.equal(cancelled.current, original.current);
    assert.equal(cancelled.activePage, original.activePage);
    assert.equal(cancelled.activeId, original.activeId);
    assert.equal(cancelled.selectedKey, original.selectedKey);
    near(cancelled.zoom, original.zoom, 1e-9, '取消后缩放');
    assert.deepEqual(cancelled.vpt, original.vpt);
    near(cancelled.scrollLeft, original.scrollLeft, 0.5, '取消后水平滚动');
    near(cancelled.scrollTop, original.scrollTop, 0.5, '取消后垂直滚动');
    assert.equal(cancelled.unsaved, original.unsaved);
    assert.deepEqual(cancelled.names, original.names);
    assert.equal(cancelled.overlayHidden, true);
    assert.equal(cancelled.progressHidden, true);
    assert.equal(cancelled.cancelHidden, true);
    assert.equal(cancelled.cancelHandlerCleared, true);
    assert.equal(cancelled.captureActive, false);
    assert.match(cancelled.toast, /已取消导出/);
    assert.equal(cancelled.outputNotice, false, '主动取消不应留下失败恢复条');
    assert.equal(cancelled.printDisabled, false);
    assert.equal(cancelled.exportMenuDisabled, false);
    assert.equal(cancelled.svgDisabled, false);
    assert.equal(cancelled.confirmDisabled, false);
    assert.equal(page._downloads.length, 0, '取消的 SVG 批次不应产生任何下载');

    const edited = await page.evaluate(() => {
      window.__psTest.addStaticText('取消后继续编辑');
      const last = App.canvas.getObjects().filter((o) => o.type === 'i-text').at(-1);
      last.rawContent = '取消后继续编辑';
      last.set('text', '取消后继续编辑');
      App.canvas.requestRenderAll();
      App.history.saveState();
      return {
        exists: App.canvas.getObjects().some((o) => (o.rawContent ?? o.text) === '取消后继续编辑'),
        unsaved: !!App.state.hasUnsavedChanges,
        taskStatus: App.io.getOutputTaskState().status,
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
      };
    });
    assert.equal(edited.exists, true);
    assert.equal(edited.unsaved, true);
    assert.equal(edited.taskStatus, 'cancelled');
    assert.equal(edited.overlayHidden, true);
  });
});

test('输出运行中重复点击不启动第二个任务，失败后可重试当前设计并清理提示', async () => {
  await withApp(async (page) => {
    const failed = await page.evaluate(async (csv) => {
      await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      await App.dataSource.renderPage(1);
      const target = App.canvas.getObjects().find((o) => o.type === 'i-text' && o.dataBinding?.field === '姓名');
      App.canvas.setActiveObject(target);
      App.canvas.requestRenderAll();
      const before = {
        current: App.state.currentDataIndex,
        names: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        selectedKey: target.id || target.templateObjectId,
      };
      const realGet = App.io._getExportCanvas.bind(App.io);
      window.__restoreExportCanvas = () => { App.io._getExportCanvas = realGet; };
      let canvasCalls = 0;
      App.io._getExportCanvas = async function (...args) {
        canvasCalls++;
        if (canvasCalls === 2) throw new Error('模拟画布生成失败');
        return realGet(...args);
      };
      window.__firstExport = App.io.exportSVG();
      const duplicate = App.io.exportSVG();
      await duplicate;
      const duringDuplicate = {
        status: App.io.getOutputTaskState().status,
        toast: document.getElementById('canvasToastContainer').innerText,
      };
      await window.__firstExport;
      const active = App.canvas.getActiveObject();
      const notice = document.querySelector('[data-notice-key="output"]');
      return {
        before,
        duringDuplicate,
        canvasCalls,
        task: App.io.getOutputTaskState(),
        current: App.state.currentDataIndex,
        names: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        selectedKey: active ? active.id || active.templateObjectId : '',
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        captureActive: !!App.printHistory._capture,
        toast: document.getElementById('canvasToastContainer').innerText,
        noticeText: notice ? notice.innerText : '',
        noticeAction: notice ? notice.querySelector('.notice-action-btn')?.innerText : '',
        retryKind: App.io._lastOutputRetry && App.io._lastOutputRetry.kind,
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
        svgDisabled: document.getElementById('exportSvgBtn').disabled,
      };
    }, CSV);
    assert.equal(failed.duringDuplicate.status, 'running');
    assert.match(failed.duringDuplicate.toast, /已有输出任务正在进行/);
    assert.equal(failed.canvasCalls, 2, '重复调用不应额外开始一批页面生成');
    assert.equal(failed.task.status, 'failed');
    assert.equal(failed.task.kind, 'svg');
    assert.equal(failed.task.done, 1);
    assert.equal(failed.current, failed.before.current);
    assert.deepEqual(failed.names, failed.before.names);
    assert.equal(failed.selectedKey, failed.before.selectedKey);
    assert.equal(failed.overlayHidden, true);
    assert.equal(failed.captureActive, false);
    assert.match(failed.toast, /导出失败/);
    assert.match(failed.toast, /当前设计已保留/);
    assert.match(failed.noticeText, /导出失败/);
    assert.match(failed.noticeText, /第 2 \/ 3 页/);
    assert.match(failed.noticeText, /当前设计已保留/);
    assert.equal(failed.noticeAction, '重试导出');
    assert.equal(failed.retryKind, 'svg');
    assert.equal(failed.printDisabled, false);
    assert.equal(failed.exportMenuDisabled, false);
    assert.equal(failed.svgDisabled, false);
    assert.equal(page._downloads.length, 0, '失败批次不应留下半成品下载');

    await page.evaluate(() => {
      window.__restoreExportCanvas();
      window.__psTest.addStaticText('失败后新增内容');
      const added = App.canvas.getObjects().filter((o) => o.type === 'i-text').at(-1);
      added.rawContent = '失败后新增内容';
      added.set('text', '失败后新增内容');
      added.set({ left: 24, top: 24, fontSize: 16 });
      App.canvas.requestRenderAll();
      App.history.saveState();
    });
    const downloads = await waitForDownloads(
      page,
      () => page.evaluate(() => document.querySelector('[data-notice-key="output"] .notice-action-btn').click()),
      3,
      60000,
    );
    await page.waitForFunction(() => !App.io.isOutputBusy());
    const done = await page.evaluate(() => ({
      task: App.io.getOutputTaskState(),
      noticeExists: !!document.querySelector('[data-notice-key="output"]'),
      overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
      toast: document.getElementById('canvasToastContainer').innerText,
      svgDisabled: document.getElementById('exportSvgBtn').disabled,
      added: App.canvas.getObjects().some((o) => (o.rawContent ?? o.text) === '失败后新增内容'),
    }));
    assert.equal(done.task.status, 'completed');
    assert.equal(done.task.done, 3);
    assert.equal(done.task.total, 3);
    assert.equal(done.noticeExists, false, '重试成功后应移除失败提示');
    assert.equal(done.overlayHidden, true);
    assert.match(done.toast, /SVG 导出成功/);
    assert.equal(done.svgDisabled, false);
    assert.equal(done.added, true);
    for (const download of downloads) {
      assert.match(download.suggestedFilename(), /\.svg$/);
      const svg = (await readDownload(download)).toString('utf8');
      assert.match(svg, /失败后新增内容/, '重试应使用失败后继续编辑的当前画布');
    }
  });
});

test('快速连续切页最终显示最后选择的页面', async () => {
  await withApp(async (page) => {
    const started = await page.evaluate(async (csv) => {
      await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      await App.dataSource.renderPage(0);
      const realActivate = App.batch.activatePage.bind(App.batch);
      let gateFirst = true;
      let enteredResolve;
      let releaseResolve;
      window.__pageGate = {
        entered: new Promise((resolve) => { enteredResolve = resolve; }),
        release: new Promise((resolve) => { releaseResolve = resolve; }),
      };
      window.__releasePage = releaseResolve;
      App.batch.activatePage = async function (index, opts) {
        if (gateFirst) {
          gateFirst = false;
          enteredResolve();
          await window.__pageGate.release;
        }
        return realActivate(index, opts);
      };
      window.__nav1 = App.dataSource.nav('next');
      await window.__pageGate.entered;
      window.__nav2 = App.dataSource.nav('next');
      return { pendingTarget: App.dataSource._pendingNavIndex };
    }, CSV);
    assert.equal(started.pendingTarget, 2, '第二次点击应基于待完成的第一页继续前进');

    const out = await page.evaluate(async () => {
      window.__releasePage();
      await Promise.all([window.__nav1, window.__nav2]);
      const names = App.canvas.getObjects().filter((o) => o.type === 'i-text').map((o) => o.rawContent ?? o.text);
      return {
        current: App.state.currentDataIndex,
        activePage: App.batch.state.activePageIndex,
        input: document.getElementById('vdpIndexInput').value,
        total: document.getElementById('vdpTotal').innerText,
        names,
        hasLastRow: names.includes('王五'),
        hasPreviousRow: names.includes('李四'),
        pending: App.dataSource._pendingNavIndex,
        historyLocked: App.history.locked,
      };
    });
    assert.equal(out.current, 2);
    assert.equal(out.activePage, 2);
    assert.equal(out.input, '3');
    assert.equal(out.total, '3');
    assert.equal(out.hasLastRow, true, '最终画布应显示第三行数据');
    assert.equal(out.hasPreviousRow, false);
    assert.equal(out.pending, null);
    assert.equal(out.historyLocked, false);
  });
});

test('连续切换标签设计与预览后最终模式、画布和按钮状态一致', async () => {
  await withApp(async (page) => {
    const initial = await page.evaluate(async (labelCsv) => {
      await window.__psTest.buildLabelSheet(labelCsv);
      await App.label.enterDesign();
      const realLoad = App.canvas.loadFromJSON.bind(App.canvas);
      window.__labelRealLoad = realLoad;
      let delayOnce = true;
      let enteredResolve;
      let releaseResolve;
      window.__labelGate = {
        entered: new Promise((resolve) => { enteredResolve = resolve; }),
        release: new Promise((resolve) => { releaseResolve = resolve; }),
      };
      window.__releaseLabel = releaseResolve;
      App.canvas.loadFromJSON = function (json, callback, ...rest) {
        if (delayOnce && App.state.label.mode === 'design') {
          delayOnce = false;
          enteredResolve();
          return window.__labelGate.release.then(() => realLoad(json, callback, ...rest));
        }
        return realLoad(json, callback, ...rest);
      };
      const designCount = window.__psTest.objects().length;
      const first = App.label.toggleMode();
      const second = App.label.toggleMode();
      await window.__labelGate.entered;
      const third = App.label.toggleMode();
      window.__labelPromises = [first, second, third];
      return {
        designCount,
        modeWhileWaiting: App.state.label.mode,
        requestedWhileWaiting: App.label._modeRequested,
        busyWhileWaiting: !!App.label._modeBusy,
      };
    }, LABEL_CSV);
    assert.equal(initial.modeWhileWaiting, 'design');
    assert.equal(initial.requestedWhileWaiting, 'preview');
    assert.equal(initial.busyWhileWaiting, true);

    const settled = await page.evaluate(async () => {
      window.__releaseLabel();
      await Promise.all(window.__labelPromises);
      App.canvas.loadFromJSON = window.__labelRealLoad;
      return {
        mode: App.state.label.mode,
        buttonText: document.getElementById('labelModeToggle').innerText.trim(),
        busy: !!App.label._modeBusy,
        requested: App.label._modeRequested,
        historyLocked: App.history.locked,
        batchRendering: !!App.batch._rendering,
        renderOnAddRemove: App.canvas.renderOnAddRemove,
        objectCount: window.__psTest.objects().length,
        hasTemplate: !!(App.batch.state.templateData && App.batch.state.templateData.objects.length),
      };
    });
    assert.equal(settled.mode, 'preview');
    assert.match(settled.buttonText, /设计模式/);
    assert.equal(settled.busy, false);
    assert.equal(settled.requested, null);
    assert.equal(settled.historyLocked, false);
    assert.equal(settled.batchRendering, false);
    assert.equal(settled.renderOnAddRemove, true);
    assert.ok(settled.objectCount > initial.designCount, '切回预览后应重新生成全部标签而非残留设计稿');
    assert.equal(settled.hasTemplate, true);

    const switchedAgain = await page.evaluate(async () => {
      await App.label.toggleMode();
      return {
        mode: App.state.label.mode,
        buttonText: document.getElementById('labelModeToggle').innerText.trim(),
        busy: !!App.label._modeBusy,
        objectCount: window.__psTest.objects().length,
        historyLocked: App.history.locked,
        renderOnAddRemove: App.canvas.renderOnAddRemove,
      };
    });
    assert.equal(switchedAgain.mode, 'design', '一轮切换结束后仍应能继续切换模式');
    assert.match(switchedAgain.buttonText, /预览模式/);
    assert.equal(switchedAgain.busy, false);
    assert.equal(switchedAgain.objectCount, initial.designCount);
    assert.equal(switchedAgain.historyLocked, false);
    assert.equal(switchedAgain.renderOnAddRemove, true);
  });
});

test('加载项目期间拒绝重复打开，失败后工具栏恢复并由重试成功清理提示', async () => {
  await withApp(async (page) => {
    const during = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      window.__psTest.addStaticText('原设计');
      App.history.saveState();
      const current = JSON.parse(JSON.stringify(App.project.buildSnapshot({ includeDataSource: true })));
      const next = JSON.parse(JSON.stringify(current));
      const nextText = next.canvasData.objects.find((o) => o.type === 'i-text');
      nextText.rawContent = '加载后的设计';
      nextText.text = '加载后的设计';
      const other = JSON.parse(JSON.stringify(current));
      const otherText = other.canvasData.objects.find((o) => o.type === 'i-text');
      otherText.rawContent = '第二次打开不应生效';
      otherText.text = '第二次打开不应生效';
      window.__nextProject = next;
      window.__otherProject = other;
      const realLoad = App.canvas.loadFromJSON.bind(App.canvas);
      window.__restoreProjectLoad = () => { App.canvas.loadFromJSON = realLoad; };
      let gateFirst = true;
      let enteredResolve;
      let releaseResolve;
      window.__loadGate = {
        entered: new Promise((resolve) => { enteredResolve = resolve; }),
        release: new Promise((resolve) => { releaseResolve = resolve; }),
      };
      window.__releaseProjectLoad = releaseResolve;
      App.canvas.loadFromJSON = function (json, callback, ...rest) {
        if (gateFirst) {
          gateFirst = false;
          enteredResolve();
          return window.__loadGate.release.then(() => realLoad(json, callback, ...rest));
        }
        return realLoad(json, callback, ...rest);
      };
      window.__firstLoad = App.io.loadProjectData(JSON.parse(JSON.stringify(next)));
      await window.__loadGate.entered;
      const busy = {
        loading: App.io.isProjectLoading(),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        label: document.getElementById('loadingText').innerText,
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
        exportTitle: document.getElementById('exportMenuBtn').title,
        undoDisabled: document.getElementById('btnUndo').disabled,
        redoDisabled: document.getElementById('btnRedo').disabled,
        lockDisabled: document.getElementById('btnLock').disabled,
      };
      const secondResult = await App.io.loadProjectData(JSON.parse(JSON.stringify(other)));
      const afterSecond = {
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        label: document.getElementById('loadingText').innerText,
        toast: document.getElementById('canvasToastContainer').innerText,
      };
      return { busy, secondResult, afterSecond };
    });
    assert.equal(during.busy.loading, true);
    assert.equal(during.busy.overlayHidden, false);
    assert.match(during.busy.label, /正在恢复项目对象/);
    assert.equal(during.busy.printDisabled, true);
    assert.equal(during.busy.exportMenuDisabled, true);
    assert.match(during.busy.exportTitle, /项目正在加载/);
    assert.equal(during.busy.undoDisabled, true);
    assert.equal(during.busy.redoDisabled, true);
    assert.equal(during.busy.lockDisabled, true);
    assert.equal(during.secondResult, false, '加载期间再次打开项目应被拒绝');
    assert.equal(during.afterSecond.overlayHidden, false, '拒绝第二次打开不能隐藏第一次加载的遮罩');
    assert.match(during.afterSecond.toast, /项目正在加载/);

    const completed = await page.evaluate(async () => {
      window.__releaseProjectLoad();
      const ok = await window.__firstLoad;
      window.__restoreProjectLoad();
      window.__psTest.addStaticText('加载后新增');
      App.history.saveState();
      const snapshotBeforeFailure = JSON.parse(JSON.stringify(App.project.buildSnapshot({ includeDataSource: true })));
      const failed = await App.io.loadProjectData({ version: 1, canvasData: { objects: [{ type: 'definitely-not-a-fabric-object', left: 10, top: 10 }] } });
      const notice = document.querySelector('[data-notice-key="project-load"]');
      const afterFailure = {
        failed,
        loading: App.io.isProjectLoading(),
        texts: window.__psTest.objects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        noticeText: notice ? notice.innerText : '',
        noticeAction: notice ? notice.querySelector('.notice-action-btn')?.innerText : '',
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
        undoDisabled: document.getElementById('btnUndo').disabled,
        expectedUndoDisabled: App.history.index <= 0,
        redoDisabled: document.getElementById('btnRedo').disabled,
        expectedRedoDisabled: App.history.index >= App.history.stack.length - 1,
        historyLocked: App.history.locked,
      };
      const retryOk = await App.io.loadProjectData(snapshotBeforeFailure);
      return {
        ok,
        afterFailure,
        retryOk,
        afterRetry: {
          noticeExists: !!document.querySelector('[data-notice-key="project-load"]'),
          overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
          printDisabled: document.getElementById('printBtn').disabled,
          exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
          loading: App.io.isProjectLoading(),
          historyLocked: App.history.locked,
          texts: window.__psTest.objects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        },
      };
    });
    assert.equal(completed.ok, true);
    assert.equal(completed.afterFailure.failed, false);
    assert.equal(completed.afterFailure.loading, false);
    assert.equal(completed.afterFailure.texts.includes('加载后的设计'), true);
    assert.equal(completed.afterFailure.texts.includes('加载后新增'), true);
    assert.equal(completed.afterFailure.overlayHidden, true);
    assert.match(completed.afterFailure.noticeText, /项目加载失败/);
    assert.match(completed.afterFailure.noticeText, /当前设计已保留/);
    assert.equal(completed.afterFailure.noticeAction, '重新选择项目');
    assert.equal(completed.afterFailure.printDisabled, false);
    assert.equal(completed.afterFailure.exportMenuDisabled, false);
    assert.equal(completed.afterFailure.undoDisabled, completed.afterFailure.expectedUndoDisabled);
    assert.equal(completed.afterFailure.redoDisabled, completed.afterFailure.expectedRedoDisabled);
    assert.equal(completed.afterFailure.historyLocked, false);
    assert.equal(completed.retryOk, true);
    assert.equal(completed.afterRetry.noticeExists, false, '重新加载成功后应清理持久错误条');
    assert.equal(completed.afterRetry.overlayHidden, true);
    assert.equal(completed.afterRetry.printDisabled, false);
    assert.equal(completed.afterRetry.exportMenuDisabled, false);
    assert.equal(completed.afterRetry.loading, false);
    assert.equal(completed.afterRetry.historyLocked, false);
    assert.equal(completed.afterRetry.texts.includes('加载后的设计'), true);
  });
});

test('数据源不可用或输出运行中禁用批量输出并说明原因', async () => {
  await withApp(async (page) => {
    const unavailable = await page.evaluate(async (csv) => {
      await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      const meta = { ...App.state.dataSource };
      App.dataSource.markSourceUnavailable(meta, 'missing');
      return {
        panelHidden: document.getElementById('dsUnavailableState').classList.contains('hidden'),
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
        pdfDisabled: document.getElementById('exportPdfBtn').disabled,
        pngDisabled: document.getElementById('exportPngBtn').disabled,
        svgDisabled: document.getElementById('exportSvgBtn').disabled,
        confirmDisabled: document.getElementById('exportPngConfirmBtn').disabled,
        title: document.getElementById('exportMenuBtn').title,
        aria: document.getElementById('exportMenuBtn').getAttribute('aria-disabled'),
        objects: window.__psTest.objects().length,
      };
    }, CSV);
    assert.equal(unavailable.panelHidden, false);
    for (const key of ['printDisabled', 'exportMenuDisabled', 'pdfDisabled', 'pngDisabled', 'svgDisabled', 'confirmDisabled']) {
      assert.equal(unavailable[key], true, key + ' 应在数据源不可用时禁用');
    }
    assert.match(unavailable.title, /关联数据源不可用/);
    assert.match(unavailable.title, /重新读取或重新关联/);
    assert.equal(unavailable.aria, 'true');
    assert.ok(unavailable.objects > 0, '数据源不可用不应清空当前设计');
  });
});

test('快速连续撤销和重做按顺序完成，最终画布与按钮状态一致', async () => {
  await withApp(async (page) => {
    const out = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      const snap = () => ({
        index: App.history.index,
        length: App.history.stack.length,
        texts: App.canvas.getObjects().filter((o) => !o.isGrid).map((o) => o.rawContent ?? o.text ?? ''),
        undoDisabled: document.getElementById('btnUndo').disabled,
        redoDisabled: document.getElementById('btnRedo').disabled,
        locked: App.history.locked,
      });
      App.history.reset();
      App.tools.addText();
      const obj = App.canvas.getActiveObject();
      obj.rawContent = '第二版';
      obj.set({ text: '第二版', left: obj.left + 40 });
      App.canvas.fire('object:modified', { target: obj });
      obj.rawContent = '第三版';
      obj.set({ text: '第三版', left: obj.left + 80 });
      App.canvas.fire('object:modified', { target: obj });
      const before = snap();
      const undo1 = App.history.undo();
      const undo2 = App.history.undo();
      await Promise.all([undo1, undo2]);
      const afterFastUndo = snap();
      const redo1 = App.history.redo();
      const redo2 = App.history.redo();
      await Promise.all([redo1, redo2]);
      const afterFastRedo = snap();
      await App.history.undo();
      const afterSingleUndo = snap();
      return { before, afterFastUndo, afterFastRedo, afterSingleUndo };
    });
    assert.equal(out.before.index, 3);
    assert.deepEqual(out.before.texts, ['第三版']);
    assert.equal(out.before.undoDisabled, false);
    assert.equal(out.before.redoDisabled, true);
    assert.equal(out.afterFastUndo.index, 1, '连续两次撤销应落到更早的快照');
    assert.deepEqual(out.afterFastUndo.texts, ['双击编辑文本']);
    assert.equal(out.afterFastUndo.undoDisabled, false);
    assert.equal(out.afterFastUndo.redoDisabled, false);
    assert.equal(out.afterFastUndo.locked, false);
    assert.equal(out.afterFastRedo.index, 3, '连续两次重做应回到最新快照');
    assert.deepEqual(out.afterFastRedo.texts, ['第三版']);
    assert.equal(out.afterFastRedo.undoDisabled, false);
    assert.equal(out.afterFastRedo.redoDisabled, true);
    assert.equal(out.afterFastRedo.locked, false);
    assert.equal(out.afterSingleUndo.index, 2);
    assert.deepEqual(out.afterSingleUndo.texts, ['第二版']);
    assert.equal(out.afterSingleUndo.redoDisabled, false);
  });
});

test('打印生成期间可取消并清理 iframe，交给打印对话框后关闭取消入口', async () => {
  await withApp(async (page) => {
    const running = await page.evaluate(async (csv) => {
      await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      const originalCreate = App.io._createPrintIframe;
      window.__restorePrintFrame = () => { App.io._createPrintIframe = originalCreate; };
      App.io._createPrintIframe = function (css) {
        const frame = originalCreate.call(this, css);
        frame.__printCalls = 0;
        frame.contentWindow.print = function () { frame.__printCalls++; };
        window.__lastPrintFrame = frame;
        return frame;
      };
      const realCapture = App.printHistory.captureCurrentCanvas.bind(App.printHistory);
      window.__realPrintCapture = realCapture;
      let captureCount = 0;
      let enteredResolve;
      let releaseResolve;
      window.__printGate = {
        entered: new Promise((resolve) => { enteredResolve = resolve; }),
        release: new Promise((resolve) => { releaseResolve = resolve; }),
      };
      window.__releasePrint = releaseResolve;
      App.printHistory.captureCurrentCanvas = async function () {
        captureCount++;
        if (captureCount === 2) {
          enteredResolve();
          await window.__printGate.release;
        }
        return realCapture();
      };
      window.__printPromise = App.io.print();
      await window.__printGate.entered;
      return {
        task: App.io.getOutputTaskState(),
        label: document.getElementById('loadingText').innerText,
        progress: document.getElementById('loadingProgressText').innerText,
        cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
        frameExists: !!document.getElementById('print-iframe-sandbox'),
      };
    }, CSV);
    assert.equal(running.task.kind, 'print');
    assert.equal(running.task.status, 'running');
    assert.equal(running.task.cancellable, true);
    assert.equal(running.label, '正在生成打印内容');
    assert.equal(running.progress, '已处理 1 / 3 页');
    assert.equal(running.cancelHidden, false);
    assert.equal(running.frameExists, true);

    const cancelled = await page.evaluate(async () => {
      document.getElementById('loadingCancelBtn').click();
      const afterClick = { status: App.io.getOutputTaskState().status, label: document.getElementById('loadingText').innerText };
      window.__releasePrint();
      await window.__printPromise;
      return {
        afterClick,
        task: App.io.getOutputTaskState(),
        printCalls: window.__lastPrintFrame ? window.__lastPrintFrame.__printCalls : -1,
        frameRemoved: !document.getElementById('print-iframe-sandbox'),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
        captureActive: !!App.printHistory._capture,
        toast: document.getElementById('canvasToastContainer').innerText,
        historyStatus: App.printHistory._list[0] && App.printHistory._list[0].status,
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
      };
    });
    assert.equal(cancelled.afterClick.status, 'cancelling');
    assert.equal(cancelled.afterClick.label, '正在取消输出...');
    assert.equal(cancelled.task.status, 'cancelled');
    assert.equal(cancelled.printCalls, 0, '取消的打印任务不应调用浏览器打印');
    assert.equal(cancelled.frameRemoved, true, '取消后应移除临时打印 iframe');
    assert.equal(cancelled.overlayHidden, true);
    assert.equal(cancelled.cancelHidden, true);
    assert.equal(cancelled.captureActive, false);
    assert.match(cancelled.toast, /已取消打印内容生成/);
    assert.equal(cancelled.historyStatus, 'cancelled');
    assert.equal(cancelled.printDisabled, false);
    assert.equal(cancelled.exportMenuDisabled, false);

    const committing = await page.evaluate(async () => {
      App.printHistory.captureCurrentCanvas = window.__realPrintCapture;
      const realEnd = App.printHistory.endCapture.bind(App.printHistory);
      let enteredResolve;
      let releaseResolve;
      window.__printCommitGate = {
        entered: new Promise((resolve) => { enteredResolve = resolve; }),
        release: new Promise((resolve) => { releaseResolve = resolve; }),
      };
      window.__releasePrintCommit = releaseResolve;
      App.printHistory.endCapture = async function (id) {
        if (id) {
          enteredResolve();
          await window.__printCommitGate.release;
        }
        return realEnd(id);
      };
      window.__print2 = App.io.print();
      await window.__printCommitGate.entered;
      const cancelAttempt = App.io.requestCancelOutput();
      return {
        task: App.io.getOutputTaskState(),
        label: document.getElementById('loadingText').innerText,
        cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        cancelAttempt,
        statusAfterAttempt: App.io.getOutputTaskState().status,
      };
    });
    assert.equal(committing.task.phase, 'commit');
    assert.equal(committing.task.cancellable, false);
    assert.equal(committing.label, '正在准备打印...');
    assert.equal(committing.cancelHidden, true, '交给打印对话框前应隐藏取消按钮');
    assert.equal(committing.overlayHidden, false);
    assert.equal(committing.cancelAttempt, false, '提交打印阶段不再接受取消');
    assert.equal(committing.statusAfterAttempt, 'running');

    const printed = await page.evaluate(async () => {
      window.__releasePrintCommit();
      await window.__print2;
      window.__restorePrintFrame();
      const frame = document.getElementById('print-iframe-sandbox');
      return {
        task: App.io.getOutputTaskState(),
        printCalls: frame ? frame.__printCalls : -1,
        pageCount: frame ? frame.contentWindow.document.body.children.length : -1,
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
        cancelHandlerCleared: document.getElementById('loadingCancelBtn').onclick === null,
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
        toast: document.getElementById('canvasToastContainer').innerText,
      };
    });
    assert.equal(printed.task.status, 'completed');
    assert.equal(printed.printCalls, 1);
    assert.equal(printed.pageCount, 3);
    assert.equal(printed.overlayHidden, true);
    assert.equal(printed.cancelHidden, true);
    assert.equal(printed.cancelHandlerCleared, true);
    assert.equal(printed.printDisabled, false);
    assert.equal(printed.exportMenuDisabled, false);
  });
});

test('文件读取阶段的并发打开被互斥，晚到的第二个文件不会覆盖已显示设计', async () => {
  await withApp(async (page) => {
    const during = await page.evaluate(async () => {
      await window.__psTest.ensureFonts();
      window.__psTest.addStaticText('当前设计');
      App.history.saveState();
      const base = JSON.parse(JSON.stringify(App.project.buildSnapshot({ includeDataSource: true })));
      const makeDesign = (text) => {
        const copy = JSON.parse(JSON.stringify(base));
        const obj = copy.canvasData.objects.find((o) => o.type === 'i-text');
        obj.rawContent = text;
        obj.text = text;
        return JSON.stringify(copy);
      };
      const payloadA = makeDesign('文件A设计');
      const payloadB = makeDesign('文件B设计');
      let enteredResolve;
      let releaseResolve;
      window.__fileReadGate = {
        entered: new Promise((resolve) => { enteredResolve = resolve; }),
        release: new Promise((resolve) => { releaseResolve = resolve; }),
      };
      window.__releaseFileRead = releaseResolve;
      window.__bReadCount = 0;
      const fileA = {
        name: 'A.paper',
        size: payloadA.length,
        text: async () => {
          enteredResolve();
          await window.__fileReadGate.release;
          return payloadA;
        },
      };
      const fileB = {
        name: 'B.paper',
        size: payloadB.length,
        text: async () => {
          window.__bReadCount++;
          return payloadB;
        },
      };
      window.__fileAOpen = App.io.loadProject(fileA);
      await window.__fileReadGate.entered;
      const busy = {
        projectLoading: App.io.isProjectLoading(),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        label: document.getElementById('loadingText').innerText,
        printDisabled: document.getElementById('printBtn').disabled,
        exportTitle: document.getElementById('exportMenuBtn').title,
        undoDisabled: document.getElementById('btnUndo').disabled,
        lockDisabled: document.getElementById('btnLock').disabled,
      };
      const secondResult = await App.io.loadProject(fileB);
      const afterSecond = {
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        label: document.getElementById('loadingText').innerText,
        bReadCount: window.__bReadCount,
        toast: document.getElementById('canvasToastContainer').innerText,
      };
      return { busy, secondResult, afterSecond };
    });
    assert.equal(during.busy.projectLoading, true, '读取 file.text() 之前就应持有加载锁');
    assert.equal(during.busy.overlayHidden, false);
    assert.equal(during.busy.label, '正在读取项目文件...');
    assert.equal(during.busy.printDisabled, true);
    assert.match(during.busy.exportTitle, /项目正在加载/);
    assert.equal(during.busy.undoDisabled, true);
    assert.equal(during.busy.lockDisabled, true);
    assert.equal(during.secondResult, false, '第一次文件仍在读取时，第二次打开应被拒绝');
    assert.equal(during.afterSecond.bReadCount, 0, '被拒绝的文件不应进入读取阶段');
    assert.equal(during.afterSecond.overlayHidden, false, '拒绝第二个文件不能隐藏第一次加载遮罩');
    assert.equal(during.afterSecond.label, '正在读取项目文件...');
    assert.match(during.afterSecond.toast, /项目正在加载/);

    const settled = await page.evaluate(async () => {
      window.__releaseFileRead();
      const ok = await window.__fileAOpen;
      return {
        ok,
        loading: App.io.isProjectLoading(),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        texts: window.__psTest.objects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        printDisabled: document.getElementById('printBtn').disabled,
        exportDisabled: document.getElementById('exportMenuBtn').disabled,
        undoDisabled: document.getElementById('btnUndo').disabled,
        lockDisabled: document.getElementById('btnLock').disabled,
        lockTitle: document.getElementById('btnLock').title,
        noticeExists: !!document.querySelector('[data-notice-key="project-load"]'),
        bReadCount: window.__bReadCount,
      };
    });
    assert.equal(settled.ok, true);
    assert.equal(settled.loading, false);
    assert.equal(settled.overlayHidden, true);
    assert.equal(settled.texts.includes('文件A设计'), true, '第一次读取完成后应显示文件 A');
    assert.equal(settled.texts.includes('文件B设计'), false, '被拒绝的文件 B 不应在稍后覆盖画布');
    assert.equal(settled.bReadCount, 0);
    assert.equal(settled.printDisabled, false);
    assert.equal(settled.exportDisabled, false);
    assert.equal(settled.undoDisabled, true, '新打开项目的基线没有可撤销步骤');
    assert.equal(settled.lockDisabled, true, '未选中对象时锁定按钮按业务状态保持禁用');
    assert.doesNotMatch(settled.lockTitle, /项目正在加载|输出任务进行中/, '锁定按钮应恢复业务原因而不是残留加载提示');
    assert.equal(settled.noticeExists, false);
  });
});

test('恢复画布期间接受取消后，恢复完成也不得继续下载', async () => {
  await withApp(async (page) => {
    const original = await page.evaluate(async (csv) => {
      await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      await App.dataSource.renderPage(1);
      const target = App.canvas.getObjects().find((o) => o.type === 'i-text' && o.dataBinding?.field === '姓名');
      App.canvas.setActiveObject(target);
      App.canvas.requestRenderAll();
      App.zoom.apply(0.65);
      const sc = document.getElementById('scrollContainer');
      sc.scrollLeft = 16;
      sc.scrollTop = 12;
      const before = {
        current: App.state.currentDataIndex,
        activePage: App.batch.state.activePageIndex,
        activeId: App.batch.state.activeInstanceId,
        selectedKey: target.id || target.templateObjectId,
        zoom: App.state.zoom,
        vpt: App.canvas.viewportTransform.slice(),
        scrollLeft: sc.scrollLeft,
        scrollTop: sc.scrollTop,
        names: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
      };
      const realRestore = App.io._restoreOutputViewState.bind(App.io);
      let enteredResolve;
      let releaseResolve;
      window.__restoreGate = {
        entered: new Promise((resolve) => { enteredResolve = resolve; }),
        release: new Promise((resolve) => { releaseResolve = resolve; }),
      };
      window.__releaseOutputRestore = releaseResolve;
      App.io._restoreOutputViewState = async function (state) {
        enteredResolve();
        await window.__restoreGate.release;
        return realRestore(state);
      };
      window.__restoreExportPromise = App.io.exportSVG();
      await window.__restoreGate.entered;
      return before;
    }, CSV);

    const duringRestore = await page.evaluate(() => ({
      task: App.io.getOutputTaskState(),
      label: document.getElementById('loadingText').innerText,
      progress: document.getElementById('loadingProgressText').innerText,
      cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
      overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
    }));
    assert.equal(duringRestore.task.status, 'running');
    assert.equal(duringRestore.task.phase, 'restore');
    assert.equal(duringRestore.task.cancellable, true);
    assert.equal(duringRestore.label, '正在恢复画布...');
    assert.equal(duringRestore.progress, '已处理 3 / 3 页');
    assert.equal(duringRestore.cancelHidden, false);
    assert.equal(duringRestore.overlayHidden, false);

    const cancelled = await page.evaluate(async () => {
      const accepted = App.io.requestCancelOutput();
      const afterAccept = {
        accepted,
        status: App.io.getOutputTaskState().status,
        label: document.getElementById('loadingText').innerText,
        cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
      };
      window.__releaseOutputRestore();
      await window.__restoreExportPromise;
      const active = App.canvas.getActiveObject();
      return {
        afterAccept,
        task: App.io.getOutputTaskState(),
        current: App.state.currentDataIndex,
        activePage: App.batch.state.activePageIndex,
        activeId: App.batch.state.activeInstanceId,
        selectedKey: active ? active.id || active.templateObjectId : '',
        zoom: App.state.zoom,
        vpt: App.canvas.viewportTransform.slice(),
        names: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        cancelHidden: document.getElementById('loadingCancelBtn').classList.contains('hidden'),
        captureActive: !!App.printHistory._capture,
        toast: document.getElementById('canvasToastContainer').innerText,
        noticeExists: !!document.querySelector('[data-notice-key="output"]'),
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
      };
    });
    assert.equal(cancelled.afterAccept.accepted, true, '恢复阶段仍可取消');
    assert.equal(cancelled.afterAccept.status, 'cancelling');
    assert.equal(cancelled.afterAccept.label, '正在取消输出...');
    assert.equal(cancelled.afterAccept.cancelHidden, true);
    assert.equal(cancelled.task.status, 'cancelled', '恢复完成后不得把已接受取消的任务标成完成');
    assert.equal(cancelled.task.done, 3);
    assert.equal(cancelled.task.total, 3);
    assert.equal(cancelled.current, original.current);
    assert.equal(cancelled.activePage, original.activePage);
    assert.equal(cancelled.activeId, original.activeId);
    assert.equal(cancelled.selectedKey, original.selectedKey);
    near(cancelled.zoom, original.zoom, 1e-9, '取消后缩放');
    assert.deepEqual(cancelled.vpt, original.vpt);
    assert.deepEqual(cancelled.names, original.names);
    assert.equal(cancelled.overlayHidden, true);
    assert.equal(cancelled.cancelHidden, true);
    assert.equal(cancelled.captureActive, false);
    assert.match(cancelled.toast, /已取消导出/);
    assert.match(cancelled.toast, /当前设计已保留/);
    assert.equal(cancelled.noticeExists, false);
    assert.equal(cancelled.printDisabled, false);
    assert.equal(cancelled.exportMenuDisabled, false);
    assert.equal(page._downloads.length, 0, '恢复期间取消的 SVG 不应产生任何下载');
  });
});

test('恢复画布失败时不误报设计已保留，重试恢复成功后清理提示并可继续导出', async () => {
  await withApp(async (page) => {
    const original = await page.evaluate(async (csv) => {
      await window.__psTest.buildMixedDesign(csv, { width: 120, height: 80, landscape: true });
      await App.dataSource.renderPage(1);
      const target = App.canvas.getObjects().find((o) => o.type === 'i-text' && o.dataBinding?.field === '姓名');
      App.canvas.setActiveObject(target);
      App.canvas.requestRenderAll();
      App.zoom.apply(0.65);
      const sc = document.getElementById('scrollContainer');
      sc.scrollLeft = 16;
      sc.scrollTop = 12;
      const before = {
        current: App.state.currentDataIndex,
        activePage: App.batch.state.activePageIndex,
        activeId: App.batch.state.activeInstanceId,
        selectedKey: target.id || target.templateObjectId,
        zoom: App.state.zoom,
        vpt: App.canvas.viewportTransform.slice(),
        scrollLeft: sc.scrollLeft,
        scrollTop: sc.scrollTop,
        names: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
      };
      const realRestore = App.io._restoreOutputViewState.bind(App.io);
      let remainingFailures = 2;
      App.io._restoreOutputViewState = async function (state) {
        if (remainingFailures > 0) {
          remainingFailures--;
          throw new Error('模拟恢复失败 ' + (remainingFailures + 1));
        }
        return realRestore(state);
      };
      await App.io.exportSVG();
      const notice = document.querySelector('[data-notice-key="output"]');
      const toast = document.getElementById('canvasToastContainer').innerText;
      return {
        before,
        task: App.io.getOutputTaskState(),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        toast,
        noticeText: notice ? notice.innerText : '',
        actions: notice ? Array.from(notice.querySelectorAll('.notice-action-btn')).map((btn) => btn.innerText) : [],
        retryState: App.io._lastOutputRetry,
        hasRecovery: typeof App.io._lastOutputRecovery === 'function',
        printDisabled: document.getElementById('printBtn').disabled,
        exportMenuDisabled: document.getElementById('exportMenuBtn').disabled,
      };
    }, CSV);
    assert.equal(original.task.status, 'failed');
    assert.equal(original.task.restoreFailed, true);
    assert.equal(original.overlayHidden, true);
    assert.equal(page._downloads.length, 0, '恢复画布失败时不应下载输出');
    assert.match(original.toast, /导出失败/);
    assert.match(original.toast, /模拟恢复失败/);
    assert.doesNotMatch(original.toast, /当前设计已保留/);
    assert.match(original.noticeText, /画布状态未能恢复/);
    assert.match(original.noticeText, /当前画布可能不完整/);
    assert.match(original.noticeText, /重试恢复画布/);
    assert.doesNotMatch(original.noticeText, /当前设计已保留/);
    assert.deepEqual(original.actions, ['重试恢复画布', '重新选择项目']);
    assert.equal(original.retryState, null, '画布未恢复时不能直接重试导出');
    assert.equal(original.hasRecovery, true);
    assert.equal(original.printDisabled, false);
    assert.equal(original.exportMenuDisabled, false);

    await page.evaluate(() => {
      const button = Array.from(document.querySelectorAll('[data-notice-key="output"] .notice-action-btn')).find((btn) => btn.innerText === '重试恢复画布');
      button.click();
    });
    await page.waitForFunction(() => {
      const notice = document.querySelector('[data-notice-key="output"]');
      return !!(notice && notice.innerText.includes('仍然失败'));
    });
    const retryFailed = await page.evaluate(() => {
      const notice = document.querySelector('[data-notice-key="output"]');
      return {
        toast: document.getElementById('canvasToastContainer').innerText,
        noticeText: notice ? notice.innerText : '',
        actions: notice ? Array.from(notice.querySelectorAll('.notice-action-btn')).map((btn) => btn.innerText) : [],
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        task: App.io.getOutputTaskState(),
        hasRecovery: typeof App.io._lastOutputRecovery === 'function',
        retryState: App.io._lastOutputRetry,
      };
    });
    assert.match(retryFailed.toast, /仍然失败/);
    assert.match(retryFailed.noticeText, /当前画布可能不完整/);
    assert.doesNotMatch(retryFailed.noticeText, /当前设计已保留/);
    assert.deepEqual(retryFailed.actions, ['重试恢复画布', '重新选择项目']);
    assert.equal(retryFailed.overlayHidden, true);
    assert.equal(retryFailed.task.status, 'failed');
    assert.equal(retryFailed.hasRecovery, true, '再次恢复失败仍应保留恢复入口');
    assert.equal(retryFailed.retryState, null);

    await page.evaluate(() => {
      const button = Array.from(document.querySelectorAll('[data-notice-key="output"] .notice-action-btn')).find((btn) => btn.innerText === '重试恢复画布');
      button.click();
    });
    await page.waitForFunction(() => {
      return !document.querySelector('[data-notice-key="output"]') && document.getElementById('canvasToastContainer').innerText.includes('已恢复导出前的画布状态');
    });
    const recovered = await page.evaluate(() => {
      const active = App.canvas.getActiveObject();
      const sc = document.getElementById('scrollContainer');
      return {
        task: App.io.getOutputTaskState(),
        current: App.state.currentDataIndex,
        activePage: App.batch.state.activePageIndex,
        activeId: App.batch.state.activeInstanceId,
        selectedKey: active ? active.id || active.templateObjectId : '',
        zoom: App.state.zoom,
        vpt: App.canvas.viewportTransform.slice(),
        scrollLeft: sc.scrollLeft,
        scrollTop: sc.scrollTop,
        names: App.canvas.getObjects().filter((o) => ['i-text', 'text', 'textbox'].includes(o.type)).map((o) => o.rawContent ?? o.text),
        overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
        noticeExists: !!document.querySelector('[data-notice-key="output"]'),
        toast: document.getElementById('canvasToastContainer').innerText,
        hasRecovery: !!App.io._lastOutputRecovery,
        retryState: App.io._lastOutputRetry,
        printDisabled: document.getElementById('printBtn').disabled,
      };
    });
    assert.equal(recovered.task.status, 'failed', '恢复画布成功不改变已失败的输出任务状态');
    assert.equal(recovered.task.restoreFailed, false, '恢复成功后不再残留恢复失败标记');
    assert.equal(recovered.current, original.before.current);
    assert.equal(recovered.activePage, original.before.activePage);
    assert.equal(recovered.activeId, original.before.activeId);
    assert.equal(recovered.selectedKey, original.before.selectedKey);
    near(recovered.zoom, original.before.zoom, 1e-9, '恢复后缩放');
    assert.deepEqual(recovered.vpt, original.before.vpt);
    near(recovered.scrollLeft, original.before.scrollLeft, 0.5, '恢复后水平滚动');
    near(recovered.scrollTop, original.before.scrollTop, 0.5, '恢复后垂直滚动');
    assert.deepEqual(recovered.names, original.before.names);
    assert.equal(recovered.overlayHidden, true);
    assert.equal(recovered.noticeExists, false);
    assert.match(recovered.toast, /已恢复导出前的画布状态/);
    assert.equal(recovered.hasRecovery, false);
    assert.equal(recovered.retryState, null);
    assert.equal(recovered.printDisabled, false);
    assert.equal(page._downloads.length, 0);

    const recoveredDownloads = await waitForDownloads(page, () => page.evaluate(() => App.io.exportSVG()), 3, 60000);
    await page.waitForFunction(() => !App.io.isOutputBusy());
    const afterExport = await page.evaluate(() => ({
      task: App.io.getOutputTaskState(),
      current: App.state.currentDataIndex,
      overlayHidden: document.getElementById('loadingOverlay').classList.contains('hidden'),
      noticeExists: !!document.querySelector('[data-notice-key="output"]'),
    }));
    assert.equal(afterExport.task.status, 'completed');
    assert.equal(afterExport.current, original.before.current);
    assert.equal(afterExport.overlayHidden, true);
    assert.equal(afterExport.noticeExists, false);
    assert.equal(recoveredDownloads.length, 3);
    for (const download of recoveredDownloads) assert.match(download.suggestedFilename(), /\.svg$/);
  });
});
