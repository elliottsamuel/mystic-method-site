import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import {
  addPriority,
  CIRCLES,
  MAX_PRIORITIES,
  parsePriorities,
  PRIORITIES_STORAGE_KEY,
  removePriority,
  type CircleDef,
  type PriorityMap,
} from "@/lib/circles";
import { track } from "@/lib/track";
import heroCircle from "@/assets/app/hero-circle.png";
import circleSelf from "@/assets/app/circle-self.png";
import circleOhana from "@/assets/app/circle-ohana.png";
import circleCollective from "@/assets/app/circle-collective.png";
import circleAfterglow from "@/assets/app/circle-afterglow.png";
import universe from "@/assets/app/kumara-universe.jpg";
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
  self: circleSelf,
  ohana: circleOhana,
  collective: circleCollective,
  afterglow: circleAfterglow,
};

interface OpenCircle {
  def: CircleDef;
  x: number;
  y: number;
}

function CirclesApp() {
  const [open, setOpen] = useState<OpenCircle | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [priorities, setPriorities] = useState<PriorityMap>({});
  const hydrated = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    track("app_viewed", {}, true);
    setPriorities(parsePriorities(window.localStorage.getItem(PRIORITIES_STORAGE_KEY)));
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

  const openCircle = (def: CircleDef, event: MouseEvent<HTMLButtonElement>) => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    track("app_circle_opened", { circle: def.id });
    setOpen({ def, x: event.clientX, y: event.clientY });
    requestAnimationFrame(() => requestAnimationFrame(() => setExpanded(true)));
  };

  const closeCircle = () => {
    setExpanded(false);
    const def = open?.def;
    closeTimer.current = setTimeout(() => {
      setOpen(null);
      if (def) triggerRefs.current[def.id]?.focus({ preventScroll: true });
    }, 700);
  };

  return (
    <main className="circles-app">
      <header className="circles-hero">
        <img className="circles-hero-circle" src={heroCircle} alt="" width={1024} height={1024} />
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
            className={`circle circle-${circle.num}`}
            aria-label={`Circle ${circle.num}: ${circle.name}. Open to learn more and add your priorities.`}
            onClick={(event) => openCircle(circle, event)}
          >
            {circle.id === "kumara" ? (
              <img src={universe} alt="" width={1536} height={1024} loading="lazy" />
            ) : (
              <img src={CIRCLE_ART[circle.id]} alt="" width={1024} height={1024} loading="lazy" />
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
          x={open.x}
          y={open.y}
          expanded={expanded}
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

function CircleDetail({
  circle,
  x,
  y,
  expanded,
  priorities,
  onAdd,
  onRemove,
  onClose,
}: {
  circle: CircleDef;
  x: number;
  y: number;
  expanded: boolean;
  priorities: string[];
  onAdd: (text: string) => void;
  onRemove: (index: number) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  const isKumara = circle.id === "kumara";
  const full = priorities.length >= MAX_PRIORITIES;

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim() || full) return;
    onAdd(draft);
    setDraft("");
  };

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label={`${circle.name} — circle ${circle.num}`}
      className={`circle-detail circle-detail-${circle.id}${isKumara ? " kumara-detail" : ""}${expanded ? " open" : ""}`}
      style={{ "--x": `${x}px`, "--y": `${y}px` } as React.CSSProperties}
    >
      {isKumara ? (
        <div className="kumara-sky" aria-hidden="true">
          <img src={universe} alt="" width={1536} height={1024} />
          <div className="kumara-stars" />
        </div>
      ) : (
        <div className="detail-craft" aria-hidden="true">
          <img className="detail-disc detail-disc-a" src={CIRCLE_ART[circle.id]} alt="" width={1024} height={1024} />
          <img className="detail-disc detail-disc-b" src={CIRCLE_ART[circle.id]} alt="" width={1024} height={1024} />
        </div>
      )}
      <button ref={closeRef} type="button" className="circle-detail-close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <div className="circle-detail-inner">
        <div className="circle-detail-num" aria-hidden="true">
          {circle.num}
        </div>
        <h2 className="circle-detail-name">{circle.name}</h2>
        <p className="circle-detail-tagline">{circle.tagline}</p>
        <p className="circle-detail-desc">{circle.description}</p>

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
    </section>
  );
}
