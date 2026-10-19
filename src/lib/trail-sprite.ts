export type TrailSprite = {
  width: number;
  height: number;
  columns: number;
  framesPerSheet: number;
  frameCount: number;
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
  const draw = () => {
    if (!active || !context || drawn === current) return;
    const image = images[Math.floor(current / sprite.framesPerSheet)];
    if (!image?.complete || !image.naturalWidth) return;
    const local = current % sprite.framesPerSheet;
    const scale = Math.max(canvas.width / sprite.width, canvas.height / sprite.height);
    const width = sprite.width * scale, height = sprite.height * scale;
    context.drawImage(image, local % sprite.columns * sprite.width, Math.floor(local / sprite.columns) * sprite.height,
      sprite.width, sprite.height, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    canvas.dataset['frame'] = String(current);
    drawn = current;
  };
  images.forEach((image, index) => {
    image.onload = draw;
    image.src = sprite.sheets[index]?.url || "";
  });
  return {
    update(progress: number) { current = trailFrame(progress, sprite.frameCount); draw(); },
    resize(width: number, height: number) {
      canvas.width = width; canvas.height = height; drawn = -1; draw();
    },
    destroy() { active = false; images.forEach((image) => { image.onload = null; image.src = ""; }); },
  };
}