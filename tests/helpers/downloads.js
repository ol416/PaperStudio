async function readDownload(download) {
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks);
}

async function waitForDownloads(page, action, count = 1, timeout = 20000) {
  const before = page._downloads.length;
  await action();
  const deadline = Date.now() + timeout;
  while (page._downloads.length < before + count) {
    if (Date.now() > deadline) throw new Error(`Timed out waiting for ${count} download(s); got ${page._downloads.length - before}`);
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  return page._downloads.slice(before, before + count);
}

function parsePng(buffer) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(signature)) throw new Error('Not a PNG file');
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), bytes: buffer.length };
}

function parsePdf(buffer) {
  const text = buffer.toString('latin1');
  const pages = (text.match(/\/Type\s*\/Page\b/g) || []).length;
  const boxes = [...text.matchAll(/\/MediaBox\s*\[([^\]]+)\]/g)].map((match) => {
    const nums = match[1].trim().split(/\s+/).map(Number);
    return { width: nums[2] - nums[0], height: nums[3] - nums[1], x: nums[0], y: nums[1] };
  });
  return { pages, boxes, bytes: buffer.length, header: text.slice(0, 8) };
}

function parseSvgRoot(svgText) {
  const match = svgText.match(/<svg\b([^>]*)>/i);
  if (!match) throw new Error('Missing <svg> root');
  const attrs = {};
  for (const item of match[1].matchAll(/([a-zA-Z:_-]+)="([^"]*)"/g)) attrs[item[1]] = item[2];
  const viewBox = (attrs.viewBox || attrs.viewbox || '').trim().split(/[\s,]+/).map(Number);
  return { attrs, viewBox, width: attrs.width, height: attrs.height };
}

module.exports = { readDownload, waitForDownloads, parsePng, parsePdf, parseSvgRoot };
