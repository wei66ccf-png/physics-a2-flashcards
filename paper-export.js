const PAPER_TITLE = 'data:image/png;base64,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';
const paperAssets = new URL('./', document.currentScript?.src || window.location.href);

function loadPaperLibrary() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  return new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = new URL('vendor/pdf-lib/pdf-lib.min.js',paperAssets);
    script.onload = () => window.PDFLib ? resolve(window.PDFLib) : reject(new Error('PDF library unavailable'));
    script.onerror = () => reject(new Error('PDF library could not be loaded'));
    document.head.append(script);
  });
}

async function readPaperSource(path) {
  const offline = typeof offlinePDF === 'function' ? offlinePDF(path) : null;
  const response = await fetch(offline || new URL(path,paperAssets), {signal:AbortSignal.timeout(20000)});
  if (!response.ok || response.status === 206) throw new Error('Could not load complete question PDF');
  return response.arrayBuffer();
}

async function composePracticePaper(questions, readSource, lib) {
  const {PDFDocument,StandardFonts,rgb} = lib;
  const paper = await PDFDocument.create();
  paper.setTitle('拾光 · 自编练习卷');
  const font = await paper.embedFont(StandardFonts.Helvetica);
  const title = await paper.embedPng(PAPER_TITLE);
  const pageWidth = 595.28, pageHeight = 841.89;
  const top = pageHeight - 78, bottom = 42, boxWidth = 500;
  const muted = rgb(.33,.31,.29), line = rgb(.84,.81,.76);
  const entries = questions.map((question,index) => ({question,index,parts:[]}));
  const deckGroups = new Map();
  for (const entry of entries) {
    const id = entry.question.deck.id;
    if (!deckGroups.has(id)) deckGroups.set(id,[]);
    deckGroups.get(id).push(entry);
  }
  for (const [id,group] of deckGroups) {
    const doc = await PDFDocument.load(await readSource(`assets/${id}-q-cards.pdf`));
    const pages = [], boxes = [];
    for (const entry of group) {
      const page = doc.getPage(entry.question.number - 1);
      const {width,height} = page.getSize();
      // Question 19 has several figures across source pages. This cut was placed in white space.
      const breaks = id === 11 && entry.question.number === 19 ? [0,707,height] : [0,height];
      for (let i = 0; i < breaks.length - 1; i++) {
        const h = breaks[i+1]-breaks[i];
        const scale = Math.min(boxWidth/width,(top-bottom)/h);
        entry.parts.push({index:pages.length,width:width*scale,height:h*scale});
        pages.push(page);
        boxes.push({left:0,right:width,bottom:height-breaks[i+1],top:height-breaks[i]});
      }
    }
    const embedded = await paper.embedPages(pages,boxes);
    for (const entry of group) for (const part of entry.parts) part.content = embedded[part.index];
  }

  let page, cursor;
  function newPage() {
    page = paper.addPage([pageWidth,pageHeight]);
    page.drawImage(title,{x:36,y:pageHeight-55,width:174,height:31});
    page.drawLine({start:{x:36,y:pageHeight-62},end:{x:pageWidth-36,y:pageHeight-62},thickness:.55,color:line});
    cursor = top;
  }
  for (const entry of entries) {
    for (const [partIndex,part] of entry.parts.entries()) {
      if (!page || cursor - part.height < bottom) newPage();
      const label = String(entry.index+1).padStart(2,'0')+(partIndex ? '+' : '');
      page.drawText(label,{x:32,y:cursor-12,size:9,font,color:muted});
      page.drawPage(part.content,{x:62,y:cursor-part.height,width:part.width,height:part.height});
      cursor -= part.height + 18;
    }
  }

  const pages = paper.getPages();
  pages.forEach((p,index) => {
    const footer = `${index+1} / ${pages.length}`;
    p.drawText(footer,{x:(pageWidth-font.widthOfTextAtSize(footer,9))/2,y:21,size:9,font,color:muted});
  });
  return paper.save();
}

async function downloadPracticePaper(questions) {
  const library = await loadPaperLibrary();
  const bytes = await composePracticePaper(questions,readPaperSource,library);
  const url = URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = '拾光-自编练习卷.pdf';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),60000);
}
