const decodedImages = new Map<string, Promise<HTMLImageElement>>();

/** Keep decoded images alive across circle and scenery transitions. Browser-only call. */
export function decodeCircleArt(source: string): Promise<HTMLImageElement> {
  const cached = decodedImages.get(source);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      image.decode().then(() => resolve(image), reject);
    };
    image.onerror = () => reject(new Error("Artwork could not load"));
    image.src = source;
  });
  decodedImages.set(source, promise);
  promise.catch(() => decodedImages.delete(source));
  return promise;
}