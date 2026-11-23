import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Fragment, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { useNextCall } from "@/hooks/use-next-call";
import { movedPosition, nextPosition, splitTasks, type Task } from "@/lib/tasks";
import "@/todo.css";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Today · The Mystic Method app" },
      { name: "description", content: "A simple daily list for what you're moving toward, built on The Mystic Method." },
      { property: "og:title", content: "The Mystic Method app" },
      { property: "og:description", content: "A simple daily list for what you're moving toward." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AppPage,
});

const KEY = ["tasks"];

function Drop({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5C9 7 5.5 10.6 5.5 14.6a6.5 6.5 0 0 0 13 0C18.5 10.6 15 7 12 2.5Z" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function CallCard() {
  const call = useNextCall();
  return (
    <aside className="td-call">
      <p>Learn The Mystic Method on a free live call.</p>
      <small>{call.pending ? "The next call will be announced soon." : call.shortLabel}</small>
      <p style={{ marginTop: ".6rem" }}><Link to="/live" search={{ v: "quiet" }}>Learn more</Link></p>
    </aside>
  );
}

function AppPage() {
  const session = useSession();
  if (session === undefined) return <main className="td" />;
  if (!session) {
    return (
      <main className="td"><div className="td-wrap">
        <header className="td-head"><Link to="/" className="td-brand">The Mystic Method</Link></header>
        <h1 className="td-title">What are you moving toward today?</h1>
        <p className="td-sub">A simple list for the things you want to do, saved wherever you sign in. We'll grow it together over time.</p>
        <Link to="/auth" className="td-btn" style={{ display: "inline-block", textDecoration: "none" }}>Create your free account</Link>
        <p className="td-foot" style={{ textAlign: "left" }}>Already have one? <Link to="/auth">Sign in</Link></p>
        <CallCard />
      </div></main>
    );
  }
  return <TaskList userId={session.user.id} />;
}

function TaskList({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);
  const { data: tasks = [], isError } = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data, error } = await supabase.from("tasks").select("id,title,done,done_at,position,created_at").order("position");
      if (error) throw error;
      return data as Task[];
    },
  });
  const { open, done } = splitTasks(tasks);

  const patch = (fn: (t: Task[]) => Task[]) => qc.setQueryData<Task[]>(KEY, old => fn(old ?? []));
  const sync = () => void qc.invalidateQueries({ queryKey: KEY });

  const add = useMutation({
    mutationFn: async (t: Task) => { const { error } = await supabase.from("tasks").insert({ id: t.id, title: t.title, position: t.position, user_id: userId }); if (error) throw error; },
    onMutate: t => patch(l => [...l, t]), onSettled: sync,
  });
  const update = useMutation({
    mutationFn: async ({ id, ...v }: Partial<Task> & { id: string }) => { const { error } = await supabase.from("tasks").update({ ...v, updated_at: new Date().toISOString() }).eq("id", id); if (error) throw error; },
    onMutate: ({ id, ...v }) => patch(l => l.map(t => (t.id === id ? { ...t, ...v } : t))), onSettled: sync,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("tasks").delete().eq("id", id); if (error) throw error; },
    onMutate: id => patch(l => l.filter(t => t.id !== id)), onSettled: sync,
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    const v = title.trim().slice(0, 500);
    if (!v) return;
    add.mutate({ id: crypto.randomUUID(), title: v, done: false, done_at: null, position: nextPosition(open), created_at: new Date().toISOString() });
    setTitle("");
  }
  const toggle = (t: Task) => update.mutate({ id: t.id, done: !t.done, done_at: t.done ? null : new Date().toISOString(), ...(t.done ? { position: nextPosition(open) } : {}) });
  const move = (id: string, dir: -1 | 1) => { const p = movedPosition(open, id, dir); if (p !== null) update.mutate({ id, position: p }); };

  const row = (t: Task, i: number) => {
    return (
      <li className={`td-item${t.done ? " done" : ""}`}>
        <button className="td-check" onClick={() => toggle(t)} aria-label={t.done ? `Mark "${t.title}" not done` : `Complete "${t.title}"`}><Drop filled={t.done} /></button>
        {editing === t.id ? (
          <input className="td-edit" autoFocus defaultValue={t.title} aria-label="Edit task" maxLength={500}
            onBlur={e => { const v = e.target.value.trim(); if (v && v !== t.title) update.mutate({ id: t.id, title: v }); setEditing(null); }}
            onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setEditing(null); }} />
        ) : (
          <button className="td-text" onClick={() => setEditing(t.id)}>{t.title}</button>
        )}
        <span className="td-tools">
          {!t.done && <>
            <button aria-label="Move up" disabled={i === 0} onClick={() => move(t.id, -1)}><ArrowUp size={16} /></button>
            <button aria-label="Move down" disabled={i === open.length - 1} onClick={() => move(t.id, 1)}><ArrowDown size={16} /></button>
          </>}
          <button aria-label="Delete" onClick={() => remove.mutate(t.id)}><Trash2 size={16} /></button>
        </span>
      </li>
    );
  };

  return (
    <main className="td"><div className="td-wrap">
      <header className="td-head">
        <Link to="/" className="td-brand">The Mystic Method</Link>
        <button className="td-link" onClick={() => { qc.clear(); void supabase.auth.signOut(); }}>Sign out</button>
      </header>
      <h1 className="td-title">Today</h1>
      <p className="td-sub">{open.length ? `${open.length} to do` : "Nothing on your list yet."}</p>
      <form className="td-add" onSubmit={submit}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Add a task…" aria-label="New task" maxLength={500} />
        <button className="td-btn" disabled={!title.trim()}>Add</button>
      </form>
      {isError && <p className="td-msg" role="alert">Your list couldn't load. Please refresh.</p>}
      {open.length === 0 && !isError
        ? <p className="td-empty">Every current begins with a single drop. What's one thing you'd like to do?</p>
        : <ul className="td-list">{open.map((t, i) => <Fragment key={t.id}>{row(t, i)}</Fragment>)}</ul>}
      {done.length > 0 && <>
        <button className="td-done-toggle" aria-expanded={showDone} onClick={() => setShowDone(s => !s)}>{showDone ? "▾" : "▸"} Done ({done.length})</button>
        {showDone && <ul className="td-list">{done.map((t, i) => <Fragment key={t.id}>{row(t, i)}</Fragment>)}</ul>}
      </>}
      <CallCard />
      <p className="td-foot"><Link to="/app/v1">Earlier version</Link></p>
    </div></main>
  );
}
