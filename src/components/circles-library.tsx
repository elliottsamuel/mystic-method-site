import { useState, type FormEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  addListItem,
  assignPriority,
  CIRCLES,
  MAX_BLOCKS,
  MAX_DROPS,
  rankedCurrents,
  removeListItem,
  updateCurrent,
  type Current,
  type JourneyMap,
  type RankedCurrent,
} from "@/lib/circles";

export type LibraryTab = "currents" | "circles" | "drops";

const TABS: { id: LibraryTab; label: string }[] = [
  { id: "currents", label: "Currents" },
  { id: "circles", label: "Circles" },
  { id: "drops", label: "Drops" },
];

interface Props {
  tab: LibraryTab;
  journeys: JourneyMap;
  onTab: (tab: LibraryTab) => void;
  onChange: (journeys: JourneyMap) => void;
  onClose: () => void;
}

/** The organized view of everything: Currents by priority, Circles, and Drops. */
export function CirclesLibrary({ tab, journeys, onTab, onChange, onClose }: Props) {
  const [detail, setDetail] = useState<{ circleId: string; index: number } | null>(null);
  const ranked = rankedCurrents(journeys);
  const open = (item: RankedCurrent) => setDetail({ circleId: item.circle.id, index: item.index });
  const active = detail ? ranked.find((r) => r.circle.id === detail.circleId && r.index === detail.index) : undefined;

  return (
    <div className="library" role="dialog" aria-modal="true" aria-label="Your currents">
      <header className="library-head">
        <p className="library-brand">The Mystic Method</p>
        <button type="button" className="library-close" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
      </header>
      {active ? (
        <CurrentDetail
          item={active}
          total={ranked.length}
          journeys={journeys}
          onChange={onChange}
          onBack={() => setDetail(null)}
        />
      ) : (
        <>
          <div className="library-tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`library-tab${tab === t.id ? " active" : ""}`} onClick={() => onTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="library-body" role="tabpanel">
            {ranked.length === 0 ? (
              <p className="library-empty">Your currents will gather here. Open a circle on the home screen to begin.</p>
            ) : tab === "currents" ? (
              <CurrentsTab ranked={ranked} onOpen={open} />
            ) : tab === "circles" ? (
              <CirclesTab journeys={journeys} ranked={ranked} onOpen={open} />
            ) : (
              <DropsTab ranked={ranked} onOpen={open} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

function rankLabel(item: RankedCurrent) {
  return item.current.priority ? `#${item.current.priority}` : "—";
}

function CurrentsTab({ ranked, onOpen }: { ranked: RankedCurrent[]; onOpen: (item: RankedCurrent) => void }) {
  const top = ranked.slice(0, 5);
  const rest = ranked.slice(5);
  return (
    <>
      <p className="library-section">Top five</p>
      <ul className="lib-list">
        {top.map((item) => (
          <li key={`${item.circle.id}-${item.index}`}>
            <button type="button" className="lib-card lib-card-lg" onClick={() => onOpen(item)}>
              <span className="lib-rank">{rankLabel(item)}</span>
              <span className="lib-card-main">
                <span className="lib-card-title">{item.current.text}</span>
                <span className="lib-card-meta">Circle {item.circle.num} · {item.circle.name} · {item.current.drops.length} {item.current.drops.length === 1 ? "drop" : "drops"}</span>
              </span>
              <ChevronRight aria-hidden="true" className="lib-chevron" />
            </button>
          </li>
        ))}
      </ul>
      {rest.length > 0 && (
        <>
          <p className="library-section">Everything else</p>
          <ul className="lib-list lib-list-sm">
            {rest.map((item) => (
              <li key={`${item.circle.id}-${item.index}`}>
                <button type="button" className="lib-row" onClick={() => onOpen(item)}>
                  <span className="lib-rank-sm">{rankLabel(item)}</span>
                  <span className="lib-row-title">{item.current.text}</span>
                  <span className="lib-row-meta">{item.circle.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function CirclesTab({ journeys, ranked, onOpen }: { journeys: JourneyMap; ranked: RankedCurrent[]; onOpen: (item: RankedCurrent) => void }) {
  const [openCircle, setOpenCircle] = useState<string | null>(CIRCLES.find((c) => journeys[c.id])?.id ?? null);
  const [peek, setPeek] = useState<string | null>(null);
  return (
    <ul className="lib-list">
      {CIRCLES.map((circle) => {
        const journey = journeys[circle.id];
        const items = ranked.filter((r) => r.circle.id === circle.id).sort((a, b) => a.index - b.index);
        const isOpen = openCircle === circle.id;
        return (
          <li key={circle.id} className={`lib-circle${isOpen ? " open" : ""}`}>
            <button type="button" className="lib-circle-head" aria-expanded={isOpen} onClick={() => setOpenCircle(isOpen ? null : circle.id)}>
              <span className="lib-circle-num">{circle.num}</span>
              <span className="lib-card-main">
                <span className="lib-card-title">{circle.name}</span>
                <span className="lib-card-meta">{journey?.lake || "Not explored yet"}</span>
              </span>
              <ChevronDown aria-hidden="true" className="lib-chevron lib-chevron-down" />
            </button>
            {isOpen && (
              <div className="lib-circle-body">
                {items.length === 0 ? (
                  <p className="library-empty">No currents in this circle yet.</p>
                ) : (
                  items.map((item) => {
                    const key = `${circle.id}-${item.index}`;
                    const peeking = peek === key;
                    return (
                      <div key={key} className={`lib-peek${peeking ? " open" : ""}`}>
                        <button type="button" className="lib-row" aria-expanded={peeking} onClick={() => setPeek(peeking ? null : key)}>
                          <span className="lib-rank-sm">{rankLabel(item)}</span>
                          <span className="lib-row-title">{item.current.text}</span>
                        </button>
                        {peeking && (
                          <div className="lib-peek-body">
                            <p><strong>Point A</strong> {item.current.pointA || "Not defined yet"}</p>
                            <p><strong>Point B</strong> {item.current.pointB || "Not defined yet"}</p>
                            <p><strong>Drops</strong> {item.current.drops.length}</p>
                            <Button variant="ghost" className="guide-next lib-open" onClick={() => onOpen(item)}>Open current</Button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function DropsTab({ ranked, onOpen }: { ranked: RankedCurrent[]; onOpen: (item: RankedCurrent) => void }) {
  const withDrops = ranked.filter((r) => r.current.drops.length > 0);
  if (withDrops.length === 0) return <p className="library-empty">No drops yet. Drops are the small actions that move a current forward. Open a current to add one.</p>;
  return (
    <ul className="lib-list">
      {withDrops.map((item) => (
        <li key={`${item.circle.id}-${item.index}`} className="lib-drops">
          <button type="button" className="lib-drops-head" onClick={() => onOpen(item)}>
            <span className="lib-card-title">{item.current.text}</span>
            <span className="lib-card-meta">Circle {item.circle.num} · {item.circle.name}</span>
          </button>
          <ul className="lib-drop-items">
            {item.current.drops.map((drop, i) => <li key={`${drop}-${i}`}>{drop}</li>)}
          </ul>
        </li>
      ))}
    </ul>
  );
}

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

function CurrentDetail({ item, total, journeys, onChange, onBack }: { item: RankedCurrent; total: number; journeys: JourneyMap; onChange: (j: JourneyMap) => void; onBack: () => void }) {
  const { circle, index, current } = item;
  const journey = journeys[circle.id]!;
  const patch = (p: Partial<Current>) => onChange({ ...journeys, [circle.id]: { ...journey, currents: updateCurrent(journey.currents, index, p) } });
  return (
    <div className="library-body lib-detail">
      <button type="button" className="lib-back" onClick={onBack}><ChevronLeft aria-hidden="true" /> All currents</button>
      <p className="library-section">Circle {circle.num} · {circle.name}</p>
      <input className="lib-detail-title" value={current.text} maxLength={120} aria-label="Current" onChange={(e) => patch({ text: e.target.value })} />
      <label className="lib-field lib-priority">
        <span>Priority</span>
        <select
          value={current.priority ?? ""}
          onChange={(e) => onChange(assignPriority(journeys, circle.id, index, e.target.value ? Number(e.target.value) : null))}
        >
          <option value="">Not ranked</option>
          {Array.from({ length: Math.max(total, 1) }, (_, i) => <option key={i + 1} value={i + 1}>#{i + 1}</option>)}
        </select>
      </label>

      <section className="lib-section-card">
        <h3>Point A <small>where you are now</small></h3>
        <textarea className="priorities-input lib-textarea" value={current.pointA} maxLength={280} placeholder="Where are you today with this?" onChange={(e) => patch({ pointA: e.target.value })} />
        <h3>Point B <small>the next milestone</small></h3>
        <textarea className="priorities-input lib-textarea" value={current.pointB} maxLength={280} placeholder="What does reaching it look like?" onChange={(e) => patch({ pointB: e.target.value })} />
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

      <section className="lib-section-card">
        <h3>Drops <small>small actions that move you</small></h3>
        <ListEditor label="Add a drop" items={current.drops} max={MAX_DROPS} placeholder="Add a drop…" onChange={(drops) => patch({ drops })} />
      </section>
    </div>
  );
}
