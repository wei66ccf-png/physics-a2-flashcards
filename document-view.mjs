import { getDocument, GlobalWorkerOptions, TextLayer } from './vendor/pdfjs/pdf.min.mjs';

const vendor = new URL('./vendor/pdfjs/', import.meta.url);
GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', vendor).href;
const documents = new Map();

async function fetchDocument(file, reload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(new URL(file, import.meta.url), {
      signal: controller.signal,
      cache: reload ? 'reload' : 'default',
    });
    if (!response.ok || response.status === 206) throw new Error('PDF download incomplete');
    const data = new Uint8Array(await response.arrayBuffer());
    if (data[0] !== 37 || data[1] !== 80 || data[2] !== 68 || data[3] !== 70 || data[4] !== 45) {
      throw new Error('Invalid PDF response');
    }
    return data;
  } finally { clearTimeout(timer); }
}

function loadDocument(file, reload = false) {
  if (!documents.has(file) || reload) {
    const promise = fetchDocument(file,reload).then(data => getDocument({
      data,
      cMapUrl: new URL('cmaps/', vendor).href,
      cMapPacked: true,
      standardFontDataUrl: new URL('standard_fonts/', vendor).href,
      useWasm: false,
      isEvalSupported: false,
    }).promise).catch(error => {
      if (documents.get(file) === promise) documents.delete(file);
      throw error;
    });
    documents.set(file,promise);
  }
  return documents.get(file);
}

class PdfCard extends HTMLElement {
  static observedAttributes = ['data-card'];

  connectedCallback() {
    this.fallback = this.querySelector('img');
    this.surface = document.createElement('div');
    this.surface.className = 'pdf-surface';
    this.surface.hidden = true;
    this.status = document.createElement('p');
    this.status.className = 'pdf-status';
    this.status.setAttribute('role','status');
    this.status.hidden = true;
    this.recovery = document.createElement('div');
    this.recovery.className = 'pdf-recovery';
    this.recovery.hidden = true;
    this.retry = document.createElement('button');
    this.retry.className = 'outline';
    this.retry.type = 'button';
    this.retry.textContent = '重试题面';
    this.retry.onclick = () => {
      this.lastDraw = '';
      this.draw(true);
    };
    this.direct = document.createElement('a');
    this.direct.target = '_blank';
    this.direct.rel = 'noopener';
    this.direct.textContent = '直接打开 PDF';
    this.recovery.append(this.retry,this.direct);
    this.append(this.surface, this.status, this.recovery);
    this.observer = new ResizeObserver(() => this.draw());
    this.observer.observe(this);
    this.draw();
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.generation = (this.generation || 0) + 1;
    this.task?.cancel();
  }

  attributeChangedCallback() {
    if (!this.surface) return;
    this.generation = (this.generation || 0) + 1;
    this.task?.cancel();
    this.surface.replaceChildren();
    this.surface.hidden = true;
    this.fallback.hidden = false;
    this.lastDraw = '';
    this.status.hidden = true;
    this.recovery.hidden = true;
    this.draw();
  }

  async draw(reload = false) {
    const card = this.dataset.card;
    const width = this.clientWidth;
    if (!width || !card) return;
    const key = card + ':' + width;
    if (key === this.lastDraw) return;
    this.lastDraw = key;
    this.recovery.hidden = true;
    if (this.surface.hidden && !this.fallback.hasAttribute('src')) {
      this.status.textContent = '正在加载题面…';
      this.status.hidden = false;
    }
    const generation = this.generation = (this.generation || 0) + 1;
    this.task?.cancel();
    const [deck, side, number] = card.split(':');
    try {
      const file = `assets/${deck}-${side}-cards.pdf`;
      this.direct.href = new URL(file, import.meta.url).href + '#page=' + number;
      const pdf = await loadDocument(file,reload);
      const page = await pdf.getPage(Number(number));
      if (generation !== this.generation) return;
      const viewport = page.getViewport({scale: width / page.getViewport({scale:1}).width});
      const pixelRatio = Math.min(Math.max(devicePixelRatio, 1.5), 3,
        Math.sqrt(14000000 / (viewport.width * viewport.height)));
      const drawing = document.createElement('canvas');
      drawing.width = Math.max(1, Math.round(viewport.width * pixelRatio));
      drawing.height = Math.max(1, Math.round(viewport.height * pixelRatio));
      drawing.setAttribute('aria-hidden', 'true');
      const task = this.task = page.render({
        canvas: drawing,
        viewport,
        transform: [pixelRatio, 0, 0, pixelRatio, 0, 0],
      });
      await task.promise;
      if (generation !== this.generation) return;

      const layer = document.createElement('div');
      layer.className = 'textLayer';
      layer.style.setProperty('--total-scale-factor', viewport.scale);
      this.surface.style.height = viewport.height + 'px';
      this.surface.replaceChildren(drawing, layer);
      this.surface.hidden = false;
      this.status.hidden = true;
      this.fallback.hidden = true;

      const text = await page.getTextContent();
      if (generation !== this.generation) return;
      // Merged pages clip their graphics. Exclude text baselines outside the card
      // so that selection does not copy adjacent questions.
      text.items = text.items.filter(item => {
        if (!item.transform) return false;
        const [x, y] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
        return x + Math.abs(item.width) * viewport.scale >= 0 && x < viewport.width &&
          y >= 0 && y <= viewport.height;
      });
      await new TextLayer({textContentSource:text, container:layer, viewport}).render();
    } catch (error) {
      if (generation !== this.generation || error.name === 'RenderingCancelledException') return;
      if (this.surface.hidden) {
        this.status.textContent = this.fallback.hasAttribute('src') ? '高清题面暂未加载，当前显示备用图片。' : '题面加载失败，可以重试或直接打开 PDF。';
        this.status.hidden = false;
        this.recovery.hidden = false;
      }
      console.warn('PDF card unavailable', error);
    }
  }
}

customElements.define('pdf-card', PdfCard);
