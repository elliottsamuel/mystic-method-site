import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion, Reorder, useDragControls, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, CalendarDays, Check, ChevronDown, ChevronRight, GripVertical, Plus, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { useNextCall } from "@/hooks/use-next-call";
import { liveSignupRecord } from "@/lib/live";
import logo from "@/assets/mystic-wordmark.png";
import { emptyPath, GUEST_TASK_KEY, movedPosition, nextPosition, readGuestTasks, shouldPromptAccount, splitTasks, type Task } from "@/lib/tasks";
import "@/todo.css";

export const Route = createFileRoute("/app")({
  validateSearch: (search: Record<string, unknown>): { call?: boolean } => ({ call: search['call'] === true || search['call'] === 'true' }),
  head: () => ({ meta: [
    { title: "Your items · The Mystic Method" },
    { name: "description", content: "Find your next step. Capture outcomes, clarify where you are, and visualize a five-part path with The Mystic Method." },
    { property: "og:title", content: "Your items · The Mystic Method" },
    { property: "og:description", content: "A calm place to clarify your goals and take your next step. No account needed to begin." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: AppPage,
});

function ItemRow({ item, index, count, edit, toggle, move }: { item: Task; index: number; count: number; edit: () => void; toggle: () => void; move: (dir: -1 | 1) => void }) {
  const controls = useDragControls();
  const reduced = useReducedMotion();
  return <Reorder.Item value={item} dragListener={false} dragControls={controls} className={`mi-item${item.done ? " mi-complete" : ""}`} layout initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }} transition={{ duration: reduced ? 0 : .22 }}>
    <Button variant="ghost" size="icon" className="mi-check" onClick={toggle} aria-label={item.done ? `Reopen ${item.title}` : `Complete ${item.title}`} title={item.done ? "Reopen item" : "Complete item"}>{item.done ? <Check size={16} /> : <span />}</Button>
    <Button variant="ghost" className="mi-item-main" onClick={edit}>
      <span className="mi-item-title">{item.title}</span>
      {(item.due_date || item.path_steps.some(Boolean)) && <span className="mi-item-meta">{item.due_date && <span><CalendarDays size={12} />{new Date(`${item.due_date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>}{item.path_steps.some(Boolean) && <span>{item.path_steps.filter(Boolean).length}/5 steps</span>}</span>}
    </Button>
    {!item.done && <div className="mi-reorder"><div className="mi-arrows"><Button variant="ghost" size="icon" aria-label={`Move ${item.title} up`} title="Move up" disabled={index === 0} onClick={() => move(-1)}><ArrowUp size={13} /></Button><Button variant="ghost" size="icon" aria-label={`Move ${item.title} down`} title="Move down" disabled={index === count - 1} onClick={() => move(1)}><ArrowDown size={13} /></Button></div><Button variant="ghost" size="icon" className="mi-grip" aria-label={`Reorder ${item.title}`} title="Drag to reorder" onPointerDown={e => controls.start(e)}><GripVertical size={17} /></Button></div>}
    {item.done && <ChevronRight size={16} className="mi-muted" />}
  </Reorder.Item>;
}

function AppPage() {
  const session = useSession();
  const call = useNextCall();
  const search = Route.useSearch();
  const qc = useQueryClient();
  const userId = session?.user.id;
  const key = ["tasks", userId ?? "guest"];
  const [guest, setGuest] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);
  const [editor, setEditor] = useState<Task | "new" | null>(null);
  const [account, setAccount] = useState(false);
  const [callOpen, setCallOpen] = useState(search.call ?? false);
  const [loopStatus, setLoopStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [showDone, setShowDone] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (search.call) setCallOpen(true); }, [search.call]);
  useEffect(() => {
    const email = session?.user.email;
    if (!callOpen || !email) return;
    let active = true;
    setLoopStatus("saving");
    void supabase.from("waitlist_signups").insert(liveSignupRecord(email)).then(({ error }) => {
      if (active) setLoopStatus(error && error.code !== "23505" ? "error" : "saved");
    });
    return () => { active = false; };
  }, [callOpen, session?.user.email]);
  useEffect(() => {
    try { setGuest(readGuestTasks(localStorage.getItem(GUEST_TASK_KEY))); } catch { setError("This browser can't save your items. Please enable browser storage."); }
    setReady(true);
  }, []);
  const { data: cloud = [], isPending, isError } = useQuery({
    queryKey: key, enabled: !!userId && ready,
    queryFn: async () => {
      if (!userId) return [];
      const local = readGuestTasks(localStorage.getItem(GUEST_TASK_KEY));
      if (local.length) {
        const { error } = await supabase.from("tasks").upsert(local.map(t => ({ ...t, user_id: userId })), { onConflict: "id", ignoreDuplicates: true });
        if (error) throw error;
        localStorage.removeItem(GUEST_TASK_KEY);
        setGuest([]);
      }
      const { data, error } = await supabase.from("tasks").select("id,title,done,done_at,position,created_at,point_a,due_date,barriers,path_steps").eq("user_id", userId).order("position");
      if (error) throw error;
      return data as Task[];
    },
  });
  const tasks = userId ? cloud : guest;
  const { open, done } = splitTasks(tasks);
  const saveCloud = useMutation({
    mutationFn: async ({ items, deleted }: { items: Task[]; deleted?: string }) => {
      if (!userId) throw new Error("Sign in to save");
      if (deleted) { const { error } = await supabase.from("tasks").delete().eq("id", deleted).eq("user_id", userId); if (error) throw error; }
      else { const { error } = await supabase.from("tasks").upsert(items.map(t => ({ ...t, user_id: userId, updated_at: new Date().toISOString() }))); if (error) throw error; }
    },
    onMutate: async ({ items }) => { await qc.cancelQueries({ queryKey: key }); const previous = qc.getQueryData<Task[]>(key); qc.setQueryData(key, items); return { previous }; },
    onError: (_e, _v, context) => { qc.setQueryData(key, context?.previous ?? []); setError("That change couldn't be saved. Please try again."); },
    onSettled: () => { void qc.invalidateQueries({ queryKey: key }); },
  });
  function persist(items: Task[], deleted?: string) {
    setError("");
    if (userId) { saveCloud.mutate({ items, ...(deleted ? { deleted } : {}) }); return; }
    try { localStorage.setItem(GUEST_TASK_KEY, JSON.stringify(items)); setGuest(items); }
    catch { setError("Your items couldn't be saved on this browser. Please try again."); }
  }
  function save(item: Task, isNew: boolean) {
    persist(isNew ? [...tasks, item] : tasks.map(t => t.id === item.id ? item : t));
    setEditor(null);
    if (isNew && !userId) {
      try {
        const count = Number(localStorage.getItem("mm-items-created") ?? tasks.length) + 1;
        localStorage.setItem("mm-items-created", String(count));
        if (shouldPromptAccount(count, localStorage.getItem("mm-account-prompted") === "yes")) { localStorage.setItem("mm-account-prompted", "yes"); setAccount(true); }
      } catch { /* Item save reports storage failures above. */ }
    }
  }
  const move = (t: Task, dir: -1 | 1) => { const position = movedPosition(open, t.id, dir); if (position !== null) persist(tasks.map(x => x.id === t.id ? { ...x, position } : x)); };
  const toggle = (t: Task) => persist(tasks.map(x => x.id === t.id ? { ...x, done: !x.done, done_at: x.done ? null : new Date().toISOString(), ...(x.done ? { position: nextPosition(open) } : {}) } : x));
  const reorder = (items: Task[]) => persist([...items.map((t, i) => ({ ...t, position: i })), ...done]);
  const busy = !ready || (!!userId && isPending);
  return <main className="td mi"><div className="mi-wrap">
    <header className="mi-head"><Link to="/" className="mi-brand"><img src={logo} alt="The Mystic Method" width={1536} height={1024} /></Link><Button variant="ghost" size="icon" className="mi-account" aria-label={userId ? "Your account" : "Create account or sign in"} title={userId ? "Your account" : "Create account or sign in"} onClick={() => setAccount(true)}><UserRound size={19} />{userId && <span className="mi-account-dot" />}</Button></header>
    <section className="mi-items"><div className="mi-section-head"><h1>Your items</h1><span>{open.length ? String(open.length).padStart(2, "0") : ""}</span></div>
      {(error || isError) && <p className="td-msg" role="alert">{error || "Your saved items couldn't load. Please try refreshing."}</p>}
      {busy ? <div className="mi-loading" role="status">Loading your items…</div> : <>
        {!open.length && <motion.div className="mi-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><h2>{done.length ? "A little room for what's next." : "Every path begins somewhere."}</h2><p>{done.length ? "Your completed items are saved below." : "What's one thing you'd like to move toward?"}</p></motion.div>}
        <Reorder.Group axis="y" values={open} onReorder={reorder} className="mi-list"><AnimatePresence initial={false}>{open.map((t, i) => <ItemRow key={t.id} item={t} index={i} count={open.length} edit={() => setEditor(t)} toggle={() => toggle(t)} move={dir => move(t, dir)} />)}</AnimatePresence></Reorder.Group>
        {!!done.length && <><Button variant="ghost" className="mi-done-toggle" onClick={() => setShowDone(!showDone)} aria-expanded={showDone}><ChevronDown size={15} className={showDone ? "mi-rotate" : ""} />Completed <span>{done.length}</span></Button><AnimatePresence>{showDone && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mi-done-list"><Reorder.Group axis="y" values={done} onReorder={() => {}} className="mi-list">{done.map((t, i) => <ItemRow key={t.id} item={t} index={i} count={done.length} edit={() => setEditor(t)} toggle={() => toggle(t)} move={() => {}} />)}</Reorder.Group></motion.div>}</AnimatePresence></>}
      </>}
    </section>
    <footer className="mi-footer"><Button variant="ghost" className="mi-call-trigger" onClick={() => setCallOpen(true)}>Practice together <span>Join a live call <ChevronRight size={12} /></span></Button></footer>
    <div className="mi-add-dock"><Button className="mi-add" disabled={busy} onClick={() => setEditor("new")}><Plus size={26} strokeWidth={1.5} />Add New Item</Button></div>
    <Dialog open={account} onOpenChange={setAccount}><DialogContent className="mi-dialog mi-account-dialog" overlayClassName="mi-overlay" onOpenAutoFocus={e => e.preventDefault()}><DialogTitle className="mi-dialog-title">{userId ? "Your account" : "Create an account to track your progress towards your goals."}</DialogTitle><DialogDescription className={userId ? "mi-description" : "sr-only"}>{userId ? session?.user.email : "Create an account or sign in."}</DialogDescription>{userId ? <Button className="mi-save" onClick={async () => { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); setAccount(false); }}>Sign out</Button> : <><Button asChild className="mi-save"><Link to="/auth" search={{ mode: "signup", next: "app" }}>Create Account</Link></Button><Button asChild variant="ghost" className="mi-not-now"><Link to="/auth" search={{ mode: "signin", next: "app" }}>Sign In</Link></Button></>}</DialogContent></Dialog>
    <Dialog open={callOpen} onOpenChange={setCallOpen}><DialogContent className="mi-dialog mi-call-sheet" overlayClassName="mi-overlay" onOpenAutoFocus={e => e.preventDefault()}><div className="mi-sheet-handle" aria-hidden="true" /><CalendarDays className="mi-call-icon" size={25} /><DialogTitle className="mi-dialog-title">Join a live call</DialogTitle><DialogDescription className="mi-description mi-call-time">{call.pending ? "The next call will be announced soon." : call.shortLabel}</DialogDescription>{session === undefined ? <p className="mi-description" role="status">Checking your account…</p> : userId ? <><p className="mi-description" role="status">{loopStatus === "saved" ? "You'll receive an email when the next call is announced. You can also check here for the latest date and time." : loopStatus === "error" ? "We couldn't add you to call updates. Please close this sheet and try again. You can also check here for the next call." : "Adding you to the loop…"}</p>{!call.pending && <Button asChild className="mi-save"><Link to="/callprep">Prepare for the call</Link></Button>}</> : <><p className="mi-description">Create an account to be in the loop for the next call.</p><Button asChild className="mi-save"><Link to="/auth" search={{ mode: "signup", next: "call" }}>Create Account</Link></Button><Button asChild variant="ghost" className="mi-not-now"><Link to="/auth" search={{ mode: "signin", next: "call" }}>Sign In</Link></Button></>}</DialogContent></Dialog>
    <Dialog open={editor !== null} onOpenChange={v => { if (!v) setEditor(null); }}>{editor !== null && <ItemEditor key={editor === "new" ? "new" : editor.id} item={editor === "new" ? null : editor} position={nextPosition(open)} onSave={save} onDelete={id => { persist(tasks.filter(t => t.id !== id), id); setEditor(null); }} />}</Dialog>
  </div></main>;
}

function ItemEditor({ item, position, onSave, onDelete }: { item: Task | null; position: number; onSave: (t: Task, isNew: boolean) => void; onDelete: (id: string) => void }) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [pointA, setPointA] = useState(item?.point_a ?? "");
  const [date, setDate] = useState(item?.due_date ?? "");
  const [barriers, setBarriers] = useState(item?.barriers ?? "");
  const [steps, setSteps] = useState(item?.path_steps ?? emptyPath());
  const [confirmDelete, setConfirmDelete] = useState(false);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ ...(item ?? { id: crypto.randomUUID(), done: false, done_at: null, position, created_at: new Date().toISOString() }), title: title.trim(), point_a: pointA.trim(), due_date: date || null, barriers: barriers.trim(), path_steps: steps.map(s => s.trim()) }, !item);
  }
  return <DialogContent className="mi-dialog mi-sheet" overlayClassName="mi-overlay" onOpenAutoFocus={e => e.preventDefault()}><div className="mi-sheet-handle" aria-hidden="true" /><DialogTitle className="mi-dialog-title">{item ? "Your path" : "A new beginning"}</DialogTitle><DialogDescription className="mi-description">{item ? "Clarify your outcome. Find your next step." : "Start with where you'd like to be."}</DialogDescription>
    <form onSubmit={submit} className="mi-form"><div className="mi-editor-scroll">
      <label className="mi-label" htmlFor="mi-b"><span className="mi-point">B</span><span>Point B<small>Desired outcome</small></span></label><textarea id="mi-b" className="mi-input mi-outcome" rows={2} required maxLength={500} placeholder="What would you like to accomplish?" value={title} onChange={e => setTitle(e.target.value)} />
      <label className="mi-label" htmlFor="mi-a"><span className="mi-point mi-point-a">A</span><span>Point A<small>Where are you now in regards to this goal?</small></span></label><textarea id="mi-a" className="mi-input" rows={2} maxLength={5000} placeholder="Your starting point…" value={pointA} onChange={e => setPointA(e.target.value)} />
      <label className="mi-date-label" htmlFor="mi-date"><CalendarDays size={17} />Assign a date <span>Optional</span></label><input id="mi-date" className="mi-input mi-date" type="date" value={date} onChange={e => setDate(e.target.value)} />
      {item && <section className="mi-path"><h2>Visualize the path <span>5 steps</span></h2><label htmlFor="mi-barriers" className="mi-field-label">What are your biggest barriers?</label><textarea id="mi-barriers" className="mi-input" rows={2} maxLength={5000} placeholder="What's standing in your way?" value={barriers} onChange={e => setBarriers(e.target.value)} /><p className="mi-field-label mi-step-intro">What needs to happen to reach Point B?</p><div className="mi-steps">{steps.map((s, i) => <label className="mi-step" key={i}><span>{String(i + 1).padStart(2, "0")}</span><textarea className="mi-input" rows={2} maxLength={2000} aria-label={`Path step ${i + 1}`} placeholder={`Step ${i + 1}`} value={s} onChange={e => setSteps(old => old.map((v, n) => n === i ? e.target.value : v))} /></label>)}</div></section>}
    </div><div className="mi-sheet-actions">{item && <Button type="button" variant="ghost" size="icon" className="mi-delete" aria-label={confirmDelete ? "Confirm delete item" : "Delete item"} title={confirmDelete ? "Tap again to delete" : "Delete item"} onClick={() => { if (confirmDelete) onDelete(item.id); else setConfirmDelete(true); }}>{confirmDelete ? <Check size={18} /> : <Trash2 size={18} />}</Button>}{confirmDelete && <span className="mi-delete-note">Tap again to delete</span>}<Button type="submit" className="mi-save" disabled={!title.trim()}>{item ? "Save changes" : "Create item"}{!item && <Plus size={18} />}</Button></div></form>
  </DialogContent>;
}
