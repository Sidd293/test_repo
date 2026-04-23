class DrawingCanvas {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.tool = 'pencil';
    this.color = '#000000';
    this.pencilSize = 2;
    this.eraserSize = 16;
    this.drawing = false;
    this.undoStack = [];
    this.redoStack = [];
    this._setupCanvas();
    this._bindEvents();
  }

  _setupCanvas() {
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.undoStack.push(this.canvas.toDataURL());
  }

  _bindEvents() {
    this.canvas.addEventListener('mousedown', this._onMouseDown.bind(this));
    this.canvas.addEventListener('mousemove', this._onMouseMove.bind(this));
    this.canvas.addEventListener('mouseup', this._onEnd.bind(this));
    this.canvas.addEventListener('mouseleave', this._onEnd.bind(this));
    this.canvas.addEventListener('touchstart', this._onTouchStart.bind(this), { passive: false });
    this.canvas.addEventListener('touchmove', this._onTouchMove.bind(this), { passive: false });
    this.canvas.addEventListener('touchend', this._onEnd.bind(this));
  }

  _getPos(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  _applyToolStyle() {
    const ctx = this.ctx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (this.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = this.eraserSize;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.pencilSize;
    }
  }

  _onMouseDown(e) {
    this.drawing = true;
    const pos = this._getPos(e.clientX, e.clientY);
    this._applyToolStyle();
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);
  }

  _onMouseMove(e) {
    if (!this.drawing) return;
    const pos = this._getPos(e.clientX, e.clientY);
    this.ctx.lineTo(pos.x, pos.y);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);
  }

  _onTouchStart(e) {
    e.preventDefault();
    this.drawing = true;
    const t = e.touches[0];
    const pos = this._getPos(t.clientX, t.clientY);
    this._applyToolStyle();
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);
  }

  _onTouchMove(e) {
    e.preventDefault();
    if (!this.drawing) return;
    const t = e.touches[0];
    const pos = this._getPos(t.clientX, t.clientY);
    this.ctx.lineTo(pos.x, pos.y);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);
  }

  _onEnd() {
    if (!this.drawing) return;
    this.drawing = false;
    this.ctx.beginPath();
    this._pushUndo();
  }

  _pushUndo() {
    this.undoStack.push(this.canvas.toDataURL());
    if (this.undoStack.length > 21) this.undoStack.shift();
    this.redoStack = [];
  }

  _restoreState(dataUrl) {
    const img = new Image();
    img.onload = () => {
      this.ctx.globalCompositeOperation = 'source-over';
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.drawImage(img, 0, 0);
    };
    img.src = dataUrl;
  }

  setPencil() {
    this.tool = 'pencil';
    this.ctx.globalCompositeOperation = 'source-over';
  }

  setEraser() {
    this.tool = 'eraser';
  }

  setColor(hex) {
    this.color = hex;
    this.tool = 'pencil';
    this.ctx.globalCompositeOperation = 'source-over';
  }

  clear() {
    if (!confirm('Clear the canvas?')) return;
    this.ctx.globalCompositeOperation = 'source-over';
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this._pushUndo();
  }

  undo() {
    if (this.undoStack.length <= 1) return;
    this.redoStack.push(this.undoStack.pop());
    this._restoreState(this.undoStack[this.undoStack.length - 1]);
  }

  redo() {
    if (this.redoStack.length === 0) return;
    const state = this.redoStack.pop();
    this.undoStack.push(state);
    this._restoreState(state);
  }

  save() {
    // Composite onto white background to handle any transparent (erased) areas
    const tmp = document.createElement('canvas');
    tmp.width = this.canvas.width;
    tmp.height = this.canvas.height;
    const tc = tmp.getContext('2d');
    tc.fillStyle = '#ffffff';
    tc.fillRect(0, 0, tmp.width, tmp.height);
    tc.drawImage(this.canvas, 0, 0);
    return tmp.toDataURL('image/png');
  }

  reset() {
    this.tool = 'pencil';
    this.color = '#000000';
    this.drawing = false;
    this.undoStack = [];
    this.redoStack = [];
    this.ctx.globalCompositeOperation = 'source-over';
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.undoStack.push(this.canvas.toDataURL());
  }
}
