import { useState, type CSSProperties, type FormEvent } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  addListItem,
  CIRCLES,
  canOpenCircle,
  MAX_BLOCKS,
  MAX_CURRENTS,
  removeListItem,
  updateCurrent,
  type CircleDef,
  type Current,
  type JourneyMap,
} from "@/lib/circles";
import {
  addDrop,
  addSubCurrent,
  allCurrents,
  currentKey,
  dropsOnDay,
  MAX_SUB_CURRENTS,
  removeDrop,
  removeSubCurrent,
  setPriority,
  sortByPriority,
  subKey,
  toISODate,
  updateDrop,
  weekDays,
  type Plan,
  type PlanCurrent,
  type PlanDrop,
} from "@/lib/circles-plan";

export type LibraryTab = "currents" | "drops" | "calendar";

const TABS: { id: LibraryTab; label: string }[] = [
  { id: "currents", label: "Currents" },
  { id: "drops", label: "Drops" },
  { id: "calendar", label: "Calendar" },
];

interface Props {
  tab: LibraryTab;
  journeys: JourneyMap;
  plan: Plan;
  onTab: (tab: LibraryTab) => void;
  onChange: (journeys: JourneyMap) => void;
  onPlan: (plan: Plan) => void;
  onClose: () => void;
  onStartCircle: (circle: CircleDef) => void;
}

/** Organized view of everything: Currents (by priority or circle), Drops, and a weekly Calendar. */
export function CirclesLibrary({ tab, journeys, plan, onTab, onChange, onPlan, onClose, onStartCircle }: Props) {
  const [detail, setDetail] = useState<{ circleId: string; index: number } | null>(null);
  const [closing, setClosing] = useState(false);
  const currents = allCurrents(journeys, plan);
  const close = () => { setClosing(true); setTimeout(onClose, 220); };
  const onPriority = (key: string, value: number | null) => {
    const next = setPriority(journeys, plan, key, value);
    onChange(next.journeys);
    onPlan(next.plan);
  };
  const openKey = (key: string) => {
    const base = key.startsWith("sub:") ? currents.find((c) => c.key === key)?.parent : key;
    if (!base) return;
    const [circleId, index] = base.split(":");
    setDetail({ circleId: circleId!, index: Number(index) });
  };
  const activeCurrent = detail ? journeys[detail.circleId]?.currents[detail.index] : undefined;
  const tabIndex = TABS.findIndex((t) => t.id === tab);

  return (
    <div className={`library${closing ? " closing" : ""}`} role="dialog" aria-modal="true" aria-label="Your currents">
      <header className="library-head">
        <button type="button" className="library-back" aria-label={detail ? "Back to all currents" : "Back to the circles"} onClick={() => (detail ? setDetail(null) : close())}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <p className="library-brand">The Mystic Method</p>
      </header>
      {detail && activeCurrent ? (
        <CurrentDetail
          key={`${detail.circleId}-${detail.index}`}
          circleId={detail.circleId}
          index={detail.index}
          current={activeCurrent}
          journeys={journeys}
          plan={plan}
          total={currents.length}
          onChange={onChange}
          onPlan={onPlan}
          onPriority={onPriority}
        />
      ) : (
        <>
          <div className="library-tabs" role="tablist" style={{ "--tab-index": tabIndex } as CSSProperties}>
            <span className="library-tab-glider" aria-hidden="true" />
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`library-tab${tab === t.id ? " active" : ""}`} onClick={() => onTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="library-body lib-tab-panel" role="tabpanel" key={tab}>
            {tab === "currents" ? (
              <CurrentsTab journeys={journeys} currents={currents} onOpen={openKey} onPriority={onPriority} onStartCircle={onStartCircle} />
            ) : tab === "drops" ? (
              <DropsTab plan={plan} journeys={journeys} currents={currents} onPlan={onPlan} />
            ) : (
              <CalendarTab plan={plan} currents={currents} onPlan={onPlan} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- priority ---------- */

function PriorityChip({ value, total, label, onSet }: { value?: number | undefined; total: number; label: string; onSet: (value: number | null) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="prio">
      <button type="button" className={`prio-chip${value ? " set" : ""}`} aria-label={value ? `Priority ${value} for ${label}. Change priority` : `Set a priority for ${label}`} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {value ? `#${value}` : <Plus aria-hidden="true" />}
      </button>
      {open && (
        <span className="prio-picker" role="group" aria-label="Choose a priority">
          {Array.from({ length: Math.max(1, total) }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" className={n === value ? "on" : ""} onClick={() => { onSet(n); setOpen(false); }}>{n}</button>
          ))}
          {value && <button type="button" aria-label="Clear priority" onClick={() => { onSet(null); setOpen(false); }}><X aria-hidden="true" /></button>}
        </span>
      )}
    </span>
  );
}

function CurrentRow({ item, total, onOpen, onPriority }: { item: PlanCurrent; total: number; onOpen: (key: string) => void; onPriority: (key: string, v: number | null) => void }) {
  return (
    <li className={`lib-current${item.parent ? " lib-current-sub" : ""}`}>
      <PriorityChip value={item.priority} total={total} label={item.text} onSet={(v) => onPriority(item.key, v)} />
      <button type="button" className="lib-current-main" onClick={() => onOpen(item.key)}>
        <span className="lib-card-title">{item.text}</span>
        <span className="lib-card-meta">{item.parent ? "Sub-current · " : ""}Circle {item.circleNum} · {item.circleName}</span>
      </button>
      <ChevronRight aria-hidden="true" className="lib-chevron" />
    </li>
  );
}

/* ---------- currents tab ---------- */

function CurrentsTab({ journeys, currents, onOpen, onPriority, onStartCircle }: { journeys: JourneyMap; currents: PlanCurrent[]; onOpen: (key: string) => void; onPriority: (key: string, v: number | null) => void; onStartCircle: (c: CircleDef) => void }) {
  const [view, setView] = useState<"priority" | "circle">("circle");
  const { ranked, unranked } = sortByPriority(currents);
  return (
    <>
      <div className="lib-segment" role="radiogroup" aria-label="Organize currents" style={{ "--seg-index": view === "circle" ? 0 : 1 } as CSSProperties}>
        <span className="lib-segment-glider" aria-hidden="true" />
        <button type="button" role="radio" aria-checked={view === "circle"} onClick={() => setView("circle")}>By circle</button>
        <button type="button" role="radio" aria-checked={view === "priority"} onClick={() => setView("priority")}>By priority</button>
      </div>
      {view === "circle" ? (
        <ul className="lib-list">
          {CIRCLES.map((circle) => {
            if (!canOpenCircle(journeys, circle.id)) return null;
            const items = currents.filter((c) => c.circleId === circle.id);
            const journey = journeys[circle.id];
            const empty = MAX_CURRENTS - items.filter((c) => !c.parent).length;
            return (
              <li key={circle.id} className="lib-circle open">
                <div className="lib-circle-head">
                  <span className="lib-circle-num">{circle.num}</span>
                  <span className="lib-card-main">
                    <span className="lib-card-title">{circle.name}</span>
                    <span className="lib-card-meta">{journey?.lake || "Not explored yet"}</span>
                  </span>
                </div>
                <ul className="lib-circle-body">
                  {items.map((item) => <CurrentRow key={item.key} item={item} total={currents.length} onOpen={onOpen} onPriority={onPriority} />)}
                  {items.length === 0 ? (
                    <>
                      {Array.from({ length: MAX_CURRENTS }, (_, i) => <li key={i} className="lib-slot" aria-hidden="true" />)}
                      <li><Button variant="ghost" className="guide-next lib-start" onClick={() => onStartCircle(circle)}>Begin circle {circle.num}</Button></li>
                    </>
                  ) : (
                    Array.from({ length: empty }, (_, i) => <li key={`e${i}`} className="lib-slot" aria-hidden="true" />)
                  )}
                </ul>
              </li>
            );
          })}
        </ul>
      ) : currents.length === 0 ? (
        <p className="library-empty">Your currents will gather here once you move through a circle.</p>
      ) : (
        <>
          {ranked.length > 0 && (
            <>
              <p className="library-section">Prioritized</p>
              <ul className="lib-list lib-list-sm">{ranked.map((item) => <CurrentRow key={item.key} item={item} total={currents.length} onOpen={onOpen} onPriority={onPriority} />)}</ul>
            </>
          )}
          {unranked.length > 0 && (
            <>
              <p className="library-section">{ranked.length > 0 ? "Not yet prioritized" : "Tap + to set a priority"}</p>
              <ul className="lib-list lib-list-sm">{unranked.map((item) => <CurrentRow key={item.key} item={item} total={currents.length} onOpen={onOpen} onPriority={onPriority} />)}</ul>
            </>
          )}
        </>
      )}
    </>
  );
}

/* ---------- drops ---------- */

function ParentSelect({ value, currents, onChange, label = "Parent current" }: { value: string | null; currents: PlanCurrent[]; onChange: (v: string | null) => void; label?: string }) {
  return (
    <select className="lib-select" aria-label={label} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">Unassigned</option>
      {currents.map((c) => <option key={c.key} value={c.key}>{c.parent ? "— " : ""}{c.text}</option>)}
    </select>
  );
}

function NewDropForm({ plan, currents, onPlan, defaultParent = null, defaultDate = "" }: { plan: Plan; currents: PlanCurrent[]; onPlan: (p: Plan) => void; defaultParent?: string | null; defaultDate?: string }) {
  const [text, setText] = useState("");
  const [parent, setParent] = useState<string | null>(defaultParent);
  const [date, setDate] = useState(defaultDate);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = addDrop(plan, text, parent, date || undefined);
    if (next) { onPlan(next); setText(""); }
  };
  return (
    <form className="lib-new-drop" onSubmit={submit}>
      <input className="priorities-input" value={text} maxLength={120} placeholder="Add a drop…" aria-label="New drop" onChange={(e) => setText(e.target.value)} />
      <div className="lib-new-drop-row">
        {defaultParent === null && <ParentSelect value={parent} currents={currents} onChange={setParent} />}
        <input className="lib-select lib-date" type="date" aria-label="Date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Button variant="ghost" className="priorities-add" type="submit" disabled={!text.trim()}>Add</Button>
      </div>
    </form>
  );
}

const formatDay = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

function DropRow({ drop, plan, currents, onPlan, showParent = true }: { drop: PlanDrop; plan: Plan; currents: PlanCurrent[]; onPlan: (p: Plan) => void; showParent?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={`lib-drop${open ? " open" : ""}`}>
      <div className="lib-drop-line">
        <button type="button" className="lib-drop-main" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className="lib-drop-dot" aria-hidden="true" />
          <span className="lib-row-title">{drop.text}</span>
          {drop.date && <span className="lib-drop-date"><CalendarDays aria-hidden="true" />{formatDay(drop.date)}</span>}
        </button>
        <button type="button" className="lib-drop-remove" aria-label={`Remove ${drop.text}`} onClick={() => onPlan(removeDrop(plan, drop.id))}><X aria-hidden="true" /></button>
      </div>
      {open && (
        <div className="lib-drop-edit">
          {showParent && <ParentSelect value={drop.parent} currents={currents} onChange={(parent) => onPlan(updateDrop(plan, drop.id, { parent }))} />}
          <input className="lib-select lib-date" type="date" aria-label="Date" value={drop.date ?? ""} onChange={(e) => onPlan(updateDrop(plan, drop.id, { date: e.target.value || undefined }))} />
        </div>
      )}
    </li>
  );
}

function DropsTab({ plan, journeys, currents, onPlan }: { plan: Plan; journeys: JourneyMap; currents: PlanCurrent[]; onPlan: (p: Plan) => void }) {
  const unassigned = plan.drops.filter((d) => !d.parent || !currents.some((c) => c.key === d.parent));
  const groups = currents
    .map((c) => ({ current: c, drops: plan.drops.filter((d) => d.parent === c.key), legacy: c.parent ? [] : (journeys[c.circleId]?.currents[Number(c.key.split(":")[1])]?.drops ?? []) }))
    .filter((g) => g.drops.length > 0 || g.legacy.length > 0);
  return (
    <>
      <NewDropForm plan={plan} currents={currents} onPlan={onPlan} />
      {unassigned.length === 0 && groups.length === 0 && (
        <p className="library-empty">Drops are small actions that move a current forward. Add one above, give it a current if you like, and a day to do it.</p>
      )}
      {unassigned.length > 0 && (
        <>
          <p className="library-section">Unassigned</p>
          <ul className="lib-list lib-list-sm">{unassigned.map((d) => <DropRow key={d.id} drop={d} plan={plan} currents={currents} onPlan={onPlan} />)}</ul>
        </>
      )}
      {groups.map((g) => (
        <section key={g.current.key} className="lib-drop-group">
          <p className="library-section">{g.current.text} <span className="lib-section-meta">· {g.current.circleName}</span></p>
          <ul className="lib-list lib-list-sm">
            {g.drops.map((d) => <DropRow key={d.id} drop={d} plan={plan} currents={currents} onPlan={onPlan} />)}
            {g.legacy.map((text, i) => <li key={`l${i}`} className="lib-drop"><div className="lib-drop-line"><span className="lib-drop-main"><span className="lib-drop-dot" aria-hidden="true" /><span className="lib-row-title">{text}</span></span></div></li>)}
          </ul>
        </section>
      ))}
    </>
  );
}

/* ---------- calendar ---------- */

function CalendarTab({ plan, currents, onPlan }: { plan: Plan; currents: PlanCurrent[]; onPlan: (p: Plan) => void }) {
  const [offset, setOffset] = useState(0);
  const [adding, setAdding] = useState<string | null>(null);
  const days = weekDays(new Date(), offset);
  const today = toISODate(new Date());
  const range = `${days[0]!.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${days[6]!.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
  const nameOf = (key: string | null) => currents.find((c) => c.key === key)?.text;
  return (
    <>
      <div className="cal-head">
        <button type="button" className="cal-nav" aria-label="Previous week" onClick={() => setOffset((o) => o - 1)}><ChevronLeft aria-hidden="true" /></button>
        <p className="cal-range">{offset === 0 ? "This week" : range}<small>{offset === 0 ? range : ""}</small></p>
        <button type="button" className="cal-nav" aria-label="Next week" onClick={() => setOffset((o) => o + 1)}><ChevronRight aria-hidden="true" /></button>
      </div>
      <ol className="cal-week" key={offset}>
        {days.map((day, i) => {
          const iso = toISODate(day);
          const drops = dropsOnDay(plan, day);
          return (
            <li key={iso} className={`cal-day${iso === today ? " today" : ""}`} style={{ "--stagger": i } as CSSProperties}>
              <div className="cal-day-label">
                <span>{day.toLocaleDateString(undefined, { weekday: "short" })}</span>
                <strong>{day.getDate()}</strong>
              </div>
              <div className="cal-day-drops">
                {drops.map((d) => (
                  <span key={d.id} className="cal-drop">
                    <span>{d.text}</span>
                    {nameOf(d.parent) && <small>{nameOf(d.parent)}</small>}
                  </span>
                ))}
                {adding === iso ? (
                  <NewDropForm plan={plan} currents={currents} onPlan={(p) => { onPlan(p); setAdding(null); }} defaultDate={iso} />
                ) : (
                  <button type="button" className="cal-add" aria-label={`Add a drop on ${day.toDateString()}`} onClick={() => setAdding(iso)}><Plus aria-hidden="true" /></button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/* ---------- current detail ---------- */

function ListEditor({ label, items, max, placeholder, onChange }: { label: string; items: string[]; max: number; placeholder: string; onChange: (next: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = addListItem(items, draft, max);
    if (next) { onChange(next); setDraft(""); }
  };
  return (
    <>
      {items.length > 0 && (
        <ul className="current-chips">
          {items.map((item, i) => (
            <li key={`${item}-${i}`} className="current-chip">
              <span>{item}</span>
              <button type="button" aria-label={`Remove ${item}`} onClick={() => onChange(removeListItem(items, i))}>×</button>
            </li>
          ))}
        </ul>
      )}
      <form className="current-add" onSubmit={submit}>
        <input className="priorities-input" value={draft} maxLength={120} placeholder={placeholder} aria-label={label} onChange={(e) => setDraft(e.target.value)} />
        <Button variant="ghost" className="priorities-add" type="submit" disabled={!draft.trim() || items.length >= max}>Add</Button>
      </form>
    </>
  );
}

function CurrentDetail({ circleId, index, current, journeys, plan, total, onChange, onPlan, onPriority }: { circleId: string; index: number; current: Current; journeys: JourneyMap; plan: Plan; total: number; onChange: (j: JourneyMap) => void; onPlan: (p: Plan) => void; onPriority: (key: string, v: number | null) => void }) {
  const circle = CIRCLES.find((c) => c.id === circleId)!;
  const journey = journeys[circleId]!;
  const key = currentKey(circleId, index);
  const currents = allCurrents(journeys, plan);
  const subs = plan.subCurrents.filter((s) => s.parent === key);
  const keys = [key, ...subs.map((s) => subKey(s.id))];
  const drops = plan.drops.filter((d) => d.parent && keys.includes(d.parent));
  const [subDraft, setSubDraft] = useState("");
  const patch = (p: Partial<Current>) => onChange({ ...journeys, [circleId]: { ...journey, currents: updateCurrent(journey.currents, index, p) } });
  const addSub = (event: FormEvent) => {
    event.preventDefault();
    const next = addSubCurrent(plan, key, subDraft);
    if (next) { onPlan(next); setSubDraft(""); }
  };
  return (
    <div className="library-body lib-detail lib-tab-panel">
      <p className="library-section">Circle {circle.num} · {circle.name}</p>
      <input className="lib-detail-title" value={current.text} maxLength={120} aria-label="Current" onChange={(e) => patch({ text: e.target.value })} />
      <div className="lib-field"><span>Priority</span><PriorityChip value={current.priority} total={total} label={current.text} onSet={(v) => onPriority(key, v)} /></div>

      <section className="lib-section-card">
        <h3>Point A <small>where you are now</small></h3>
        <textarea className="priorities-input lib-textarea" value={current.pointA} maxLength={280} placeholder="Where are you today with this?" onChange={(e) => patch({ pointA: e.target.value })} />
        <h3>Point B <small>the next milestone</small></h3>
        <textarea className="priorities-input lib-textarea" value={current.pointB} maxLength={280} placeholder="What does reaching it look like?" onChange={(e) => patch({ pointB: e.target.value })} />
      </section>

      <section className="lib-section-card">
        <h3>Currents within <small>up to {MAX_SUB_CURRENTS}</small></h3>
        {subs.length > 0 && (
          <ul className="lib-list lib-list-sm">
            {subs.map((s) => (
              <li key={s.id} className="lib-current lib-current-sub">
                <PriorityChip value={s.priority} total={total} label={s.text} onSet={(v) => onPriority(subKey(s.id), v)} />
                <span className="lib-current-main"><span className="lib-card-title">{s.text}</span></span>
                <button type="button" className="lib-drop-remove" aria-label={`Remove ${s.text}`} onClick={() => onPlan(removeSubCurrent(plan, s.id))}><X aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        )}
        {subs.length < MAX_SUB_CURRENTS && (
          <form className="current-add" onSubmit={addSub}>
            <input className="priorities-input" value={subDraft} maxLength={120} placeholder="Add a current within this one…" aria-label="Add a current within this one" onChange={(e) => setSubDraft(e.target.value)} />
            <Button variant="ghost" className="priorities-add" type="submit" disabled={!subDraft.trim()}>Add</Button>
          </form>
        )}
      </section>

      <section className="lib-section-card">
        <h3>Drops <small>small actions that move you</small></h3>
        {(drops.length > 0 || current.drops.length > 0) && (
          <ul className="lib-list lib-list-sm">
            {current.drops.map((text, i) => (
              <li key={`l${i}`} className="lib-drop"><div className="lib-drop-line"><span className="lib-drop-main"><span className="lib-drop-dot" aria-hidden="true" /><span className="lib-row-title">{text}</span></span>
                <button type="button" className="lib-drop-remove" aria-label={`Remove ${text}`} onClick={() => patch({ drops: removeListItem(current.drops, i) })}><X aria-hidden="true" /></button></div></li>
            ))}
            {drops.map((d) => <DropRow key={d.id} drop={d} plan={plan} currents={currents} onPlan={onPlan} />)}
          </ul>
        )}
        <NewDropForm plan={plan} currents={currents} onPlan={onPlan} defaultParent={key} />
      </section>

      <section className="lib-section-card">
        <h3>The Lake <small>how it will feel</small></h3>
        {journey.feelings.length > 0 && <p className="lib-lake-feelings">{journey.feelings.join(" · ")}</p>}
        <p className="lib-lake">{journey.lake || "Your lake statement appears once you finish this circle."}</p>
      </section>

      <section className="lib-section-card">
        <h3>The River <small>what stands in the way</small></h3>
        <ListEditor label="Add something in the way" items={current.blocks} max={MAX_BLOCKS} placeholder="e.g. fear of being seen" onChange={(blocks) => patch({ blocks })} />
      </section>
    </div>
  );
}
