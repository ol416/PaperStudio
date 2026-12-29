const test = require('node:test');
const assert = require('node:assert/strict');
const pure = require('../../static/pure-logic.js');
const { loadAppVm } = require('../helpers/app-vm');

test('computeTaskProgress 只按实际完成量计算进度并处理边界输入', () => {
  assert.deepEqual(pure.computeTaskProgress(0, 3), {
    done: 0, total: 3, determinate: true, percent: 0, text: '已处理 0 / 3 页',
  });
  assert.deepEqual(pure.computeTaskProgress(2, 3), {
    done: 2, total: 3, determinate: true, percent: 67, text: '已处理 2 / 3 页',
  });
  assert.deepEqual(pure.computeTaskProgress(5, 3, '条'), {
    done: 3, total: 3, determinate: true, percent: 100, text: '已处理 3 / 3 条',
  });
  assert.deepEqual(pure.computeTaskProgress(2.9, '3.8'), {
    done: 2, total: 3, determinate: true, percent: 67, text: '已处理 2 / 3 页',
  });
  for (const total of [0, -1, NaN, Infinity, null, undefined]) {
    const info = pure.computeTaskProgress(2, total);
    assert.equal(info.determinate, false, '未知总量不应显示确定进度');
    assert.equal(info.percent, 0, '未知总量不应伪造百分比');
    assert.equal(info.text, '');
  }
  assert.equal(pure.computeTaskProgress(-3, 4).done, 0);
  assert.equal(pure.computeTaskProgress(NaN, 4).done, 0);
  assert.equal(pure.computeTaskProgress(1, 4, '').text, '已处理 1 / 4 页');
});

test('输出任务状态机区分运行、取消中、完成、失败、取消并阻止重复启动', () => {
  const { App, Utils } = loadAppVm();
  const toasts = [];
  const notices = new Map();
  const loading = [];
  App.ui = {
    clearNotice: (key) => notices.delete(key),
    setNotice: (key, value) => notices.set(key, value),
    showLoading: (label, options) => loading.push({ label, options }),
    hideLoading: () => {},
    updateOperationState: () => {},
    notifyInteractionBusy: () => {},
    syncAfterOperation: () => {},
    updateInspector: () => {},
  };
  Utils.toast = (text, type) => {
    toasts.push({ text, type });
    return true;
  };
  const io = App.io;
  assert.equal(io.getOutputTaskState().status, 'idle');
  assert.equal(io.requestCancelOutput(), false);

  const task = io._beginOutputTask('svg');
  assert.equal(task.status, 'running');
  assert.equal(io.getOutputTaskState().cancellable, true);
  assert.equal(io._beginOutputTask('pdf'), null, '运行中不能启动第二个输出任务');
  assert.equal(io.requestCancelOutput(), true);
  assert.deepEqual(
    [io.getOutputTaskState().status, io.getOutputTaskState().cancellable],
    ['cancelling', false],
    '进入取消中后不应继续显示可取消',
  );
  assert.equal(loading.at(-1).label, '正在取消输出...');
  assert.equal(io.requestCancelOutput(), true, '重复点击取消应幂等');
  assert.equal(io._beginOutputTask('png'), null, '取消中也不能启动新任务');
  io._finishOutputTask(task, 'cancelled');
  assert.equal(io.getOutputTaskState().status, 'cancelled');
  assert.equal(io.requestCancelOutput(), false);

  const done = io._beginOutputTask('png');
  io._finishOutputTask(done, 'completed');
  assert.equal(io.getOutputTaskState().status, 'completed');
  const failed = io._beginOutputTask('pdf');
  io._finishOutputTask(failed, 'failed');
  assert.equal(io.getOutputTaskState().status, 'failed');
  assert.ok(io._beginOutputTask('print'), '失败后应允许再次输出');
  io._finishOutputTask(io._outputTask, 'cancelled');
});

test('输出阶段切换不覆盖取消提示，进入提交阶段后拒绝取消', () => {
  const { App, Utils } = loadAppVm();
  const loading = [];
  App.ui = {
    clearNotice: () => {},
    setNotice: () => {},
    showLoading: (label, options) => loading.push({ label, options }),
    updateOperationState: () => {},
  };
  Utils.toast = () => true;
  const io = App.io;
  const task = io._beginOutputTask('print');
  io._showOutputStage(task, '正在生成打印内容...', { cancellable: true });
  io._showOutputProgress(task, '正在生成打印内容', 1, 3);
  assert.equal(loading.at(-1).options.progress.done, 1);
  assert.equal(loading.at(-1).options.cancellable, true);
  assert.equal(io.requestCancelOutput(), true);
  const countAfterCancel = loading.length;
  io._showOutputProgress(task, '正在生成打印内容', 2, 3);
  io._showOutputStage(task, '正在生成打印内容...', { cancellable: true });
  assert.equal(loading.length, countAfterCancel, '取消后的迟到进度不得覆盖取消提示');
  assert.equal(task.status, 'cancelling');
  assert.equal(task.done, 2, '已实际完成的页数仍可记录');
  io._finishOutputTask(task, 'cancelled');

  const commit = io._beginOutputTask('print');
  io._showOutputStage(commit, '正在准备打印...', { cancellable: false, phase: 'commit' });
  assert.equal(io.requestCancelOutput(), false, '交给打印对话框前不可再取消');
  assert.equal(io.getOutputTaskState().cancellable, false);
  io._finishOutputTask(commit, 'completed');
});

test('输出失败文案包含失败阶段、页数和恢复结果，并区分取消标记', () => {
  const { App } = loadAppVm();
  const io = App.io;
  const message = io._formatOutputFailure(
    'svg',
    new Error('画布不可用'),
    { stageLabel: '正在导出 SVG', phase: 'render', currentPage: 2, total: 3 },
  );
  assert.equal(message, '导出失败：在导出 SVG（第 2 / 3 页）时发生错误（画布不可用）。当前设计已保留。');
  const print = io._formatOutputFailure('print', new Error('iframe 失败'), { stageLabel: '正在准备打印对话框...', phase: 'commit' });
  assert.equal(print, '打印生成失败：在准备打印对话框时发生错误（iframe 失败）。当前设计已保留。');
  const cancel = io._outputCancelledError();
  assert.equal(io._isOutputCancellation(cancel), true);
  assert.equal(io._isOutputCancellation(new Error('取消输出后恢复画布状态失败')), false);

  const restoreFailure = new Error('取消输出后恢复画布状态失败：模拟恢复失败');
  restoreFailure.outputRestoreFailed = true;
  const restoreMessage = io._formatOutputFailure('print', restoreFailure, { stageLabel: '正在恢复画布...', phase: 'restore' });
  assert.match(restoreMessage, /打印生成失败/);
  assert.match(restoreMessage, /画布状态未能恢复/);
  assert.match(restoreMessage, /重试恢复画布/);
  assert.match(restoreMessage, /重新打开已保存的项目/);
  assert.doesNotMatch(restoreMessage, /当前设计已保留/, '恢复失败不能承诺设计已保留');
  assert.equal(io._isRestoreFailure(restoreFailure, {}), true);
  assert.equal(io._isRestoreFailure(new Error('普通失败'), { restoreFailed: true }), true);
  assert.equal(io._isRestoreFailure(new Error('普通失败'), {}), false);
  const taskFlagMessage = io._formatOutputFailure('svg', new Error('画布异常'), { restoreFailed: true, stageLabel: '正在恢复画布...' });
  assert.match(taskFlagMessage, /画布状态未能恢复/);
  assert.doesNotMatch(taskFlagMessage, /当前设计已保留/);
});
