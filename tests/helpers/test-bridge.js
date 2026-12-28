(function () {
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function ensureFonts() {
    await Promise.all([App.fontManager.ensureBundledFont('SourceHanSansCN'), App.fontManager.ensureBundledFont('SourceHanSerifCN-Bold')]);
    await document.fonts.ready;
  }
  function setPaper(width, height, landscape) {
    $('paperType').value = 'blank';
    $('paperSize').value = 'CUSTOM';
    $('customW').value = String(width);
    $('customH').value = String(height);
    $('paperOrientation').checked = !!landscape;
    App.paper.changeType('blank', false);
    return { ...App.state.currentPaper, baseWidth: App.state.baseWidth, baseHeight: App.state.baseHeight };
  }
  async function loadCsvText(text, name = 'customers.csv') {
    const handle = {
      kind: 'file',
      name,
      queryPermission: async () => 'granted',
      getFile: async () => new File([text], name, { type: 'text/csv' }),
    };
    await App.dataSource.loadFromHandle(handle, 'test-handle-' + Date.now());
    return {
      headers: App.state.dataSource.headers.slice(),
      data: App.state.dataSource.data.map((row) => ({ ...row })),
      sheet: App.state.dataSource.currentSheet,
    };
  }
  async function saveLocalDataset(input) {
    return await App.localData.saveDataset(input);
  }
  async function loadLocalDataset(id, options = {}) {
    return await App.dataSource.loadLocalDataset(id, options);
  }
  function objects() {
    return App.canvas.getObjects().filter((obj) => !obj.isGrid);
  }
  function templateObject(id) {
    return (App.batch.state.templateData?.objects || []).find((obj) => obj.id === id);
  }
  async function addTable(rows, cols, makeCell) {
    const cells = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) row.push(makeCell(r, c));
      cells.push(row);
    }
    const group = App.tableEditor.buildFabricTable({
      rows, cols, colWidths: Array(cols).fill(112), rowHeights: Array(rows).fill(34), cells,
    });
    App.tools._addToCanvas(group);
    return group;
  }
  function addStaticText(text) {
    App.tools.addText();
    const obj = App.canvas.getActiveObject();
    obj.rawContent = text;
    obj.set('text', text);
    if (typeof obj.initDimensions === 'function') obj.initDimensions();
    obj.setCoords();
    App.canvas.requestRenderAll();
    return obj;
  }
  async function addImage(url, props) {
    const img = await new Promise((resolve, reject) => {
      fabric.Image.fromURL(url, (image) => image ? resolve(image) : reject(new Error('image load failed: ' + url)));
    });
    img.set(props || {});
    App.tools._addToCanvas(img);
    return img;
  }
  async function addBarcode(textValue) {
    await App.tools.addBarcode();
    const obj = App.canvas.getActiveObject();
    if (obj && obj.barcodeConfig) obj.barcodeConfig.text = textValue;
    return obj;
  }
  async function buildMixedDesign(csv, options = {}) {
    await ensureFonts();
    const paper = setPaper(options.width || 120, options.height || 80, options.landscape !== false);
    const loaded = await loadCsvText(csv, 'customers.csv');
    const title = addStaticText('出库单 Stock 2026');
    title.set({ left: 30, top: 34, fontSize: 22, fontFamily: 'SourceHanSansCN', fontWeight: 'bold', fill: '#0f172a' });
    App.history.saveState();

    App.tools.addText();
    const nameText = App.canvas.getActiveObject();
    nameText.set({ left: 30, top: 68, fontSize: 24, fontFamily: 'SourceHanSansCN', fill: '#1d4ed8', prefix: '客户：', suffix: '', prefixRaw: '客户：', suffixRaw: '' });
    nameText.dataBinding = { type: 'variable', sheet: loaded.sheet, field: '姓名' };
    nameText.rawContent = '';
    App.history.saveState();

    App.tools.addText();
    const codeText = App.canvas.getActiveObject();
    codeText.set({ left: 30, top: 104, fontSize: 19, fontFamily: 'SourceHanSerifCN-Bold', fontWeight: 'bold', fill: '#7c2d12', prefix: '编号：', suffix: '', prefixRaw: '编号：', suffixRaw: '' });
    codeText.dataBinding = { type: 'variable', sheet: loaded.sheet, field: '编号' };
    codeText.rawContent = '';
    App.history.saveState();

    App.tools.addShape('rect');
    const rect = App.canvas.getActiveObject();
    rect.set({ left: 382, top: 68, width: 72, height: 40, fill: '#e11d48', opacity: 0.6, angle: 15, rx: 7, ry: 7 });
    App.history.saveState();

    const image = await addImage('./static/rotate.png', { left: 378, top: 124, scaleX: 1.25, scaleY: 1.25, angle: -10 });
    App.history.saveState();

    await App.tools.addBarcode();
    const barcode = App.canvas.getActiveObject();
    barcode.set({ left: 34, top: 190 });
    if (barcode.barcodeConfig) barcode.barcodeConfig.text = 'PS2026LABEL';
    App.history.saveState();

    const makeCell = (value, binding, bg) => {
      const cell = App.tableEditor.createCell();
      cell.text = value;
      cell.bg = bg;
      cell.textColor = '#0f172a';
      cell.borderColor = '#475569';
      cell.borderWidth = 0.8;
      cell.fontFamily = 'SourceHanSansCN';
      cell.fontSize = 12;
      if (binding) cell.dataBinding = binding;
      return cell;
    };
    const table = await addTable(3, 2, (row, col) => {
      if (row === 0) return makeCell(col === 0 ? '姓名' : '城市', null, '#e2e8f0');
      if (row === 1) return makeCell('', { type: 'variable', sheet: loaded.sheet, field: col === 0 ? '姓名' : '城市' }, '#ffffff');
      return makeCell(col === 0 ? '编号' : '', col === 0 ? null : { type: 'variable', sheet: loaded.sheet, field: '编号' }, '#f8fafc');
    });
    table.set({ left: 300, top: 214 });
    App.history.saveState();
    App.batch.invalidate();
    await App.dataSource.renderPage(0);
    return {
      paper, headers: loaded.headers, rows: loaded.data.map((row) => ({ ...row })),
      objects: objects().map((o) => ({ id: o.id, type: o.type, text: o.rawContent ?? o.text })),
    };
  }
  async function buildLabelSheet(csv) {
    await ensureFonts();
    $('paperType').value = 'label';
    $('paperSize').value = 'A4';
    $('paperOrientation').checked = false;
    $('labelWidth').value = '50';
    $('labelHeight').value = '25';
    $('labelCols').value = '2';
    $('labelRows').value = '2';
    $('labelGapH').value = '4';
    $('labelGapV').value = '4';
    $('labelQuantity').value = '1';
    $('fitLabelSize').checked = false;
    $('showCropMarks').checked = true;
    $('marginTop').value = '15';
    $('marginBottom').value = '15';
    $('marginLeft').value = '15';
    $('marginRight').value = '15';
    App.paper.changeType('label', false);
    const loaded = await loadCsvText(csv, 'labels-5rows.csv');
    const name = await addBoundField('姓名', { left: 14, top: 30, fontSize: 20, fontFamily: 'SourceHanSansCN', fontWeight: 'bold', fill: '#0f172a' });
    const code = await addBoundField('编号', { left: 14, top: 58, fontSize: 15, fontFamily: 'SourceHanSerifCN-Bold', fill: '#1d4ed8' });
    App.tools.addShape('rect');
    const accent = App.canvas.getActiveObject();
    accent.set({ left: 36, top: 74, width: 40, height: 10, fill: '#16a34a', opacity: 0.75 });
    App.history.saveState();
    const designBefore = objects().map((o) => ({ id: o.id, type: o.type }));
    App.label.enterPreview();
    await App.label.renderPreview();
    return { loaded, designBefore, pages: App.dataSource.calculateTotalPages(), previewObjects: objects().length, sheetPaper: { ...App.state.currentPaper }, sheetBaseWidth: App.state.baseWidth, sheetBaseHeight: App.state.baseHeight };
  }
  async function addBoundField(field, props) {
    App.tools.addText();
    const obj = App.canvas.getActiveObject();
    obj.set(props || {});
    obj.dataBinding = { type: 'variable', sheet: App.state.dataSource.currentSheet, field };
    obj.rawContent = '';
    App.history.saveState();
    return obj;
  }
  window.__psTest = { $, wait, ensureFonts, setPaper, loadCsvText, saveLocalDataset, loadLocalDataset, objects, templateObject, addTable, addStaticText, addImage, addBarcode, addBoundField, buildMixedDesign, buildLabelSheet };
})();
