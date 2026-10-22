export type TrailSprite = {
  width: number;
  height: number;
  columns: number;
  framesPerSheet: number;
  frameCount: number;
  windowed?: boolean;
  sheets: { url: string }[];
};

export function trailFrame(progress: number, count: number) {
  return Math.round(Math.max(0, Math.min(1, progress)) * Math.max(0, count - 1));
}

/** Decode only the chosen aspect ratio; late image loads always draw the latest requested frame. */
export function createTrailSprite(canvas: HTMLCanvasElement, sprite: TrailSprite) {
  const context = canvas.getContext("2d");
  let active = true;
  let current = 0;
  let drawn = -1;
  const images = sprite.sheets.map(() => new Image());
  const prepare = () => {
    const sheet = Math.floor(current / sprite.framesPerSheet);
    images.forEach((image, index) => {
      const nearby = Math.abs(index - sheet) <= 2;
      if (!sprite.windowed || nearby) {
        if (!image.getAttribute("src")) image.src = sprite.sheets[index]?.url || "";
      } else if (image.getAttribute("src")) {
        image.removeAttribute("src");
      }
    });
  };
  const draw = () => {
    if (!active || !context || drawn === current) return;
    const base = Math.floor(current);
    const image = images[Math.floor(base / sprite.framesPerSheet)];
    if (!image?.complete || !image.naturalWidth) return;
    const scale = Math.max(canvas.width / sprite.width, canvas.height / sprite.height);
    const width = sprite.width * scale, height = sprite.height * scale;
    const paint = (source: HTMLImageElement, index: number) => {
      const local = index % sprite.framesPerSheet;
      context.drawImage(source, local % sprite.columns * sprite.width, Math.floor(local / sprite.columns) * sprite.height,
        sprite.width, sprite.height, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    };
    context.globalAlpha = 1;
    paint(image, base);
    const next = Math.min(base + 1, sprite.frameCount - 1);
    const following = images[Math.floor(next / sprite.framesPerSheet)];
    if (following?.complete && following.naturalWidth && next !== base) {
      context.globalAlpha = current - base;
      paint(following, next);
      context.globalAlpha = 1;
    }
    canvas.dataset['frame'] = String(Math.round(current));
    canvas.dataset['position'] = String(current);
    drawn = current;
  };
  images.forEach((image, index) => {
    image.onload = () => { drawn = -1; draw(); };
  });
  prepare();
  return {
    update(progress: number) { current = Math.max(0, Math.min(1, progress)) * (sprite.frameCount - 1); prepare(); draw(); },
    resize(width: number, height: number) {
      canvas.width = width; canvas.height = height; drawn = -1; draw();
    },
    destroy() { active = false; images.forEach((image) => { image.onload = null; image.src = ""; }); },
  };
}