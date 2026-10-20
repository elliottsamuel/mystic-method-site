import { afterEach, describe, expect, it, vi } from "vitest";
import { createDictationSession, type SpeechRecognitionHandle } from "./dictation-session";

function setup() {
  const recognizers: SpeechRecognitionHandle[] = [];
  const onText = vi.fn();
  const onError = vi.fn();
  const session = createDictationSession({ initial: "", language: "en-US", onText, onError, create: () => {
    const rec: SpeechRecognitionHandle = { continuous: false, interimResults: false, lang: "", start: vi.fn(), stop: vi.fn(), abort: vi.fn(), onresult: null, onend: null, onerror: null };
    recognizers.push(rec);
    return rec;
  } });
  session.start();
  const emit = (index: number, words: string[]) => recognizers[index]?.onresult?.({ results: words.map(transcript => ({ 0: { transcript }, isFinal: false })) });
  return { session, recognizers, onText, onError, emit };
}

afterEach(() => vi.useRealTimers());
describe("dictation finalization", () => {
  it("ends a silent Safari session instead of pretending to capture indefinitely", () => {
    vi.useFakeTimers();
    const { recognizers, onError, onText } = setup();
    vi.advanceTimersByTime(15000);
    expect(onError).toHaveBeenCalledExactlyOnceWith("no-results");
    expect(recognizers[0]?.abort).toHaveBeenCalledOnce();
    recognizers[0]?.onresult?.({ results: [{ 0: { transcript: "late words" }, isFinal: false }] });
    expect(onText).not.toHaveBeenCalled();
  });
  it("keeps capturing once Safari delivers words, even beyond the startup timeout", () => {
    vi.useFakeTimers();
    const { session, emit, onText, onError } = setup();
    emit(0, ["I want"]);
    vi.advanceTimersByTime(15000);
    emit(0, ["I want to land five clients"]);
    expect(onError).not.toHaveBeenCalled();
    expect(onText).toHaveBeenLastCalledWith("I want to land five clients");
    session.abort();
  });
  it("waits for the full phrase delivered after stop before finishing", async () => {
    const { session, recognizers, emit, onText } = setup();
    emit(0, ["I"]);
    const finished = vi.fn();
    const result = session.stop().then(finished);
    await Promise.resolve();
    expect(finished).not.toHaveBeenCalled();
    emit(0, ["I want to land five clients"]);
    expect(onText).toHaveBeenLastCalledWith("I want to land five clients");
    recognizers[0]?.onend?.();
    await result;
    expect(finished).toHaveBeenCalledWith("I want to land five clients");
  });
  it("keeps listening after a natural end and ignores old session events", async () => {
    vi.useFakeTimers();
    const { session, recognizers, emit, onText } = setup();
    emit(0, ["I want"]);
    recognizers[0]?.onend?.();
    vi.advanceTimersByTime(150);
    emit(1, ["to land", "five clients"]);
    emit(0, ["stale words"]);
    expect(onText).toHaveBeenLastCalledWith("I want to land five clients");
    const stopped = session.stop();
    recognizers[1]?.onend?.();
    expect(await stopped).toBe("I want to land five clients");
  });
  it("replaces revised interim results instead of duplicating them", () => {
    const { session, emit, onText } = setup();
    emit(0, ["I want to"]);
    emit(0, ["I want to land five clients"]);
    expect(onText).toHaveBeenLastCalledWith("I want to land five clients");
    session.abort();
  });
  it("retains received words when a browser never ends after stop", async () => {
    vi.useFakeTimers();
    const { session, emit, recognizers } = setup();
    emit(0, ["my complete goal"]);
    const stopped = session.stop();
    vi.advanceTimersByTime(2500);
    expect(await stopped).toBe("my complete goal");
    expect(recognizers[0]?.abort).toHaveBeenCalledOnce();
  });
});