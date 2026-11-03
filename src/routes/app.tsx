import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import {
  addPriority,
  buildVisionSuggestions,
  CIRCLE_GUIDES,
  CIRCLES,
  isJourneyComplete,
  MAX_PRIORITIES,
  nextOpenCircle,
  parseJourneys,
  parsePriorities,
  PRIORITIES_STORAGE_KEY,
  JOURNEYS_STORAGE_KEY,
  removePriority,
  togglePick,
  type CircleDef,
  type CircleJourney,
  type JourneyMap,
  type PriorityMap,
} from "@/lib/circles";
import { track } from "@/lib/track";
import heroCircle from "@/assets/app/hero-circle.png";
import circleOhana from "@/assets/app/circle-ohana.png";
import circleCollective from "@/assets/app/circle-collective.png";
import circleAfterglow from "@/assets/app/circle-afterglow.png";
import universe from "@/assets/app/kumara-universe.jpg";
import guideRiver from "@/assets/app/guide-river.png";
import guideLake from "@/assets/app/guide-lake.png";
import meditation from "@/assets/taste-of-kumara.mp3.asset.json";
import "@/app.css";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "The Five Circles | The Mystic Method" },
      {
        name: "description",
        content:
          "Self, Ohana, Collective, Afterglow, Kumara — the five circles of a life you love. Tap each circle to explore it and add your own priorities.",
      },
      { property: "og:title", content: "The Five Circles | The Mystic Method" },
      {
        property: "og:description",
        content:
          "Self, Ohana, Collective, Afterglow, Kumara — the five circles of a life you love. Tap each circle to explore it and add your own priorities.",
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
  const [open, setOpen] = useState<OpenCircle | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [priorities, setPriorities] = useState<PriorityMap>({});
  const [journeys, setJourneys] = useState<JourneyMap>({});
  const hydrated = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    track("app_viewed", {}, true);
    setPriorities(parsePriorities(window.localStorage.getItem(PRIORITIES_STORAGE_KEY)));
    setJourneys(parseJourneys(window.localStorage.getItem(JOURNEYS_STORAGE_KEY)));
    hydrated.current = true;
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(PRIORITIES_STORAGE_KEY, JSON.stringify(priorities));
    } catch {
      /* storage unavailable — priorities stay session-only */
    }
  }, [priorities]);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(JOURNEYS_STORAGE_KEY, JSON.stringify(journeys));
    } catch {
      /* storage unavailable — journeys stay session-only */
    }
  }, [journeys]);

  const openCircle = (def: CircleDef, event: MouseEvent<HTMLButtonElement>) => {
    if (open) return;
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

  return (
    <main className={`circles-app${expanded ? " layer-expanded" : ""}`} style={{ "--layer-scale": open?.scale ?? 1 } as React.CSSProperties}>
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
            tabIndex={open ? -1 : 0}
            aria-label={`Circle ${circle.num}: ${circle.name}. Open to learn more and add your priorities.`}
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
          const count = priorities[circle.id]?.length ?? 0;
          return (
            <span key={circle.id} className={`stack-label stack-label-${circle.num}`} aria-hidden="true">
              <span className="circle-num">{circle.num}</span>
              <span className="circle-word">{circle.name}</span>
              {count > 0 && (
                <span className="circle-count">
                  {count}/{MAX_PRIORITIES}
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
          priorities={priorities[open.def.id] ?? []}
          onAdd={(text) =>
            setPriorities((map) => {
              const next = addPriority(map[open.def.id] ?? [], text);
              return next ? { ...map, [open.def.id]: next } : map;
            })
          }
          onRemove={(index) =>
            setPriorities((map) => ({
              ...map,
              [open.def.id]: removePriority(map[open.def.id] ?? [], index),
            }))
          }
          onClose={closeCircle}
        />
      )}
    </main>
  );
}

/* ---------- guided journey ---------- */

type StepId = "intro" | "wants" | "vision" | "river" | "lake" | "feeling" | "meditation" | "done";

const STEPS: StepId[] = ["intro", "wants", "vision", "river", "lake", "feeling", "meditation", "done"];
const RIVER_MAX = 3;
const LAKE_MAX = 3;

function CircleDetail({
  circle,
  expanded,
  journey,
  nextCircle,
  onSaveJourney,
  priorities,
  onAdd,
  onRemove,
  onClose,
}: {
  circle: CircleDef;
  expanded: boolean;
  journey: CircleJourney | undefined;
  nextCircle: CircleDef | null;
  onSaveJourney: (journey: CircleJourney) => void;
  priorities: string[];
  onAdd: (text: string) => void;
  onRemove: (index: number) => void;
  onClose: () => void;
}) {
  const isKumara = circle.id === "kumara";
  const guide = CIRCLE_GUIDES[circle.id] ?? CIRCLE_GUIDES["self"]!;

  const [mode, setMode] = useState<"guide" | "keepsake">(isJourneyComplete(journey) ? "keepsake" : "guide");
  const [stepIndex, setStepIndex] = useState(0);
  const [wantsPicks, setWantsPicks] = useState<string[]>([]);
  const [vision, setVision] = useState(journey?.vision ?? "");
  const [customVision, setCustomVision] = useState(false);
  const [riverPicks, setRiverPicks] = useState<string[]>([]);
  const [lakePicks, setLakePicks] = useState<string[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const step: StepId = STEPS[stepIndex] ?? "intro";
  const suggestions = buildVisionSuggestions(circle.id, wantsPicks);

  const canAdvance =
    step === "wants"
      ? wantsPicks.length > 0
      : step === "vision"
        ? vision.trim().length > 0
        : step === "river"
          ? riverPicks.length > 0
          : step === "lake"
            ? lakePicks.length > 0
            : true;

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [stepIndex, mode]);

  const saveDraft = (complete: boolean) => {
    const next: CircleJourney = {
      vision: vision.trim(),
      river: riverPicks.join(" · "),
      lake: lakePicks.join(" · "),
      completedAt: complete ? new Date().toISOString() : (journey?.completedAt ?? ""),
    };
    if (next.vision || next.river || next.lake || complete) onSaveJourney(next);
  };

  const goNext = () => {
    track("app_journey_step", { circle: circle.id, step });
    if (step === "vision" || step === "river" || step === "lake") saveDraft(false);
    if (step === "meditation") {
      saveDraft(true);
      track("app_journey_completed", { circle: circle.id });
    }
    if (stepIndex < STEPS.length - 1) setStepIndex(stepIndex + 1);
  };

  const goBack = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label={`${circle.name} — circle ${circle.num}`}
      className={`circle-detail circle-detail-${circle.id}${isKumara ? " kumara-detail" : ""}${expanded ? " open" : ""}`}
    >
      <button ref={closeRef} type="button" className="circle-detail-close" aria-label="Close" onClick={onClose}>
        ×
      </button>

      {mode === "guide" ? (
        <div className="circle-detail-inner guide-inner">
          <div className="guide-progress" aria-hidden="true">
            {STEPS.map((id, i) => (
              <span key={id} className={`guide-mark${i < stepIndex ? " done" : ""}${i === stepIndex ? " current" : ""}`} />
            ))}
          </div>

          <div className="guide-step" key={`${circle.id}-${step}`}>
            {step === "intro" && (
              <>
                <div className="circle-detail-num" aria-hidden="true">
                  {circle.num}
                </div>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  Circle {circle.num} is dedicated to {circle.name}.
                </h2>
                <p className="guide-body">{guide.subhead}</p>
              </>
            )}

            {step === "wants" && (
              <>
                <p className="guide-kicker">start here</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {guide.wantsPrompt}
                </h2>
                <div className="guide-pill-groups">
                  {guide.wants.map((group) => (
                    <div className="guide-pill-group" key={group.category ?? "all"}>
                      {group.category && <p className="guide-pill-category">{group.category}</p>}
                      <div className="guide-pills" role="group" aria-label={group.category ?? guide.wantsPrompt}>
                        {group.options.map((option) => (
                          <Pill
                            key={option}
                            label={option}
                            selected={wantsPicks.includes(option)}
                            onToggle={() =>
                              setWantsPicks((list) => togglePick(list, option, guide.wantsMax) ?? list)
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="guide-hint">pick up to {guide.wantsMax}</p>
              </>
            )}

            {step === "vision" && (
              <>
                <p className="guide-kicker">the vision</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  Now let's turn that into a vision.
                </h2>
                {!customVision ? (
                  <>
                    <div className="guide-visions" role="group" aria-label="Vision suggestions">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          className={`guide-vision-card${vision === suggestion ? " selected" : ""}`}
                          onClick={() => setVision(suggestion)}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                    <button type="button" className="guide-skip" onClick={() => setCustomVision(true)}>
                      write it my way
                    </button>
                  </>
                ) : (
                  <textarea
                    className="guide-input"
                    value={vision}
                    maxLength={280}
                    rows={3}
                    placeholder="One sentence that declares what you want…"
                    aria-label={`Your ${circle.name} vision`}
                    onChange={(event) => setVision(event.target.value)}
                  />
                )}
              </>
            )}

            {step === "river" && (
              <>
                <img className="guide-scene guide-scene-river" src={guideRiver} alt="" width={1536} height={640} loading="lazy" />
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {guide.riverPrompt}
                </h2>
                <div className="guide-pills" role="group" aria-label="What it looks like">
                  {guide.riverOptions.map((option) => (
                    <Pill
                      key={option}
                      label={option}
                      selected={riverPicks.includes(option)}
                      onToggle={() => setRiverPicks((list) => togglePick(list, option, RIVER_MAX) ?? list)}
                    />
                  ))}
                </div>
                <p className="guide-hint">pick up to {RIVER_MAX}</p>
              </>
            )}

            {step === "lake" && (
              <>
                <img className="guide-scene guide-scene-lake" src={guideLake} alt="" width={1024} height={768} loading="lazy" />
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {guide.lakePrompt}
                </h2>
                <div className="guide-pills" role="group" aria-label="How it feels">
                  {guide.lakeOptions.map((option) => (
                    <Pill
                      key={option}
                      label={option}
                      selected={lakePicks.includes(option)}
                      onToggle={() => setLakePicks((list) => togglePick(list, option, LAKE_MAX) ?? list)}
                    />
                  ))}
                </div>
                <p className="guide-hint">pick up to {LAKE_MAX}</p>
              </>
            )}

            {step === "feeling" && (
              <>
                <p className="guide-kicker">the secret</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  What you really want is the feeling.
                </h2>
                <p className="guide-body">
                  The vision and the river just point at the lake. The Mystic Method is the practice of embodying
                  that feeling <strong>today</strong> — so nothing outside of you needs to change for you to feel
                  complete.
                </p>
              </>
            )}

            {step === "meditation" && (
              <>
                <p className="guide-kicker">a taste of kumara</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  So let's not wait.
                </h2>
                <p className="guide-body">
                  A short guided meditation to help you feel more of what you want to feel — right now.
                </p>
                <audio
                  className="guide-audio"
                  controls
                  preload="none"
                  src={meditation.url}
                  aria-label="A Taste of Kumara — guided meditation"
                />
              </>
            )}

            {step === "done" && (
              <>
                <p className="guide-kicker">beautiful</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  Your {circle.name} circle is alive.
                </h2>
                <p className="guide-body">
                  {nextCircle
                    ? `Now close this circle and find your way to circle ${nextCircle.num} — ${nextCircle.name}.`
                    : "You've touched all five circles. Come back whenever you want to feel it again."}
                </p>
              </>
            )}
          </div>

          <div className="guide-nav">
            {stepIndex > 0 && step !== "done" ? (
              <button type="button" className="guide-back" onClick={goBack}>
                Back
              </button>
            ) : (
              <span />
            )}
            {step === "done" ? (
              <button type="button" className="guide-next" onClick={onClose}>
                Close this circle
              </button>
            ) : (
              <button type="button" className="guide-next" onClick={goNext} disabled={!canAdvance}>
                {step === "intro" ? "Begin" : step === "meditation" ? "Continue" : "Next"}
              </button>
            )}
          </div>
          {!canAdvance && step !== "intro" && (
            <button type="button" className="guide-skip" onClick={goNext}>
              skip for now
            </button>
          )}
        </div>
      ) : (
        <Keepsake
          circle={circle}
          journey={journey}
          priorities={priorities}
          onAdd={onAdd}
          onRemove={onRemove}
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

function Pill({ label, selected, onToggle }: { label: string; selected: boolean; onToggle: () => void }) {
  return (
    <button type="button" className={`guide-pill${selected ? " selected" : ""}`} aria-pressed={selected} onClick={onToggle}>
      {label}
    </button>
  );
}

function Keepsake({
  circle,
  journey,
  priorities,
  onAdd,
  onRemove,
  onReplay,
}: {
  circle: CircleDef;
  journey: CircleJourney | undefined;
  priorities: string[];
  onAdd: (text: string) => void;
  onRemove: (index: number) => void;
  onReplay: () => void;
}) {
  const [draft, setDraft] = useState("");
  const full = priorities.length >= MAX_PRIORITIES;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim() || full) return;
    onAdd(draft);
    setDraft("");
  };

  return (
    <div className="circle-detail-inner">
      <div className="circle-detail-num" aria-hidden="true">
        {circle.num}
      </div>
      <h2 className="circle-detail-name">{circle.name}</h2>
      <p className="circle-detail-tagline">{circle.tagline}</p>

      {journey && (journey.vision || journey.river || journey.lake) && (
        <div className="keepsake">
          {journey.vision && (
            <p className="keepsake-line">
              <span className="keepsake-label">the vision</span>
              {journey.vision}
            </p>
          )}
          {journey.river && (
            <p className="keepsake-line">
              <span className="keepsake-label">the river</span>
              {journey.river}
            </p>
          )}
          {journey.lake && (
            <p className="keepsake-line">
              <span className="keepsake-label">the lake</span>
              {journey.lake}
            </p>
          )}
          <button type="button" className="guide-skip keepsake-replay" onClick={onReplay}>
            take the journey again
          </button>
        </div>
      )}

      <div className="priorities">
        <h3 className="priorities-title">Your {circle.name} priorities</h3>
        {priorities.length > 0 ? (
          <ul className="priorities-list">
            {priorities.map((item, index) => (
              <li className="priorities-item" key={`${item}-${index}`}>
                <span>{item}</span>
                <button
                  type="button"
                  className="priorities-remove"
                  aria-label={`Remove priority: ${item}`}
                  onClick={() => onRemove(index)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="priorities-empty">Nothing here yet — what matters most in this circle?</p>
        )}
        <form className="priorities-form" onSubmit={submit}>
          <input
            className="priorities-input"
            type="text"
            value={draft}
            maxLength={80}
            placeholder={full ? "This circle is full" : "Add a priority…"}
            aria-label={`Add a ${circle.name} priority`}
            disabled={full}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button className="priorities-add" type="submit" disabled={full || !draft.trim()}>
            Add
          </button>
        </form>
        <p className="priorities-hint">
          {priorities.length}/{MAX_PRIORITIES} priorities
        </p>
      </div>
    </div>
  );
}
