import { useEffect, useState } from 'react';
import lake from '@/assets/pmf-lake.jpg';
import office from '@/assets/pmf-river-office.jpg';
import night from '@/assets/pmf/v2-night.jpg';
import match from '@/assets/pmf/v2-rough-match.png';
import flame from '@/assets/pmf/v2-flame.png';
import energySketch from '@/assets/pmf/energy-pencil.jpg';
import lakeLoop from '@/assets/pmf/lake-loop.mp4.asset.json';
import lakeWebm from '@/assets/pmf/v2-lake-loop.webm.asset.json';
import block from '@/assets/pmf/block.typeface.json?url';
import technical from '@/assets/pmf/technical.typeface.json?url';
import stars0 from '@/assets/pmf/pmf-stars-0.jpg.asset.json';
import stars1 from '@/assets/pmf/pmf-stars-1.jpg.asset.json';
import stars2 from '@/assets/pmf/pmf-stars-2.jpg.asset.json';
import stars3 from '@/assets/pmf/pmf-stars-3.jpg.asset.json';
import stars4 from '@/assets/pmf/pmf-stars-4.jpg.asset.json';
import stars5 from '@/assets/pmf/pmf-stars-5.jpg.asset.json';
import stars6 from '@/assets/pmf/pmf-stars-6.jpg.asset.json';

const starSheets = [stars0, stars1, stars2, stars3, stars4, stars5, stars6];

export function usePmfPreload() {
  const [state, setState] = useState({ percent: 0, complete: false, video: '', error: false });
  useEffect(() => {
    const controller = new AbortController();
    const clip = document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') ? lakeLoop : lakeWebm;
    const urls = [lake, office, night, match, flame, block, technical, clip.url, ...starSheets.map(s => s.url), energySketch];
    const counts = urls.map(() => 0);
    const totals = urls.map((url) => url === clip.url ? clip.size : starSheets.find(s => s.url === url)?.size ?? 250000);
    let completed = 0;
    let blobUrl = '';
    const started = performance.now();
    const report = () => {
      const bytes = counts.reduce((a, b) => a + b, 0);
      const total = totals.reduce((a, b) => a + b, 0);
      const real = Math.min(98, Math.floor(bytes / Math.max(1, total) * 98));
      const ramp = Math.min(20, Math.floor((performance.now() - started) / 1400 * 20));
      setState(s => ({ ...s, percent: Math.max(s.percent, real, ramp) }));
    };
    const ticker = window.setInterval(() => {
      report();
      if (performance.now() - started > 3200) window.clearInterval(ticker);
    }, 60);
    const load = async (url: string, index: number) => {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error('Asset unavailable');
      const length = Number(response.headers.get('content-length'));
      if (length > 0) totals[index] = length;
      const reader = response.body?.getReader();
      const chunks: Uint8Array[] = [];
      if (reader) {
        while (true) {
          const part = await reader.read();
          if (part.done) break;
          chunks.push(part.value);
          counts[index] = (counts[index] ?? 0) + part.value.byteLength;
          totals[index] = Math.max(totals[index] ?? 0, counts[index] ?? 0);
          report();
        }
      } else {
        const bytes = new Uint8Array(await response.arrayBuffer());
        chunks.push(bytes); counts[index] = bytes.byteLength;
      }
      totals[index] = counts[index] ?? 0;
      const bytes = new Uint8Array(counts[index] ?? 0);
      let offset = 0;
      chunks.forEach(chunk => { bytes.set(chunk, offset); offset += chunk.length; });
      if (url === clip.url) blobUrl = URL.createObjectURL(new Blob([bytes], { type: clip === lakeLoop ? 'video/mp4' : 'video/webm' }));
      if (index < 5 || url === energySketch) { const image = new Image(); image.src = url; await image.decode(); }
      completed++; report();
    };
    void Promise.all([...urls.map(load), import('./pmf-v2-scene'), document.fonts.ready]).then(() => {
      if (!controller.signal.aborted && completed === urls.length) setState({ percent: 99, complete: true, video: blobUrl, error: false });
    }).catch(() => { if (!controller.signal.aborted) setState(s => ({ ...s, error: true })); });
    return () => { controller.abort(); window.clearInterval(ticker); if (blobUrl) URL.revokeObjectURL(blobUrl); };
  }, []);
  return state;
}