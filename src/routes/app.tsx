import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import {
  addListItem,
  buildReflection,
  buildReflectPrompt,
  CIRCLE_GUIDES,
  CIRCLES,
  CURRENTS_EXPLAINER,
  isJourneyComplete,
  joinFeelings,
  JOURNEYS_STORAGE_KEY,
  LAKE_FEELINGS,
  MAX_BLOCKS,
  MAX_CURRENTS,
  MAX_DROPS,
  MAX_FEELINGS,
  MAX_LAKE_FEELINGS,
  nextOpenCircle,
  parseJourneys,
  removeCurrent,
  removeListItem,
  RIVER_EXPLAINER,
  setCurrent,
  toggleFeeling,
  updateCurrent,
  type CircleDef,
  type CircleGuide,
  type CircleJourney,
  type Current,
  type JourneyMap,
} from "@/lib/circles";
import { track } from "@/lib/track";
import { Button } from "@/components/ui/button";
import { CircleLake } from "@/components/circle-lake";
import { decodeCircleArt } from "@/lib/circle-art";
import heroCircle from "@/assets/app/hero-circle.png";
import circleOhana from "@/assets/app/circle-ohana.png";
import circleCollective from "@/assets/app/circle-collective.png";
import circleAfterglow from "@/assets/app/circle-afterglow.png";
import universe from "@/assets/app/kumara-universe.jpg";
import guideRiver from "@/assets/app/guide-river-full.jpg";
import lakeScene from "@/assets/app/lake-scene.jpg";
import "@/app.css";

export const Route = createFileRoute("/app")({
  head: () => ({
    links: [heroCircle, circleOhana, circleCollective, circleAfterglow, universe, lakeScene, guideRiver].map((href) => ({ rel: "preload", as: "image", href })),
    meta: [
      { title: "The Five Circles | The Mystic Method" },
      {
        name: "description",
        content:
          "Self, Ohana, Collective, Afterglow, Kumara — the five circles of a life you love. Tap each circle to explore it and add your own currents.",
      },
      { property: "og:title", content: "The Five Circles | The Mystic Method" },
      {
        property: "og:description",
        content:
          "Self, Ohana, Collective, Afterglow, Kumara — the five circles of a life you love. Tap each circle to explore it and add your own currents.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CirclesApp,
});

const CIRCLE_ART: Record<string, string> = {
  self: heroCircle,
  ohana: circleOhana,
  collective: circleCollective,
  afterglow: circleAfterglow,
};

interface OpenCircle {
  def: CircleDef;
  scale: number;
}

function CirclesApp() {
  const [artReady, setArtReady] = useState(false);
  const [artError, setArtError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [open, setOpen] = useState<OpenCircle | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [journeys, setJourneys] = useState<JourneyMap>({});
  const hydrated = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    let active = true;
    setArtError(false);
    Promise.all([
      ...[heroCircle, circleOhana, circleCollective, circleAfterglow, universe, lakeScene, guideRiver].map(decodeCircleArt),
      document.fonts.ready,
    ]).then(() => { if (active) setArtReady(true); }).catch(() => { if (active) setArtError(true); });
    return () => { active = false; };
  }, [loadAttempt]);

  useEffect(() => {
    track("app_viewed", {}, true);
    setJourneys(parseJourneys(window.localStorage.getItem(JOURNEYS_STORAGE_KEY)));
    hydrated.current = true;
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(JOURNEYS_STORAGE_KEY, JSON.stringify(journeys));
    } catch {
      /* storage unavailable — journeys stay session-only */
    }
  }, [journeys]);

  const openCircle = (def: CircleDef, event: MouseEvent<HTMLButtonElement>) => {
    if (open || !artReady) return;
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    track("app_circle_opened", { circle: def.id });
    const bounds = event.currentTarget.getBoundingClientRect();
    const scale = Math.max(1.15, Math.hypot(window.innerWidth, window.innerHeight) * 1.35 / bounds.width);
    setOpen({ def, scale });
    requestAnimationFrame(() => requestAnimationFrame(() => setExpanded(true)));
  };

  const closeCircle = () => {
    setExpanded(false);
    const def = open?.def;
    closeTimer.current = setTimeout(() => {
      setOpen(null);
      if (def) triggerRefs.current[def.id]?.focus({ preventScroll: true });
    }, 950);
  };

  /** Seamless handoff: the current layer recedes, then the next circle expands in. */
  const advanceToCircle = (def: CircleDef) => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    track("app_circle_advanced", { circle: def.id });
    setExpanded(false);
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      const bounds = triggerRefs.current[def.id]?.getBoundingClientRect();
      const scale = bounds
        ? Math.max(1.15, (Math.hypot(window.innerWidth, window.innerHeight) * 1.35) / bounds.width)
        : 8;
      setOpen({ def, scale });
      requestAnimationFrame(() => requestAnimationFrame(() => setExpanded(true)));
    }, 500);
  };

  return (
    <main aria-busy={!artReady} className={`circles-app${expanded ? " layer-expanded" : ""}${artReady ? " art-ready" : " art-loading"}`} style={{ "--layer-scale": open?.scale ?? 1 } as React.CSSProperties}>
      {!artReady && <div className="circles-loading" role="status">
        <span className="circles-loading-name">The Mystic Method</span>
        {artError ? <Button variant="ghost" className="guide-next" onClick={() => setLoadAttempt((n) => n + 1)}>Try again</Button> : <span className="circles-loading-spinner" aria-label="Loading artwork" />}
      </div>}
      <header className="circles-hero">
        <h1 className="circles-title">
          <span>The</span>
          <span>Mystic</span>
          <span>Method</span>
        </h1>
      </header>

      <div className="circles-stack">
        {CIRCLES.map((circle) => (
          <button
            key={circle.id}
            type="button"
            ref={(el) => {
              triggerRefs.current[circle.id] = el;
            }}
            className={`circle circle-${circle.num}${open?.def.id === circle.id ? " selected-layer" : ""}${open && open.def.id !== circle.id ? (circle.num < open.def.num ? " departing-inner" : " departing-outer") : ""}`}
            tabIndex={open || !artReady ? -1 : 0}
            disabled={!artReady}
            aria-label={`Circle ${circle.num}: ${circle.name}. Open to explore it.`}
            onClick={(event) => openCircle(circle, event)}
          >
            {circle.id === "kumara" ? (
              <img src={universe} alt="" width={1536} height={1024} />
            ) : (
              <img src={circle.id === "self" ? heroCircle : CIRCLE_ART[circle.id]} alt="" width={1024} height={1024} />
            )}
          </button>
        ))}
        {CIRCLES.map((circle) => {
          const count = journeys[circle.id]?.currents.length ?? 0;
          return (
            <span key={circle.id} className={`stack-label stack-label-${circle.num}`} aria-hidden="true">
              <span className="circle-num">{circle.num}</span>
              <span className="circle-word">{circle.name}</span>
              {count > 0 && (
                <span className="circle-count">
                  {count}/{MAX_CURRENTS}
                </span>
              )}
            </span>
          );
        })}
        <p className="circles-sub">the five circles</p>
      </div>

      {open && (
        <CircleDetail
          key={open.def.id}
          circle={open.def}
          expanded={expanded}
          journey={journeys[open.def.id]}
          nextCircle={nextOpenCircle(journeys, open.def.id)}
          onSaveJourney={(journey) => setJourneys((map) => ({ ...map, [open.def.id]: journey }))}
          onClose={closeCircle}
          onAdvance={advanceToCircle}
        />
      )}
    </main>
  );
}

/* ---------- guided journey ---------- */

type StepId = "feel" | "lake" | "reflect" | "river" | "done";

const STEPS: StepId[] = ["feel", "lake", "reflect", "river", "done"];

function CircleDetail({
  circle,
  expanded,
  journey,
  nextCircle,
  onSaveJourney,
  onClose,
  onAdvance,
}: {
  circle: CircleDef;
  expanded: boolean;
  journey: CircleJourney | undefined;
  nextCircle: CircleDef | null;
  onSaveJourney: (journey: CircleJourney) => void;
  onClose: () => void;
  onAdvance: (def: CircleDef) => void;
}) {
  const isKumara = circle.id === "kumara";
  const guide = CIRCLE_GUIDES[circle.id] ?? Object.values(CIRCLE_GUIDES)[0];

  const [mode, setMode] = useState<"guide" | "keepsake">(isJourneyComplete(journey) ? "keepsake" : "guide");
  const [stepIndex, setStepIndex] = useState(0);
  const [feelings, setFeelings] = useState<string[]>(journey?.feelings ?? []);
  const [lakeFeelings, setLakeFeelings] = useState<string[]>([]);
  const [lake, setLake] = useState(journey?.lake ?? "");
  const [currents, setCurrents] = useState<Current[]>(journey?.currents ?? []);
  const [currentView, setCurrentView] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const step: StepId = STEPS[stepIndex] ?? "feel";
  const canAdvance = step === "feel" ? feelings.length > 0 : step === "reflect" ? lakeFeelings.length > 0 : true;
  const lakeVisible = mode === "guide" && (step === "lake" || step === "reflect");
  const riverVisible = mode === "guide" && step === "river";

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    contentRef.current?.parentElement?.scrollTo({ top: 0, left: 0, behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true });
  }, [stepIndex, mode]);

  const saveDraft = (complete: boolean) => {
    const next: CircleJourney = {
      feelings,
      lake: lake.trim(),
      currents: currents.filter((item) => item && item.text.trim().length > 0),
      completedAt: complete ? new Date().toISOString() : (journey?.completedAt ?? ""),
    };
    if (next.lake || next.feelings.length > 0 || next.currents.length > 0 || complete) onSaveJourney(next);
  };

  const goNext = () => {
    track("app_journey_step", { circle: circle.id, step });
    if (step === "feel") {
      const reflection = buildReflection(circle.id, feelings);
      setLake(reflection);
      const next: CircleJourney = {
        feelings,
        lake: reflection,
        currents,
        completedAt: journey?.completedAt ?? "",
      };
      onSaveJourney(next);
    }
    if (step === "reflect") {
      saveDraft(false);
    }
    if (step === "river") {
      saveDraft(true);
      track("app_journey_completed", { circle: circle.id });
    }
    if (stepIndex < STEPS.length - 1) setStepIndex(stepIndex + 1);
  };

  const goBack = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  if (!guide) return null;

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label={`${circle.name} — circle ${circle.num}`}
      className={`circle-detail circle-detail-${circle.id}${isKumara ? " kumara-detail" : ""}${expanded ? " open" : ""}${lakeVisible ? " lake-active" : ""}${riverVisible ? " river-active" : ""}`}
    >
      {lakeVisible && <CircleLake />}
      {riverVisible && <img className="guide-river-bg" src={guideRiver} alt="" aria-hidden="true" />}
      <button ref={closeRef} type="button" className="circle-detail-close" aria-label="Close" onClick={onClose}>
        ×
      </button>

      {mode === "guide" ? (
        <div ref={contentRef} className={`circle-detail-inner guide-inner${step === "feel" ? " guide-feeling-opening" : ""}${step === "river" ? " guide-river-view" : ""}`}>
          <div className="guide-progress" aria-hidden="true">
            {STEPS.map((id, i) => (
              <span key={id} className={`guide-mark${i < stepIndex ? " done" : ""}${i === stepIndex ? " current" : ""}`} />
            ))}
          </div>

          <div className="guide-step" key={`${circle.id}-${step}`}>
            {step === "feel" && (
              <>
                <div className="circle-detail-num" aria-hidden="true">
                  {circle.num}
                </div>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {guide.headline}
                </h2>
                <p className="guide-feel-question">
                  Select up to <strong className="feel-emphasis">5</strong> {guide.feelQuestion}
                </p>
                <div className="feel-categories">
                  {guide.categories.map((category, categoryIndex) => (
                    <div className="feel-category" key={category.label}>
                      <h3 className="feel-category-label" id={`category-${circle.id}-${categoryIndex}`}>{category.label}</h3>
                      <div className="feel-pills" role="group" aria-labelledby={`category-${circle.id}-${categoryIndex}`}>
                        {category.options.map((option) => {
                          const selected = feelings.includes(option);
                          const full = feelings.length >= MAX_FEELINGS;
                          return (
                            <Button
                              variant="ghost"
                              key={option}
                              type="button"
                              className={`feel-pill feel-tone-${categoryIndex}${selected ? " selected" : ""}`}
                              aria-pressed={selected}
                              disabled={!selected && full}
                              onClick={() => setFeelings((list) => toggleFeeling(list, option) ?? list)}
                            >
                              {option}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="feel-selection-count" aria-live="polite">{feelings.length}/{MAX_FEELINGS} selected</p>
              </>
            )}

            {step === "lake" && (
              <>
                <h2 className="guide-title lake-title" ref={headingRef} tabIndex={-1}>
                  Welcome to The Lake.
                </h2>
                <p className="lake-copy">The Lake represents how you want this area of your life to feel.</p>
              </>
            )}

            {step === "reflect" && (
              <>
                <p className="lake-eyebrow">The Lake · {circle.name}</p>
                <h2 className="guide-title guide-reflection" ref={headingRef} tabIndex={-1}>
                  {lake}
                </h2>
                <p className="lake-copy lake-reflection-copy">{buildReflectPrompt(circle.id, feelings)}</p>
                <div className="feel-pills lake-feelings" role="group" aria-label={`How it would feel — select up to ${MAX_LAKE_FEELINGS}`}>
                  {LAKE_FEELINGS.map((option) => {
                    const selected = lakeFeelings.includes(option);
                    const full = lakeFeelings.length >= MAX_LAKE_FEELINGS;
                    return (
                      <Button
                        variant="ghost"
                        key={option}
                        type="button"
                        className={`feel-pill feel-tone-1${selected ? " selected" : ""}`}
                        aria-pressed={selected}
                        disabled={!selected && full}
                        onClick={() => setLakeFeelings((list) => toggleFeeling(list, option, MAX_LAKE_FEELINGS) ?? list)}
                      >
                        {option}
                      </Button>
                    );
                  })}
                </div>
                <p className="feel-selection-count" aria-live="polite">
                  {lakeFeelings.length}/{MAX_LAKE_FEELINGS} selected
                </p>
              </>
            )}

            {step === "river" && (
              <>
                <p className="lake-eyebrow">The River · {circle.name}</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {RIVER_EXPLAINER}
                </h2>
                <p className="river-copy">
                  In order to feel more {joinFeelings(feelings)} in your life, what do you believe needs to happen? Add up to 5 goals—or just start with one.
                </p>
                <p className="river-currents-note">{CURRENTS_EXPLAINER}</p>
                <CurrentsSlots
                  circle={circle}
                  guide={guide}
                  currents={currents}
                  onSet={(index, text) => setCurrents((list) => setCurrent(list, index, text) ?? list)}
                  onRemove={(index) => setCurrents((list) => removeCurrent(list, index))}
                />
              </>
            )}

            {step === "done" && (
              <>
                <p className="guide-kicker">beautiful</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {guide.completionLine}
                </h2>
                <p className="guide-done-reflection">
                  You want to feel more {joinFeelings(feelings)}
                  {lakeFeelings.length > 0 ? `—and today, that already feels ${joinFeelings(lakeFeelings)}` : ""}.
                </p>
              </>
            )}
          </div>

          <div className="guide-nav">
            {stepIndex > 0 && step !== "done" ? (
              <Button variant="ghost" type="button" className="guide-back" onClick={goBack}>
                Back
              </Button>
            ) : (
              <span />
            )}
            {step === "done" ? (
              nextCircle ? (
                <Button variant="ghost" type="button" className="guide-next" onClick={() => onAdvance(nextCircle)}>
                  Move on to circle {nextCircle.num}
                </Button>
              ) : (
                <Button variant="ghost" type="button" className="guide-next" onClick={onClose}>
                  Close this circle
                </Button>
              )
            ) : (
              <Button variant="ghost" type="button" className="guide-next" onClick={goNext} disabled={!canAdvance}>
                Continue
              </Button>
            )}
          </div>
          {step === "river" && currents.length === 0 && (
            <button type="button" className="guide-skip" onClick={goNext}>
              skip for now
            </button>
          )}
        </div>
      ) : currentView !== null && journey?.currents[currentView] ? (
        <CurrentView
          circle={circle}
          index={currentView}
          current={journey.currents[currentView]}
          feelings={journey.feelings}
          lake={journey.lake}
          onUpdate={(patch) =>
            onSaveJourney({ ...journey, currents: updateCurrent(journey.currents, currentView, patch) })
          }
          onBack={() => setCurrentView(null)}
        />
      ) : (
        <Keepsake
          circle={circle}
          journey={journey}
          onSaveJourney={onSaveJourney}
          onOpenCurrent={(index) => setCurrentView(index)}
          onReplay={() => {
            track("app_journey_replayed", { circle: circle.id });
            setStepIndex(0);
            setMode("guide");
          }}
        />
      )}
    </section>
  );
}

function CurrentsSlots({
  circle,
  guide,
  currents,
  onSet,
  onRemove,
  onOpenFilled,
}: {
  circle: CircleDef;
  guide: CircleGuide;
  currents: Current[];
  onSet: (index: number, text: string) => void;
  onRemove: (index: number) => void;
  /** When provided, tapping an already-defined current opens it instead of the editor. */
  onOpenFilled?: (index: number) => void;
}) {
  const [openSlot, setOpenSlot] = useState<number | null>(null);
  const [draft, setDraft] = useState("");

  const openEditor = (index: number) => {
    const existing = currents[index]?.text ?? "";
    if (existing && onOpenFilled) {
      onOpenFilled(index);
      return;
    }
    setDraft(existing);
    setOpenSlot(index);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (openSlot === null || !draft.trim()) return;
    onSet(openSlot, draft);
    setOpenSlot(null);
    setDraft("");
  };

  return (
    <div className="currents">
      <ul className="currents-list">
        {Array.from({ length: MAX_CURRENTS }, (_, index) => {
          const value = currents[index]?.text ?? "";
          return (
            <li key={index}>
              <button
                type="button"
                className={`current-slot${value ? " filled" : ""}`}
                aria-label={value ? `Current ${index + 1}: ${value}. Tap to explore it.` : `Current ${index + 1}. Tap to select.`}
                onClick={() => openEditor(index)}
              >
                <span className="current-slot-label">Current {index + 1}</span>
                <span className="current-slot-value">{value || "tap to select"}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {openSlot !== null &&
        typeof document !== "undefined" &&
        createPortal(
        <div className="current-sheet" role="dialog" aria-modal="true" aria-label={`Current ${openSlot + 1} for ${circle.name}`}>
          <div className="current-sheet-card">
            <button type="button" className="current-sheet-close" aria-label="Close" onClick={() => setOpenSlot(null)}>
              ×
            </button>
            <h3 className="current-sheet-title">Current {openSlot + 1}</h3>
            <p className="current-sheet-sub">Pick one, or write your own.</p>
            <div className="current-suggestions" role="group" aria-label="Suggested goals">
              {guide.goalSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className={`feel-pill feel-tone-0${draft === suggestion ? " selected" : ""}`}
                  aria-pressed={draft === suggestion}
                  onClick={() => setDraft(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <form className="current-sheet-form" onSubmit={submit}>
              <input
                className="priorities-input"
                type="text"
                value={draft}
                maxLength={120}
                placeholder="Or write your own…"
                aria-label={`Current ${openSlot + 1} goal`}
                onChange={(event) => setDraft(event.target.value)}
              />
              <div className="current-sheet-actions">
                {currents[openSlot] ? (
                  <button
                    type="button"
                    className="guide-skip"
                    onClick={() => {
                      onRemove(openSlot);
                      setOpenSlot(null);
                      setDraft("");
                    }}
                  >
                    remove
                  </button>
                ) : (
                  <span />
                )}
                <Button variant="ghost" className="guide-next" type="submit" disabled={!draft.trim()}>
                  {currents[openSlot] ? "Update" : "Add current"}
                </Button>
              </div>
            </form>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

function Keepsake({
  circle,
  journey,
  onSaveJourney,
  onReplay,
}: {
  circle: CircleDef;
  journey: CircleJourney | undefined;
  onSaveJourney: (journey: CircleJourney) => void;
  onReplay: () => void;
}) {
  const currents = journey?.currents ?? [];

  const update = (patch: Partial<CircleJourney>) => {
    onSaveJourney({
      feelings: journey?.feelings ?? [],
      lake: journey?.lake ?? "",
      currents,
      completedAt: journey?.completedAt ?? "",
      ...patch,
    });
  };

  return (
    <div className="circle-detail-inner">
      <div className="circle-detail-num" aria-hidden="true">
        {circle.num}
      </div>
      <h2 className="circle-detail-name">{circle.name}</h2>
      <p className="circle-detail-tagline">{circle.tagline}</p>

      {journey?.lake && (
        <div className="keepsake">
          <p className="keepsake-line">
            <span className="keepsake-label">The Lake</span>
            {journey.lake}
          </p>
          <button type="button" className="guide-skip keepsake-replay" onClick={onReplay}>
            take the journey again
          </button>
        </div>
      )}

      <CurrentsSlots
        circle={circle}
        guide={CIRCLE_GUIDES[circle.id] ?? CIRCLE_GUIDES["self"]!}
        currents={currents}
        onSet={(index, text) => {
          const next = setCurrent(currents, index, text);
          if (next) update({ currents: next.filter((item) => item.trim().length > 0) });
        }}
        onRemove={(index) => update({ currents: removeCurrent(currents, index) })}
      />
    </div>
  );
}
