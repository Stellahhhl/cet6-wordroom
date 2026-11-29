const wordPattern = /^[A-Za-z][A-Za-z'-]*(?: [A-Za-z][A-Za-z'-]*)*$/;

function parseStructuredLine(raw) {
  const line = raw.trim().replace(/^\s*(?:\d+\s*[.、)）]|[-•])\s*/, '').replace(/\*\*|__/g, '');
  const match = line.match(/^([A-Za-z][A-Za-z'’-]*(?: [A-Za-z][A-Za-z'’-]*)*?)\s*(?:(\/[^/]+\/|\[[^\]]+\])\s*)?((?:(?:adj|adv|pron|prep|conj|interj|aux|det|num|vt|vi|n|v)\.\s*(?:\/\s*)?)+)\s*(.+)$/i);
  if (!match) return null;
  const [,term,ipa,part,body]=match;
  const [meaning,...extra]=body.split(/\s*(?:→|⇒|->)\s*/);
  if (!/\p{Script=Han}/u.test(meaning)) return null;
  return [term.replaceAll('’',"'"),part.trim(),meaning.trim(),ipa||'','',extra.join('；')];
}

function parsePastedWords(text) {
  return text.split(/\r?\n/).flatMap(raw=>{
    const line=raw.trim();
    if(!line)return [];
    if(raw.includes('\t')){
      const fields=raw.split('\t').map(field=>field.trim());
      return wordPattern.test(fields[0])?[fields]:[];
    }
    const structured=parseStructuredLine(line);
    if(structured)return [structured];
    const plain=line.replace(/^\d+\s*[.、)）]\s*/, '').replace(/\*\*|__/g,'');
    const words=plain.split(/[\s,，]+/);
    return words.every(word=>wordPattern.test(word))?words.map(word=>[word]):[];
  });
}

async function readWordXml(file) {
  const bytes = await file.arrayBuffer();
  const view = new DataView(bytes);
  const decoder = new TextDecoder();
  for (let end = bytes.byteLength - 22; end >= Math.max(0, bytes.byteLength - 65557); end--) {
    if (view.getUint32(end, true) !== 0x06054b50) continue;
    let entry = view.getUint32(end + 16, true);
    for (let i = 0; i < view.getUint16(end + 10, true); i++) {
      if (view.getUint32(entry, true) !== 0x02014b50) break;
      const nameLength = view.getUint16(entry + 28, true);
      const name = decoder.decode(new Uint8Array(bytes, entry + 46, nameLength));
      if (name === 'word/document.xml') {
        const local = view.getUint32(entry + 42, true);
        const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
        const data = new Uint8Array(bytes, start, view.getUint32(entry + 20, true));
        if (view.getUint16(entry + 10, true) === 0) return decoder.decode(data);
        const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Response(stream).text();
      }
      entry += 46 + nameLength + view.getUint16(entry + 30, true) + view.getUint16(entry + 32, true);
    }
    break;
  }
  throw new Error('无法读取此文件，请在 Word 中另存为 .docx 后重试。');
}

async function importWord(file) {
  const doc = new DOMParser().parseFromString(await readWordXml(file), 'application/xml');
  const nodes = (element, name) => [...element.getElementsByTagNameNS('*', name)];
  const content = element => nodes(element, 't').map(node => node.textContent).join('').trim();
  const words = [];
  for (const table of nodes(doc, 'tbl')) {
    let columns;
    for (const row of nodes(table, 'tr')) {
      const cells = [...row.children].filter(cell => cell.localName === 'tc').map(content);
      const head = cells.findIndex(cell => /^(单词|词汇|英文|word)$/i.test(cell));
      if (head >= 0) {
        columns = [head, ...[/词性|part of speech/i, /释义|中文|meaning/i, /音标|IPA/i, /助记|巧记/i, /搭配|短语|collocation|phrase/i].map(pattern => cells.findIndex(cell => pattern.test(cell)))];
      } else if (columns && wordPattern.test(cells[columns[0]] || '')) {
        words.push(columns.map(index => cells[index] || ''));
      }
    }
  }
  if (words.length) return words;
  return nodes(doc, 'p').map(content).filter(line => wordPattern.test(line) && line.split(' ').length <= 3).map(word => [word, '', '', '', '']);
}

let ocrLibrary;
function loadOcr() {
  if (!ocrLibrary) {
    ocrLibrary = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';
      const fail = () => {
        clearTimeout(timeout);
        script.remove();
        reject(new Error('识别组件加载失败，请检查网络后重新选择照片。'));
      };
      const timeout = setTimeout(fail, 20000);
      script.onload = () => {
        clearTimeout(timeout);
        if (window.Tesseract) resolve(window.Tesseract);
        else fail();
      };
      script.onerror = fail;
      document.head.append(script);
    }).catch(error => { ocrLibrary = undefined; throw error; });
  }
  return ocrLibrary;
}

function photoWords(text) {
  const words = new Map();
  const pos = /^(?:adj|adv|pron|prep|conj|interj|aux|det|num|vt|vi|n|v)\./i;
  for (const raw of text.split(/\r?\n/)) {
    const structured=parseStructuredLine(raw);
    if(structured){
      const key=structured[0].toLowerCase();
      if(!words.has(key))words.set(key,structured);
      continue;
    }
    const line = raw.trim().replace(/^[^A-Za-z]+/, '');
    const match = line.match(/^([A-Za-z][A-Za-z'-]*)\s*(.*)$/);
    if (!match) continue;
    const [, word, tail] = match;
    const phonetic = tail.match(/^(?:\[([^\]]+)\]|\/([^/]+)\/)/);
    const detail = tail.slice(phonetic?.[0].length || 0).replace(/\s*([.])\s*/g, '$1 ').trim();
    const part = detail.match(pos)?.[0] || detail.match(/(?:^|\s)((?:adj|adv|vt|vi|n|v)\.)\s/i)?.[1] || '';
    const meaning = detail.slice(part ? detail.indexOf(part) + part.length : 0)
      .replace(/(\p{Script=Han})\s+(?=\p{Script=Han})/gu,'$1').trim();
    if ((!phonetic && !part) || !/\p{Script=Han}/u.test(meaning) || words.has(word.toLowerCase())) continue;
    words.set(word.toLowerCase(), [word, part, meaning, phonetic ? '/' + (phonetic[1] || phonetic[2]) + '/' : '', '']);
  }
  return [...words.values()];
}

async function preparePhoto(file) {
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(2, 2200 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.filter = 'grayscale(1) contrast(1.28)';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    image.close();
  }
}

async function importPhoto(file, report, layout='left') {
  report('正在增强照片清晰度…', 5);
  const image = await preparePhoto(file);
  const ocr = await loadOcr();
  let pass = 0;
  const worker = await ocr.createWorker(['eng', 'chi_sim'], 1, {
    logger: ({status, progress}) => {
      if (status === 'recognizing text') report('正在识别单词与释义…', 22 + pass * 27 + progress * 27);
      else if (status === 'loading language traineddata') report('正在加载识别模型…', 8 + progress * 12);
    }
  });
  try {
    await worker.setParameters({tessedit_pageseg_mode: ocr.PSM.AUTO, preserve_interword_spaces: '1'});
    const {data} = await worker.recognize(image);
    let words = photoWords(data.text);
    let text = data.text;
    if (words.length < 5) {
      pass = 1;
      await worker.setParameters({tessedit_pageseg_mode: ocr.PSM.SPARSE_TEXT});
      const alternative = (await worker.recognize(image)).data.text;
      const candidates = photoWords(alternative);
      if (candidates.length > words.length) { words = candidates; text = alternative; }
    }
    // Vocabulary books often put headwords on a separate left-hand rail.
    // Use that rail to recover missed headwords without treating example text as entries.
    if(layout==='full')return {words,text};
    report('正在核对左侧主词条…',76);
    await worker.setParameters({tessedit_pageseg_mode: ocr.PSM.SPARSE_TEXT});
    const rail = await worker.recognize(image, {
      rectangle: {left: 0, top: 0, width: Math.max(1, Math.floor(image.width * .23)), height: image.height}
    }).then(result=>result.data.text,()=>'');
    const byTerm = new Map(words.map(word => [word[0].toLowerCase(), word]));
    const ordered = new Map();
    for (const line of rail.split(/\r?\n/)) {
      const term = line.trim().match(/^[^A-Za-z]*([a-z][a-z'-]{2,})[^A-Za-z]*$/)?.[1];
      if (!term) continue;
      const key = term.toLowerCase();
      const recognized = byTerm.get(key);
      const supported = Object.hasOwn(studyNotes, key) ||
        text.split(/\r?\n/).some(row => row.trim().startsWith(term + ' ') && /[\[\]/]|\p{Script=Han}/u.test(row));
      if (recognized || supported) ordered.set(key, recognized || [term, '', '', '', '', '']);
    }
    if (ordered.size >= 2) words = [...ordered.values(), ...words.filter(word=>!ordered.has(word[0].toLowerCase()))];
    if (!words.length) report('未能定位主词条。可在下方核对并整理识别文本。');
    return {words, text};
  } finally {
    await worker.terminate();
  }
}
