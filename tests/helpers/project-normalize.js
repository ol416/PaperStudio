function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === 'object') {
    return Object.keys(value).sort().reduce((result, key) => {
      if (value[key] !== undefined) result[key] = canonicalize(value[key]);
      return result;
    }, {});
  }
  return value;
}

/** Drop volatile metadata before comparing saved and restored project files. */
function normalizeProject(snapshot) {
  const copy = JSON.parse(JSON.stringify(snapshot));
  delete copy.timestamp;
  delete copy.thumbnail;
  delete copy.draftSessionId;
  delete copy.previewData;
  // Fabric group/table 的子对象没有业务 ID；重建表格会重新生成它们，比较时只保留顶层对象 ID。
  const stripChildIds = (obj) => {
    if (!obj || !Array.isArray(obj.objects)) return;
    obj.objects.forEach((child) => {
      if (child && typeof child === 'object') {
        delete child.id;
        stripChildIds(child);
      }
    });
  };
  if (copy.canvasData && Array.isArray(copy.canvasData.objects)) {
    copy.canvasData.objects.forEach((obj) => { delete obj.__temp; stripChildIds(obj); });
  }
  if (copy.batch && copy.batch.templateData && Array.isArray(copy.batch.templateData.objects)) {
    copy.batch.templateData.objects.forEach(stripChildIds);
  }
  if (copy.batch) {
    delete copy.batch.templateRevision;
    if (Array.isArray(copy.batch.instances)) copy.batch.instances.forEach((instance) => { delete instance._baseline; });
  }
  return canonicalize(copy);
}

const OBJECT_BUSINESS_KEYS = [
  'type', 'id', 'left', 'top', 'width', 'height', 'scaleX', 'scaleY', 'angle', 'opacity', 'fill', 'stroke',
  'strokeWidth', 'strokeDashArray', 'strokeUniform', 'text', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
  'textAlign', 'lineHeight', 'charSpacing', 'underline', 'linethrough', 'src', 'cropX', 'cropY', 'visible',
  'selectable', 'evented', 'lockMovementX', 'lockMovementY', 'lockRotation', 'isTable', 'tableData', 'isBarcode',
  'barcodeConfig', 'dataBinding', 'rawContent', 'prefix', 'suffix', 'prefixRaw', 'suffixRaw', 'syncMode',
  'sharedId', 'refId', 'printBackground', 'isDynamicPageNum', 'pageConfig', 'isSerialNumber', 'serialConfig',
  'isDynamicDate', 'dateConfig', 'batchInstanceId', 'templateObjectId', 'batchLabelOrigin',
];
function pickObject(obj, depth = 0) {
  const out = {};
  OBJECT_BUSINESS_KEYS.forEach((key) => {
    if (key === 'id' && depth > 0) return;
    if (obj[key] !== undefined) out[key] = obj[key];
  });
  if (Array.isArray(obj.objects)) out.objects = obj.objects.map((child) => pickObject(child, depth + 1));
  return canonicalize(out);
}

/** Stable projection of design/business data; runtime-only Fabric fields are intentionally excluded. */
function businessView(snapshot) {
  const normalized = normalizeProject(snapshot);
  const view = {
    paperSize: normalized.paperSize,
    settings: normalized.settings,
    dataSource: normalized.dataSource || null,
    objects: (normalized.canvasData?.objects || []).map(pickObject),
  };
  if (normalized.batch) {
    view.batch = {
      formatVersion: normalized.batch.formatVersion,
      templateId: normalized.batch.templateId,
      templateData: { objects: (normalized.batch.templateData?.objects || []).map(pickObject) },
      identity: normalized.batch.identity,
      activePageIndex: normalized.batch.activePageIndex,
      instances: normalized.batch.instances,
    };
  }
  return canonicalize(view);
}

module.exports = { canonicalize, normalizeProject, businessView, pickObject };
