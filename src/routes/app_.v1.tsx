import meditationTrack from "@/assets/taste-of-kumara.mp3.asset.json";

import {
  BookOpen, Brain, Briefcase, ChevronDown, Circle as CircleIcon, CircleHelp, Cloud, Compass, Dumbbell,
  Expand, Flame, Gem, Gift, Globe, HandHeart, Heart, HeartHandshake, Leaf, Moon, Palette,
  LogIn, LogOut, Menu, Pause, Play, Plus, Sparkles, Sprout, Star, Users, Waves, Zap,
  type LucideIcon,
} from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import {
  addCurrent,
  addListItem,
  buildReflection,
  buildReflectPrompt,
  canOpenCircle,
  CIRCLE_GUIDES,
  CIRCLES,
  describeFeelings,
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
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { ACCOUNT_PENDING_KEY, ACCOUNT_PROMPT_COPY, ACCOUNT_PROMPT_TITLE, AccountScreen } from "@/components/circles-account";
import { emptyPlan, firstOpenCircle, parsePlan, PLAN_KEY, PLAN_STORAGE_KEY, type Plan } from "@/lib/circles-plan";
import { CirclesLibrary, type LibraryTab } from "@/components/circles-library";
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

export const Route = createFileRoute("/app_/v1")({
  head: () => ({
    links: [heroCircle, circleOhana, circleCollective, circleAfterglow, universe, lakeScene, guideRiver].map((href) => ({ rel: "preload", as: "image", href })),
    meta: [
      { title: "The Five Circles | The Mystic Method" },
      {
        name: "description",
        content:
          "A new approach to getting what you want, blending business best practices with mysticism. Begin with Self and explore five circles, one at a time.",
      },
      { property: "og:title", content: "The Five Circles | The Mystic Method" },
      {
        property: "og:description",
        content:
          "A new approach to getting what you want, blending business best practices with mysticism. Begin with Self and explore five circles, one at a time.",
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

/** An icon for each pill-category header, keyed by the category label. */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  desire: Heart,
  spark: Sparkles,
  "the world": Globe,
  family: Heart,
  "friends and community": Users,
  "professional network": Briefcase,
  connection: Users,
  energy: Zap,
  offering: Gift,
  meaning: Compass,
  reach: Waves,
  truth: Gem,
  wonder: Star,
  oneness: CircleIcon,
  expansion: Expand,
  body: Dumbbell,
  mind: Brain,
  soul: Flame,
  contribution: Gift,
  creation: Palette,
  "the work": Sparkles,
  wisdom: BookOpen,
  peace: Leaf,
  practice: Moon,
  trust: HandHeart,
};

function CategoryLabel({ label, id }: { label: string; id: string }) {
  const Icon = CATEGORY_ICONS[label] ?? Sparkles;
  return (
    <h3 className="feel-category-label" id={id}>
      <Icon aria-hidden="true" size={14} strokeWidth={2.4} />
      {label}
    </h3>
  );
}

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
  const [kumaraInfo, setKumaraInfo] = useState(false);
  const [journeys, setJourneys] = useState<JourneyMap>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [library, setLibrary] = useState<LibraryTab | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountSuccess, setAccountSuccess] = useState(false);
  const [plan, setPlan] = useState<Plan>(emptyPlan);
  const synced = useRef(false);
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
    try { setPlan(parsePlan(JSON.parse(window.localStorage.getItem(PLAN_STORAGE_KEY) ?? "null"))); } catch { /* fresh plan */ }
    hydrated.current = true;
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(JOURNEYS_STORAGE_KEY, JSON.stringify(journeys));
      window.localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plan));
    } catch {
      /* storage unavailable — journeys stay session-only */
    }
  }, [journeys, plan]);

  // Accounts: track the session and pull saved progress when someone signs in.
  useEffect(() => {
    const load = async (id: string | null) => {
      setUserId(id);
      synced.current = false;
      if (!id) return;
      let pending = false;
      try { pending = window.localStorage.getItem(ACCOUNT_PENDING_KEY) === "1"; window.localStorage.removeItem(ACCOUNT_PENDING_KEY); } catch { /* ignore */ }
      if (pending) { setAccountSuccess(true); setAccountOpen(true); } else setAccountOpen(false);
      const { data } = await supabase.from("app_progress").select("journeys").eq("user_id", id).maybeSingle();
      const remote = parseJourneys(data ? JSON.stringify(data.journeys) : null);
      const remotePlan = parsePlan(data && data.journeys && typeof data.journeys === "object" ? (data.journeys as Record<string, unknown>)[PLAN_KEY] : null);
      setJourneys((local) => ({ ...remote, ...local }));
      setPlan((local) => (local.drops.length || local.subCurrents.length ? local : remotePlan));
      synced.current = true;
    };
    supabase.auth.getSession().then(({ data }) => load(data.session?.user.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") void load(session?.user.id ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId || !synced.current) return;
    const timer = setTimeout(() => {
      void supabase.from("app_progress").upsert({ user_id: userId, journeys: { ...journeys, [PLAN_KEY]: plan } as unknown as Json, updated_at: new Date().toISOString() });
    }, 700);
    return () => clearTimeout(timer);
  }, [journeys, plan, userId]);

  const openLibrary = (tab: LibraryTab) => { setMenuOpen(false); setLibrary(tab); track("app_library_opened", { tab }); };
  const signOut = async () => { setMenuOpen(false); await supabase.auth.signOut(); };

  /** Opens a circle's guided flow from anywhere (menu views, account success). */
  const startCircle = (def: CircleDef) => {
    if (!artReady || !canOpenCircle(journeys, def.id)) return;
    setLibrary(null);
    setAccountOpen(false);
    if (open) { if (open.def.id !== def.id) advanceToCircle(def); return; }
    const bounds = triggerRefs.current[def.id]?.getBoundingClientRect();
    const scale = bounds ? Math.max(1.15, (Math.hypot(window.innerWidth, window.innerHeight) * 1.35) / bounds.width) : 8;
    track("app_circle_opened", { circle: def.id, from: "menu" });
    setOpen({ def, scale });
    requestAnimationFrame(() => requestAnimationFrame(() => setExpanded(true)));
  };
  const nextForAccount = firstOpenCircle(journeys);
  const openingHome = !isJourneyComplete(journeys["self"]);
  const homeSpread = nextForAccount?.num === 2 ? 1.35 : nextForAccount?.num === 3 ? 1.1 : 1;

  const openCircle = (def: CircleDef, event: MouseEvent<HTMLButtonElement>) => {
    if (open || !artReady || !canOpenCircle(journeys, def.id)) return;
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
    if (!canOpenCircle(journeys, def.id)) return;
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
    <main aria-busy={!artReady} className={`circles-app${openingHome ? " circles-opening" : ""}${expanded ? " layer-expanded" : ""}${artReady ? " art-ready" : " art-loading"}`} style={{ "--layer-scale": open?.scale ?? 1, "--home-spread": homeSpread } as React.CSSProperties}>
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
        {openingHome && <div className="circles-opening-copy">
          <p className="circles-opening-approach">is a new approach to<br />getting what you want.</p>
          <p className="circles-opening-business">That blends<br />business best practices</p>
          <p className="circles-opening-mysticism">With mysticism <Sparkles aria-hidden="true" /></p>
          <Button variant="ghost" className="guide-next circles-begin" onClick={() => { const self = CIRCLES[0]; if (self) startCircle(self); }} disabled={!artReady} tabIndex={open ? -1 : 0}>Begin circle 1 <ChevronDown aria-hidden="true" size={18} /></Button>
        </div>}
      </header>

      {artReady && <nav className="app-menu">
        <button type="button" className="app-menu-toggle" aria-label="Menu" aria-expanded={menuOpen} tabIndex={open ? -1 : 0} onClick={() => setMenuOpen((v) => !v)}>
          <Menu aria-hidden="true" />
        </button>
        {menuOpen && (
          <>
            <div className="app-menu-scrim" onClick={() => setMenuOpen(false)} />
            <ul className="app-menu-list">
              <li><button type="button" onClick={() => openLibrary("currents")}>Currents</button></li>
              <li><button type="button" onClick={() => openLibrary("drops")}>Drops</button></li>
              <li><button type="button" onClick={() => openLibrary("calendar")}>Calendar</button></li>
              <li className="app-menu-divider">
                {userId ? (
                  <button type="button" onClick={signOut}><LogOut aria-hidden="true" /> Log out</button>
                ) : (
                  <button type="button" onClick={() => { setMenuOpen(false); setAccountOpen(true); }}><LogIn aria-hidden="true" /> Account</button>
                )}
              </li>
            </ul>
          </>
        )}
      </nav>}

      <div className="circles-stack">
        {CIRCLES.map((circle) => (
          <Button variant="ghost"
            key={circle.id}
            type="button"
            ref={(el) => {
              triggerRefs.current[circle.id] = el;
            }}
            className={`circle circle-${circle.num}${open?.def.id === circle.id ? " selected-layer" : ""}${open && open.def.id !== circle.id ? (circle.num < open.def.num ? " departing-inner" : " departing-outer") : ""}`}
            tabIndex={open || !artReady || !canOpenCircle(journeys, circle.id) ? -1 : 0}
            disabled={!artReady || !canOpenCircle(journeys, circle.id)}
            aria-label={`Circle ${circle.num}: ${circle.name}.${canOpenCircle(journeys, circle.id) ? " Open to explore it." : " Complete the earlier circles first."}`}
            onClick={(event) => openCircle(circle, event)}
          >
            {circle.id === "kumara" ? (
              <img src={universe} alt="" width={1536} height={1024} />
            ) : (
              <img src={circle.id === "self" ? heroCircle : CIRCLE_ART[circle.id]} alt="" width={1024} height={1024} />
            )}
          </Button>
        ))}
        {CIRCLES.map((circle) => {
          if (openingHome || !canOpenCircle(journeys, circle.id)) return null;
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

      {kumaraInfo && <KumaraInfoSheet onClose={() => setKumaraInfo(false)} />}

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
          showAccountPrompt={!userId}
          onCreateAccount={() => { track("app_account_prompt_clicked", { circle: open.def.id }); setAccountOpen(true); }}
          onKumaraInfo={() => setKumaraInfo(true)}
        />
      )}

      {library && <CirclesLibrary tab={library} journeys={journeys} plan={plan} onTab={setLibrary} onChange={setJourneys} onPlan={setPlan} onClose={() => setLibrary(null)} onStartCircle={startCircle} />}
      {accountOpen && (
        <AccountScreen
          success={accountSuccess}
          continueLabel={nextForAccount ? `Continue to circle ${nextForAccount.num}` : "Back to my circles"}
          onClose={() => { setAccountOpen(false); setAccountSuccess(false); }}
          onContinue={() => { setAccountSuccess(false); if (nextForAccount) startCircle(nextForAccount); else setAccountOpen(false); }}
        />
      )}
    </main>
  );
}

/* ---------- guided journey ---------- */

function KumaraInfoSheet({ onClose: finish }: { onClose: () => void }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [leaving, setLeaving] = useState(false);
  const onClose = () => { if (leaving) return; setLeaving(true); setTimeout(finish, 260); };
  useEffect(() => setTarget(document.querySelector<HTMLElement>(".circles-app")), []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });
  if (!target) return null;
  return createPortal(
    <div className={`current-sheet kumara-sheet${leaving ? " leaving" : ""}`} role="dialog" aria-modal="true" aria-label="What is Kumara?" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="current-sheet-card">
        <button type="button" className="current-sheet-close" aria-label="Close" onClick={onClose}>×</button>
        <h3 className="current-sheet-title">Kumara is where The Mystic Method came from.</h3>
        <p className="current-sheet-sub">Kumara is a place in the universe, a place in the energetic dimension, a place inside of each of us.</p>
      </div>
    </div>,
    target,
  );
}

function PillList({ options, selected, max, tone, onToggle }: { options: readonly string[]; selected: string[]; max: number; tone: number; onToggle: (option: string) => void }) {
  const full = selected.length >= max;
  return (
    <>
      {options.map((option) => {
        const isSelected = selected.includes(option);
        return (
          <Button variant="ghost" key={option} type="button" className={`feel-pill feel-tone-${tone}${isSelected ? " selected" : ""}`} aria-pressed={isSelected} disabled={!isSelected && full} onClick={() => onToggle(option)}>
            {option}
          </Button>
        );
      })}
    </>
  );
}

function OtherPill({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <Button variant="ghost" type="button" className="feel-pill feel-pill-other" aria-label="Add your own" disabled={disabled} onClick={onClick}>
      <Plus aria-hidden="true" size={14} strokeWidth={2.6} />
    </Button>
  );
}

function OtherQualitySheet({ noun = "quality", onAdd, onCancel }: { noun?: string; onAdd: (quality: string) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState("");
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => setTarget(document.querySelector<HTMLElement>(".circles-app")), []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.stopPropagation(); onCancel(); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onCancel]);
  if (!target) return null;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = draft.trim().slice(0, 40).toLowerCase();
    if (value) onAdd(value);
  };
  return createPortal(
    <div className="current-sheet current-sheet-center" role="dialog" aria-modal="true" aria-label="Add your own" onClick={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <div className="current-sheet-card">
        <button type="button" className="current-sheet-close" aria-label="Close" onClick={onCancel}>×</button>
        <h3 className="current-sheet-title">Something else</h3>
        <p className="current-sheet-sub">Type a {noun} in your own words.</p>
        <form className="current-sheet-form" onSubmit={submit}>
          <input className="priorities-input" type="text" value={draft} maxLength={40} placeholder="e.g. wonder" aria-label="Your quality" onChange={(event) => setDraft(event.target.value)} />
          <div className="current-sheet-actions">
            <button type="button" className="guide-skip" onClick={onCancel}>cancel</button>
            <Button variant="ghost" className="guide-next" type="submit" disabled={!draft.trim()}>Add</Button>
          </div>
        </form>
      </div>
    </div>,
    target,
  );
}

type StepId = "feel" | "lake" | "reflect" | "meditate" | "river" | "done";

const STEPS: StepId[] = ["feel", "lake", "reflect", "meditate", "river", "done"];

function CircleDetail({
  circle,
  expanded,
  journey,
  nextCircle,
  onSaveJourney,
  onClose,
  onAdvance,
  showAccountPrompt,
  onCreateAccount,
  onKumaraInfo,
}: {
  circle: CircleDef;
  expanded: boolean;
  journey: CircleJourney | undefined;
  nextCircle: CircleDef | null;
  onSaveJourney: (journey: CircleJourney) => void;
  onClose: () => void;
  onAdvance: (def: CircleDef) => void;
  showAccountPrompt: boolean;
  onCreateAccount: () => void;
  onKumaraInfo: () => void;
}) {
  const isKumara = circle.id === "kumara";
  const guide = CIRCLE_GUIDES[circle.id] ?? Object.values(CIRCLE_GUIDES)[0];

  const [mode, setMode] = useState<"guide" | "keepsake">(isJourneyComplete(journey) ? "keepsake" : "guide");
  const [stepIndex, setStepIndex] = useState(0);
  const [feelings, setFeelings] = useState<string[]>(journey?.feelings ?? []);
  const [lakeFeelings, setLakeFeelings] = useState<string[]>([]);
  const [customFeelings, setCustomFeelings] = useState<Record<string, string[]>>(() => {
    const known = new Set(guide?.categories.flatMap((category) => category.options) ?? []);
    const extras = (journey?.feelings ?? []).filter((item) => !known.has(item));
    const firstCategory = guide?.categories[0]?.label ?? "custom";
    return extras.length > 0 ? { [firstCategory]: extras } : {};
  });
  const [customLake, setCustomLake] = useState<string[]>([]);
  const [customGoals, setCustomGoals] = useState<Record<string, string[]>>({});
  const [otherFor, setOtherFor] = useState<{ step: "feel" | "reflect" | "river"; category: string } | null>(null);
  const [lake, setLake] = useState(journey?.lake ?? "");
  const [currents, setCurrents] = useState<Current[]>(journey?.currents ?? []);
  const [currentView, setCurrentView] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const step: StepId = STEPS[stepIndex] ?? "feel";
  const canAdvance = step === "feel" ? feelings.length > 0 : step === "reflect" ? lakeFeelings.length > 0 : step === "river" ? currents.length > 0 : true;
  const hasSelection = step === "feel" ? feelings.length > 0 : step === "reflect" ? lakeFeelings.length > 0 : step === "river" ? currents.length > 0 : true;
  const lakeVisible = mode === "guide" && (step === "lake" || step === "reflect" || step === "meditate");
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

  const toggleCurrentGoal = (text: string) => {
    setCurrents((list) => {
      const index = list.findIndex((item) => item.text === text);
      if (index >= 0) return removeCurrent(list, index);
      return addCurrent(list, text) ?? list;
    });
  };

  const addDropToCurrent = (index: number, text: string) => {
    const current = currents[index];
    if (!current) return;
    const drops = addListItem(current.drops, text, MAX_DROPS);
    if (!drops) return;
    const next = updateCurrent(currents, index, { drops });
    setCurrents(next);
    onSaveJourney({
      feelings,
      lake: lake.trim(),
      currents: next.filter((item) => item.text.trim().length > 0),
      completedAt: journey?.completedAt ?? new Date().toISOString(),
    });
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
      {otherFor && (
        <OtherQualitySheet
          noun={otherFor.step === "river" ? "goal" : "quality"}
          onCancel={() => setOtherFor(null)}
          onAdd={(quality) => {
            const addToMap = (map: Record<string, string[]>) => {
              const list = map[otherFor.category] ?? [];
              return list.includes(quality) ? map : { ...map, [otherFor.category]: [...list, quality] };
            };
            if (otherFor.step === "feel") {
              setCustomFeelings(addToMap);
              setFeelings((list) => (list.includes(quality) ? list : toggleFeeling(list, quality) ?? list));
            } else if (otherFor.step === "reflect") {
              setCustomLake((list) => (list.includes(quality) || (LAKE_FEELINGS as readonly string[]).includes(quality) ? list : [...list, quality]));
              setLakeFeelings((list) => (list.includes(quality) ? list : toggleFeeling(list, quality, MAX_LAKE_FEELINGS) ?? list));
            } else {
              setCustomGoals(addToMap);
              setCurrents((list) => (list.some((item) => item.text === quality) ? list : addCurrent(list, quality) ?? list));
            }
            setOtherFor(null);
          }}
        />
      )}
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

          <div className={`guide-step step-${step}`} key={`${circle.id}-${step}`}>
            {step === "feel" && (
              <>
                <div className="circle-detail-num" aria-hidden="true">
                  {circle.num}
                </div>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {guide.headline}
                </h2>
                {guide.intro && <p className="guide-feel-question guide-intro">{guide.intro}</p>}
                <p className="guide-feel-question">
                  Select up to <strong className="feel-emphasis">5</strong> {guide.feelQuestion}
                </p>
                <div className="feel-categories">
                  {guide.categories.map((category, categoryIndex) => (
                    <div className="feel-category" key={category.label} style={{ "--stagger": categoryIndex } as React.CSSProperties}>
                      <CategoryLabel label={category.label} id={`category-${circle.id}-${categoryIndex}`} />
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
                        <PillList options={customFeelings[category.label] ?? []} selected={feelings} max={MAX_FEELINGS} tone={categoryIndex} onToggle={(option) => setFeelings((list) => toggleFeeling(list, option) ?? list)} />
                        <OtherPill disabled={feelings.length >= MAX_FEELINGS} onClick={() => setOtherFor({ step: "feel", category: category.label })} />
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
                <p className="lake-copy lake-reflection-copy">{buildReflectPrompt(circle.id)}</p>
                <div className="feel-pills lake-feelings" role="group" aria-label={`How it would feel — select up to ${MAX_LAKE_FEELINGS}`}>
                  <PillList options={[...LAKE_FEELINGS, ...customLake]} selected={lakeFeelings} max={MAX_LAKE_FEELINGS} tone={1} onToggle={(option) => setLakeFeelings((list) => toggleFeeling(list, option, MAX_LAKE_FEELINGS) ?? list)} />
                  <OtherPill disabled={lakeFeelings.length >= MAX_LAKE_FEELINGS} onClick={() => setOtherFor({ step: "reflect", category: "lake" })} />
                </div>
                <p className="feel-selection-count" aria-live="polite">
                  {lakeFeelings.length}/{MAX_LAKE_FEELINGS} selected
                </p>
              </>
            )}

            {step === "meditate" && (
              <>
                <p className="lake-eyebrow">The Lake · {circle.name}</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {lakeFeelings.length > 0 ? `Feeling ${joinFeelings(lakeFeelings)} is available to you right now.` : "These feelings are available to you right now."}
                </h2>
                <p className="lake-copy">{guide.meditationCopy}</p>
                <MeditationPlayer circleId={circle.id} onInfo={onKumaraInfo} />
              </>
            )}

            {step === "river" && (
              <>
                <p className="lake-eyebrow">The River · {circle.name}</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {RIVER_EXPLAINER}
                </h2>
                <p className="river-copy">
                  Select up to <strong className="feel-emphasis">5</strong> goals that will help you {describeFeelings(feelings) || "feel more of what you want"}.
                </p>
                <div className="feel-categories">
                  {guide.goalCategories.map((category, categoryIndex) => (
                    <div className="feel-category" key={category.label} style={{ "--stagger": categoryIndex } as React.CSSProperties}>
                      <CategoryLabel label={category.label} id={`goalcat-${circle.id}-${categoryIndex}`} />
                      <div className="feel-pills" role="group" aria-labelledby={`goalcat-${circle.id}-${categoryIndex}`}>
                        {category.options.map((option) => {
                          const selected = currents.some((item) => item.text === option);
                          const full = currents.length >= MAX_CURRENTS;
                          return (
                            <Button
                              variant="ghost"
                              key={option}
                              type="button"
                              className={`feel-pill feel-tone-${categoryIndex}${selected ? " selected" : ""}`}
                              aria-pressed={selected}
                              disabled={!selected && full}
                              onClick={() => toggleCurrentGoal(option)}
                            >
                              {option}
                            </Button>
                          );
                        })}
                        <PillList options={customGoals[category.label] ?? []} selected={currents.map((item) => item.text)} max={MAX_CURRENTS} tone={categoryIndex} onToggle={toggleCurrentGoal} />
                        <OtherPill disabled={currents.length >= MAX_CURRENTS} onClick={() => setOtherFor({ step: "river", category: category.label })} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="feel-selection-count" aria-live="polite">{currents.length}/{MAX_CURRENTS} selected</p>
              </>
            )}

            {step === "done" && (
              <>
                <p className="guide-kicker">beautiful</p>
                <h2 className="guide-title" ref={headingRef} tabIndex={-1}>
                  {guide.completionLine}
                </h2>
                <p className="guide-done-copy">
                  These are the {currents.length > 0 ? `${currents.length} ` : ""}currents flowing through Circle {circle.num}. Tap one to open it and add drops—small actions that move you toward it. You can edit these anytime.
                </p>
                {currents.length > 0 && (
                  <ul className="done-currents">
                    {currents.map((current, index) => (
                      <DoneCurrent key={`${current.text}-${index}`} current={current} index={index} onAddDrop={(text) => addDropToCurrent(index, text)} />
                    ))}
                  </ul>
                )}
                {showAccountPrompt && (
                  <section className="account-prompt" aria-label="Save your progress">
                    <h3 className="account-prompt-title">{ACCOUNT_PROMPT_TITLE}</h3>
                    <p className="account-prompt-copy">{ACCOUNT_PROMPT_COPY}</p>
                    <Button variant="ghost" className="guide-next account-prompt-cta" onClick={onCreateAccount}>Create an account</Button>
                  </section>
                )}
              </>
            )}
          </div>

          <div className={`guide-bar${hasSelection ? "" : " guide-bar-idle"}`}>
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
        <>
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
        {nextCircle && <div className="circle-resume-next"><Button variant="ghost" className="guide-next" onClick={() => onAdvance(nextCircle)}>Move on to circle {nextCircle.num}</Button></div>}
        </>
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
  // Portal into .circles-app (not body) so the sheet keeps the app's design tokens
  // and escapes the detail layer's stacking context.
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setPortalTarget(document.querySelector(".circles-app"));
  }, []);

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
        portalTarget &&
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
        portalTarget,
      )}
    </div>
  );
}

function Keepsake({
  circle,
  journey,
  onSaveJourney,
  onOpenCurrent,
  onReplay,
}: {
  circle: CircleDef;
  journey: CircleJourney | undefined;
  onSaveJourney: (journey: CircleJourney) => void;
  onOpenCurrent: (index: number) => void;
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
      <label className="keepsake-lake-label" htmlFor={`keepsake-lake-${circle.id}`}>
        The Lake — how you want this to feel
      </label>
      <textarea
        id={`keepsake-lake-${circle.id}`}
        className="keepsake-lake"
        value={journey?.lake ?? ""}
        maxLength={280}
        rows={2}
        aria-label="Your lake statement — edit it anytime"
        onChange={(event) => update({ lake: event.target.value })}
      />

      <p className="keepsake-invite">Your currents. Tap one to explore it, build it out, add drops.</p>
      <CurrentsSlots
        circle={circle}
        guide={CIRCLE_GUIDES[circle.id] ?? CIRCLE_GUIDES["self"]!}
        currents={currents}
        onSet={(index, text) => {
          const next = setCurrent(currents, index, text);
          if (next) update({ currents: next.filter((item) => item.text.trim().length > 0) });
        }}
        onRemove={(index) => update({ currents: removeCurrent(currents, index) })}
        onOpenFilled={onOpenCurrent}
      />
      <button type="button" className="guide-skip keepsake-replay" onClick={onReplay}>
        take the journey again
      </button>
    </div>
  );
}

/** A single current, opened: point A, point B, the river, and drops. */
function CurrentView({
  circle,
  index,
  current,
  feelings,
  lake,
  onUpdate,
  onBack,
}: {
  circle: CircleDef;
  index: number;
  current: Current;
  feelings: string[];
  lake: string;
  onUpdate: (patch: Partial<Current>) => void;
  onBack: () => void;
}) {
  const [blockDraft, setBlockDraft] = useState("");
  const [dropDraft, setDropDraft] = useState("");

  const addBlock = (event: FormEvent) => {
    event.preventDefault();
    const next = addListItem(current.blocks, blockDraft, MAX_BLOCKS);
    if (next) {
      onUpdate({ blocks: next });
      setBlockDraft("");
    }
  };

  const addDrop = (event: FormEvent) => {
    event.preventDefault();
    const next = addListItem(current.drops, dropDraft, MAX_DROPS);
    if (next) {
      onUpdate({ drops: next });
      setDropDraft("");
    }
  };

  return (
    <div className="circle-detail-inner current-view">
      <button type="button" className="guide-back current-view-back" onClick={onBack}>
        Back to {circle.name}
      </button>
      <p className="current-view-kicker">Current {index + 1}</p>
      <input
        className="current-view-title"
        value={current.text}
        maxLength={120}
        aria-label="Current goal"
        onChange={(event) => onUpdate({ text: event.target.value })}
      />

      <section className="current-block current-lake" aria-label="The Lake">
        <h3 className="current-block-title">The Lake — how it will feel</h3>
        {feelings.length > 0 && (
          <div className="feel-pills current-lake-feelings">
            {feelings.map((feeling) => (
              <span key={feeling} className="feel-pill feel-tone-1 selected current-lake-pill">
                {feeling}
              </span>
            ))}
          </div>
        )}
        {lake && <p className="current-lake-statement">{lake}</p>}
      </section>

      <section className="current-block" aria-label="Point A">
        <h3 className="current-block-title">Point A — where you are right now</h3>
        <textarea
          className="current-textarea"
          value={current.pointA}
          maxLength={280}
          rows={2}
          placeholder="Where are you right now in relation to this goal?"
          onChange={(event) => onUpdate({ pointA: event.target.value })}
        />
      </section>

      <section className="current-block" aria-label="Point B">
        <h3 className="current-block-title">Point B — the next milestone</h3>
        <textarea
          className="current-textarea"
          value={current.pointB}
          maxLength={280}
          rows={2}
          placeholder="The next major place you want to reach with this."
          onChange={(event) => onUpdate({ pointB: event.target.value })}
        />
      </section>

      <section className="current-block" aria-label="The River">
        <h3 className="current-block-title">The River — what stands in the way</h3>
        <p className="current-block-sub">Name the emotions you believe are standing in the way.</p>
        {current.blocks.length > 0 && (
          <ul className="current-chips">
            {current.blocks.map((block, i) => (
              <li key={`${block}-${i}`} className="current-chip">
                <span>{block}</span>
                <button
                  type="button"
                  aria-label={`Remove ${block}`}
                  onClick={() => onUpdate({ blocks: removeListItem(current.blocks, i) })}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="current-add" onSubmit={addBlock}>
          <input
            className="priorities-input"
            type="text"
            value={blockDraft}
            maxLength={120}
            placeholder="Add an emotion…"
            aria-label="Add an emotion that stands in the way"
            onChange={(event) => setBlockDraft(event.target.value)}
          />
          <Button variant="ghost" className="priorities-add" type="submit" disabled={!blockDraft.trim()}>
            Add
          </Button>
        </form>
      </section>

      <section className="current-block" aria-label="Drops">
        <h3 className="current-block-title">Drops — the actions that move you</h3>
        <p className="current-block-sub">Every drop moves the current forward.</p>
        {current.drops.length > 0 && (
          <ul className="current-chips current-drops">
            {current.drops.map((drop, i) => (
              <li key={`${drop}-${i}`} className="current-chip">
                <span>{drop}</span>
                <button
                  type="button"
                  aria-label={`Remove ${drop}`}
                  onClick={() => onUpdate({ drops: removeListItem(current.drops, i) })}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="current-add" onSubmit={addDrop}>
          <input
            className="priorities-input"
            type="text"
            value={dropDraft}
            maxLength={120}
            placeholder="Add an action…"
            aria-label="Add a drop — an action toward this goal"
            onChange={(event) => setDropDraft(event.target.value)}
          />
          <Button variant="ghost" className="priorities-add" type="submit" disabled={!dropDraft.trim()}>
            Add
          </Button>
        </form>
      </section>
    </div>
  );
}

/** One current on the completion page: a tappable card that expands to reveal its drops. */
function DoneCurrent({ current, index, onAddDrop }: { current: Current; index: number; onAddDrop: (text: string) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onAddDrop(draft);
    setDraft("");
  };
  return (
    <li className={`done-card${open ? " open" : ""}`} style={{ "--stagger": index } as React.CSSProperties}>
      <button type="button" className="done-card-head" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="done-card-label">Current {index + 1}</span>
        <span className="done-card-text">{current.text}</span>
        <ChevronDown className="done-card-chevron" aria-hidden="true" />
      </button>
      {open && (
        <div className="done-card-body">
          <p className="done-card-explainer">
            Drops are the small actions that move you toward this goal. Add one whenever you know the next step.
          </p>
          {current.drops.length > 0 && (
            <ul className="current-chips current-drops">
              {current.drops.map((drop, i) => (
                <li key={`${drop}-${i}`} className="current-chip">
                  <span>{drop}</span>
                </li>
              ))}
            </ul>
          )}
          <form className="current-add" onSubmit={submit}>
            <input
              className="priorities-input"
              type="text"
              value={draft}
              maxLength={120}
              placeholder="Add a drop…"
              aria-label={`Add a drop for ${current.text}`}
              onChange={(event) => setDraft(event.target.value)}
            />
            <Button variant="ghost" className="priorities-add" type="submit" disabled={!draft.trim()}>
              Add
            </Button>
          </form>
        </div>
      )}
    </li>
  );
}

function formatTime(t: number) {
  if (!Number.isFinite(t) || t < 0) t = 0;
  const m = Math.floor(t / 60);
  const sec = Math.floor(t % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function MeditationPlayer({ circleId, onInfo }: { circleId: string; onInfo: () => void }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  useEffect(() => () => audioRef.current?.pause(), []);
  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      void a.play();
      track("app_meditation_played", { circle: circleId });
    } else a.pause();
  };
  const pct = duration ? (time / duration) * 100 : 0;
  return (
    <div className="guide-player">
      <audio
        ref={audioRef}
        preload="auto"
        src={meditationTrack.url}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
      <button type="button" className="guide-player-play" onClick={toggle} aria-label={playing ? "Pause meditation" : "Play meditation"}>
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>
      <div className="guide-player-body">
        <p className="guide-player-title">
          A Taste of Kumara
          <button type="button" className="kumara-info-inline" aria-label="What is Kumara?" onClick={onInfo}><CircleHelp aria-hidden="true" /></button>
        </p>
        <input
          type="range"
          className="guide-player-scrub"
          min={0}
          max={duration || 0}
          step={0.1}
          value={time}
          aria-label="Meditation position"
          style={{ ["--pct" as string]: `${pct}%` }}
          onChange={(e) => {
            const a = audioRef.current;
            if (a) a.currentTime = Number(e.target.value);
          }}
        />
        <p className="guide-player-time"><span>{formatTime(time)}</span><span>{formatTime(duration)}</span></p>
      </div>
    </div>
  );
}
