export type SpeechResult = { 0: { transcript: string }; isFinal: boolean };
export type SpeechRecognitionHandle = {
  continuous: boolean; interimResults: boolean; lang: string;
  start(): void; stop(): void; abort(): void;
  onresult: ((event: { results: ArrayLike<SpeechResult> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};

const join = (a: string, b: string) => [a.trim(), b.trim()].filter(Boolean).join(" ");

/** Keep listening across browser sessions; stop() drains final results before resolving. */
export function createDictationSession(options: {
  create: () => SpeechRecognitionHandle;
  language: string;
  initial: string;
  onText: (text: string) => void;
  onError: (error: string) => void;
}) {
  let committed = options.initial;
  let partial = "";
  let current: SpeechRecognitionHandle | null = null;
  let active = true;
  let stopping = false;
  let resolveStop: ((text: string) => void) | undefined;
  let stopPromise: Promise<string> | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let restart: ReturnType<typeof setTimeout> | undefined;
  let waitingForWords: ReturnType<typeof setTimeout> | undefined;
  const text = () => join(committed, partial).slice(0, 4000);
  const settle = () => {
    if (timeout) clearTimeout(timeout);
    if (waitingForWords) clearTimeout(waitingForWords);
    if (restart) clearTimeout(restart);
    active = false;
    current = null;
    resolveStop?.(text());
  };
  const open = () => {
    if (!active || stopping) return;
    const recognition = options.create();
    current = recognition;
    partial = "";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = options.language;
    recognition.onresult = event => {
      if (!active || current !== recognition) return;
      const parts: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result) parts.push(result[0].transcript);
      }
      partial = parts.map(part => part.trim()).filter(Boolean).join(" ");
      if (partial && waitingForWords) { clearTimeout(waitingForWords); waitingForWords = undefined; }
      options.onText(text());
    };
    recognition.onerror = event => {
      if (!active || current !== recognition) return;
      if (event.error === "no-speech") return;
      if (stopping && event.error === "aborted") { settle(); return; }
      options.onError(event.error);
      settle();
    };
    recognition.onend = () => {
      if (!active || current !== recognition) return;
      committed = text();
      partial = "";
      current = null;
      if (stopping) settle();
      else restart = setTimeout(() => {
        try { open(); } catch { options.onError("unavailable"); settle(); }
      }, 150);
    };
    recognition.start();
  };
  return {
    start: () => {
      open();
      // Some Safari sessions start without ever delivering speech or an error.
      waitingForWords = setTimeout(() => {
        if (!active || stopping) return;
        const recognition = current;
        settle();
        try { recognition?.abort(); } catch { /* already ended */ }
        options.onError("no-results");
      }, 15000);
    },
    stop: () => {
      if (stopPromise) return stopPromise;
      stopping = true;
      if (waitingForWords) clearTimeout(waitingForWords);
      if (restart) clearTimeout(restart);
      stopPromise = new Promise<string>(resolve => { resolveStop = resolve; });
      const recognition = current;
      if (!recognition || !active) settle();
      else {
        // Broken recognizers must not leave the control stuck; retain all received words.
        timeout = setTimeout(() => { settle(); try { recognition.abort(); } catch { /* already ended */ } }, 2500);
        try { recognition.stop(); } catch { settle(); }
      }
      return stopPromise;
    },
    abort: () => {
      const recognition = current;
      if (restart) clearTimeout(restart);
      settle();
      try { recognition?.abort(); } catch { /* already ended */ }
    },
  };
}