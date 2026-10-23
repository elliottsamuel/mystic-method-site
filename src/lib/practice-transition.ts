/** Keep the visible homepage in place until practice has mounted and its art is decoded. */
export async function enterPractice(navigate: () => Promise<unknown>) {
  const scene = document.querySelector<HTMLElement>(".ember-scene");
  const snapshot = scene?.cloneNode(true) as HTMLElement | undefined;
  const clouds = scene?.querySelector<HTMLVideoElement>(".ember-sky video");
  const cloudParent = clouds?.parentElement;
  if (snapshot) {
    snapshot.classList.add("practice-entry-snapshot");
    snapshot.setAttribute("aria-hidden", "true");
    snapshot.inert = true;
    snapshot.querySelectorAll(".ember-fire, .ember-opening, .ember-quote, .ember-white, .ember-trail, .ember-rain, .ember-agency-copy, .ember-mystical-copy, .ember-gust, .ember-cred-copy, .ember-def-badge, .ember-footer, .mystic-agency-feature, .mystic-agency-sub").forEach(node => node.remove());
    const cloudCopy = snapshot.querySelector(".ember-sky video");
    if (clouds && cloudCopy) {
      // Move the playing element itself: no poster freeze, seek or decoder restart.
      clouds.dataset["practiceHandoff"] = "true";
      cloudCopy.replaceWith(clouds);
    }
    // A clone has the computed final layout, not any in-progress selection animation.
    document.body.appendChild(snapshot);
  }
  try {
    await navigate();
    await Promise.race([
      Promise.all([document.fonts.ready, ...Array.from(document.querySelectorAll<HTMLImageElement>(".practice-world img")).map(image => image.decode().catch(() => {}))]),
      new Promise(resolve => setTimeout(resolve, 1500)),
    ]);
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    if (snapshot) {
      await snapshot.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 320,
        easing: "ease-in-out", fill: "forwards",
      }).finished;
    }
  } finally {
    if (clouds) {
      delete clouds.dataset["practiceHandoff"];
      if (document.querySelector(".practice-world")) clouds.pause();
      else cloudParent?.appendChild(clouds);
    }
    snapshot?.remove();
  }
}