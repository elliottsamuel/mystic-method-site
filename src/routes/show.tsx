import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowLeft, AudioLines, Music2, Pause, Play, Sparkles, Volume2, VolumeX, Zap } from "lucide-react";
import showStage from "@/assets/mystic-show-stage.jpg";
import soundtrackAsset from "@/assets/the-mystic-method.mp3.asset.json";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/show")({
  head: () => ({ meta: [
    { title: "The Mystic Method Show — Episode One Coming Soon" },
    { name: "description", content: "The game show where everybody wins and the points make no sense. Join the live audience for The Mystic Method." },
    { property: "og:title", content: "The Mystic Method Show — Episode One Coming Soon" },
    { property: "og:description", content: "An offbeat game show where everyone plays together to find the answer that was inside them all along." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ShowPage,
});

const rounds = [
  { name: "See Your Destination", note: "Get Clear on Where You’re Going." },
  { name: "Visualize the Path", note: "Discover How Resourceful You Actually Are." },
  { name: "Feel the Transformation", note: "Your Breathwork Guide Brings the Vibes." },
  { name: "Act Like the River", note: "Follow the Pathless Path." },
  { name: "Be Yourself", note: "Your Mother Would Be Proud." },
] as const;

const pointEvents = [
  ["+400", "solved the pricing problem"],
  ["+10,000", "excellent sneeze"],
  ["+7", "vibes"],
  ["+808", "trusted the weird idea"],
  ["+33", "asked the honest question"],
  ["+1,984", "dramatic entrance"],
] as const;

const highIdeas = [
  "What would you do if it were easy?",
  "Ask the version of you who already did it.",
  "What if the obstacle is actually the invitation?",
  "Make the idea ten times stranger—then keep the useful part.",
  "Whose permission are you waiting for?",
] as const;

const breathPatterns = {
  box: {
    label: "Box Breathing",
    short: "Four sides",
    phases: [
      { label: "Breathe in", duration: 5 },
      { label: "Hold", duration: 5 },
      { label: "Breathe out", duration: 5 },
      { label: "Hold", duration: 5 },
    ],
  },
  three: {
    label: "Three-Part",
    short: "5 · 5 · 10",
    phases: [
      { label: "Breathe in", duration: 5 },
      { label: "Hold", duration: 5 },
      { label: "Breathe out", duration: 10 },
    ],
  },
  easy: {
    label: "In & Out",
    short: "5 in · 5 out",
    phases: [
      { label: "Breathe in", duration: 5 },
      { label: "Breathe out", duration: 5 },
    ],
  },
} as const;

type FormStatus = "idle" | "sending" | "done" | "error";
type BreathMode = keyof typeof breathPatterns;

const playerLevels = [42, 76, 55, 88, 63, 96, 48, 72, 91, 58, 82, 67] as const;

function formatTime(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function ShowPage() {
  const [audienceEmail, setAudienceEmail] = useState("");
  const [audienceStatus, setAudienceStatus] = useState<FormStatus>("idle");
  const [pointIndex, setPointIndex] = useState(0);
  const [ideaIndex, setIdeaIndex] = useState(0);
  const [ideaVisible, setIdeaVisible] = useState(false);
  const [breathMode, setBreathMode] = useState<BreathMode>("box");
  const [breathing, setBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState(0);
  const [breathCount, setBreathCount] = useState(5);
  const [applicationStatus, setApplicationStatus] = useState<FormStatus>("idle");
  const [trackPlaying, setTrackPlaying] = useState(false);
  const [trackTime, setTrackTime] = useState(0);
  const [trackDuration, setTrackDuration] = useState(52.88);
  const [trackVolume, setTrackVolume] = useState(.72);
  const [visualizerOn, setVisualizerOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentPoint = pointEvents[pointIndex] ?? pointEvents[0];
  const activeBreath = breathPatterns[breathMode];
  const activeBreathPhase = activeBreath.phases[breathPhase] ?? activeBreath.phases[0];

  useEffect(() => {
    if (!breathing) return;
    const timer = window.setInterval(() => {
      setBreathCount((count) => {
        if (count > 1) return count - 1;
        const nextPhase = (breathPhase + 1) % activeBreath.phases.length;
        setBreathPhase(nextPhase);
        return activeBreath.phases[nextPhase]?.duration ?? 5;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeBreath.phases, breathPhase, breathing]);

  function selectBreathMode(mode: BreathMode) {
    setBreathMode(mode);
    setBreathing(false);
    setBreathPhase(0);
    setBreathCount(breathPatterns[mode].phases[0].duration);
  }

  async function joinAudience(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!audienceEmail.trim()) return;
    setAudienceStatus("sending");
    const { error } = await supabase.from("waitlist_signups").insert({
      email: audienceEmail.trim().toLowerCase(),
      interest: "general",
    });
    setAudienceStatus(error ? "error" : "done");
  }

  async function submitContestant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setApplicationStatus("sending");
    const { error } = await supabase.from("show_contestant_applications").insert({
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim().toLowerCase(),
      challenge: String(form.get("challenge") ?? "").trim(),
    });
    if (!error) {
      setApplicationStatus("done");
      formElement.reset();
    } else {
      setApplicationStatus("error");
    }
  }

  function awardPoints() {
    setPointIndex((current) => (current + 1 + Math.floor(Math.random() * (pointEvents.length - 1))) % pointEvents.length);
  }

  function summonIdea() {
    setIdeaVisible(false);
    window.setTimeout(() => {
      setIdeaIndex((current) => (current + 1) % highIdeas.length);
      setIdeaVisible(true);
    }, 180);
  }

  async function toggleTrack() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setTrackPlaying(false);
      }
    } else {
      audio.pause();
    }
  }

  function seekTrack(value: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setTrackTime(value);
  }

  function changeVolume(value: number) {
    const audio = audioRef.current;
    setTrackVolume(value);
    if (audio) audio.volume = value;
  }

  return (
    <main className="show-page">
      <header className="show-nav">
        <Link to="/" className="show-home-link"><ArrowLeft aria-hidden="true" /> The Mystic Method</Link>
        <div className={`show-player ${trackPlaying ? "is-playing" : ""} ${visualizerOn ? "visualizer-on" : ""}`}>
          <audio
            ref={audioRef}
            src={soundtrackAsset.url}
            preload="metadata"
            onPlay={() => setTrackPlaying(true)}
            onPause={() => setTrackPlaying(false)}
            onEnded={() => setTrackPlaying(false)}
            onTimeUpdate={(event) => setTrackTime(event.currentTarget.currentTime)}
            onLoadedMetadata={(event) => { setTrackDuration(event.currentTarget.duration); event.currentTarget.volume = trackVolume; }}
          />
          <Button type="button" variant="quiet" className="show-player-transport" aria-label={trackPlaying ? "Pause The Mystic Method" : "Play The Mystic Method"} onClick={toggleTrack}>
            {trackPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </Button>
          <div className="show-player-display">
            <div className="show-player-title"><span>Now playing</span><strong>The Mystic Method</strong></div>
            <div className="show-player-viz" aria-hidden="true">
              {playerLevels.map((level, index) => <i key={index} style={{ "--player-level": `${level}%`, "--player-delay": `${index * -.07}s` } as CSSProperties} />)}
            </div>
            <div className="show-player-timeline">
              <span>{formatTime(trackTime)}</span>
              <input type="range" min="0" max={trackDuration || 0} step=".1" value={Math.min(trackTime, trackDuration)} onChange={(event) => seekTrack(Number(event.target.value))} aria-label="Soundtrack progress" />
              <span>{formatTime(trackDuration)}</span>
            </div>
          </div>
          <div className="show-player-tools">
            <label className="show-player-volume" aria-label="Soundtrack volume">
              {trackVolume === 0 ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              <input type="range" min="0" max="1" step=".05" value={trackVolume} onChange={(event) => changeVolume(Number(event.target.value))} />
            </label>
            <Button type="button" variant="quiet" className="show-player-visualizer" aria-label={`${visualizerOn ? "Turn off" : "Turn on"} soundtrack visualization`} aria-pressed={visualizerOn} onClick={() => setVisualizerOn((value) => !value)}><AudioLines aria-hidden="true" /></Button>
          </div>
        </div>
        <a href="#audience" className="show-nav-cta">Join the audience</a>
      </header>

      <section className="show-hero" aria-labelledby="show-title">
        <img src={showStage} alt="An empty glowing game show stage filled with violet fog" width={1920} height={1280} className="show-stage-photo" />
        <div className="show-stage-shade" aria-hidden="true" />
        <div className="show-spotlight show-spotlight-left" aria-hidden="true" />
        <div className="show-spotlight show-spotlight-right" aria-hidden="true" />
        <div className="show-grain" aria-hidden="true" />
        <div className="show-hero-copy">
          <p className="show-episode">Episode One · Coming Soon</p>
          <h1 id="show-title"><span>The</span> Mystic Method</h1>
          <p className="show-tagline">The game show where everybody wins <span>(and the points make no sense).</span></p>
          <p className="show-host">Mystic, your host</p>
          <a href="#audience" className="show-marquee-cta">Join the Live Audience</a>
        </div>
        <a href="#concept" className="show-scroll-cue" aria-label="Discover the show"><span />On with the show</a>
      </section>

      <section id="concept" className="show-section show-concept">
        <div className="show-kicker">A game with no losers</div>
        <h2>The antidote to <em>Shark Tank.</em></h2>
        <p className="show-lede">One person brings their biggest business or life challenge. Everybody plays together to uncover the answer that was inside them all along.</p>
        <div className="show-concept-notes">
          <p>Nobody competes.<br />Nobody gets eliminated.</p>
          <p>The audience brings expertise, wild ideas, or just a good joke.</p>
          <p>Points go to anyone, for anything Mystic likes.</p>
        </div>
      </section>

      <section className="show-section show-rounds" aria-labelledby="rounds-title">
        <div className="show-section-heading"><p className="show-kicker">Five rounds · One transformation</p><h2 id="rounds-title">How to play</h2></div>
        <ol className="show-round-list">
          {rounds.map((round, index) => (
            <li key={round.name} className={index === 2 ? "is-breathwork" : ""}>
              <span className="show-round-number">0{index + 1}</span>
              <div><h3>{round.name}</h3><p>{round.note}</p></div>
              {index === 2 && <span className="show-round-special">Breathwork round</span>}
            </li>
          ))}
        </ol>
      </section>

      <section className="show-section show-score-section" aria-labelledby="score-title">
        <div className="show-section-heading"><p className="show-kicker">Fairness not guaranteed</p><h2 id="score-title">The Points Board</h2></div>
        <div className="show-scoreboard" aria-live="polite">
          <span className="show-score-value">{currentPoint?.[0]}</span>
          <span className="show-score-reason">{currentPoint?.[1]}</span>
        </div>
        <Button type="button" className="show-action-button" onClick={awardPoints}><Zap aria-hidden="true" /> Award Yourself Points</Button>
      </section>

      <section className="show-section show-idea-section" aria-labelledby="idea-title">
        <div className="show-idea-smoke" aria-hidden="true" />
        <div className="show-section-heading"><p className="show-kicker">After the natural high</p><h2 id="idea-title">The High Idea Machine</h2></div>
        <div className={`show-idea-output ${ideaVisible ? "is-visible" : ""}`} aria-live="polite">
          {ideaVisible ? <p>“{highIdeas[ideaIndex]}”</p> : <p className="show-idea-idle">Something is waiting in the fog.</p>}
        </div>
        <Button type="button" className="show-action-button show-action-teal" onClick={summonIdea}><Sparkles aria-hidden="true" /> Summon a High Idea</Button>
      </section>

      <section className="show-section show-not-usual">
        <p className="show-kicker">Not your usual game show</p>
        <div className="show-versus">
          <div><p>Other shows</p><h2>Compete.<br />Judge.<br />Eliminate.</h2></div>
          <span aria-hidden="true">versus</span>
          <div><p>The Mystic Method</p><h2>Cooperate.<br />Breathe.<br />Get weird.<br />Discover.</h2></div>
        </div>
      </section>

      <section className="show-section show-band" aria-labelledby="band-title">
        <div className="show-band-light" aria-hidden="true" />
        <Music2 className="show-band-icon" aria-hidden="true" />
        <p className="show-kicker">Live every episode</p>
        <h2 id="band-title">The House Band</h2>
        <p>Music carries the whole night. Guests might even sit in.</p>
        <div className="show-equalizer" aria-hidden="true">{Array.from({ length: 22 }, (_, index) => <span key={index} />)}</div>
      </section>

      <section className="show-section show-breath" aria-labelledby="breath-title">
        <div className="show-section-heading"><p className="show-kicker">A taste of round three</p><h2 id="breath-title">Breath Break</h2></div>
        <div className="show-breath-modes" aria-label="Choose a breathing rhythm">
          {(Object.keys(breathPatterns) as BreathMode[]).map((mode) => (
            <Button
              key={mode}
              type="button"
              variant="quiet"
              className={breathMode === mode ? "is-active" : ""}
              onClick={() => selectBreathMode(mode)}
              aria-pressed={breathMode === mode}
            >
              <strong>{breathPatterns[mode].label}</strong>
              <span>{breathPatterns[mode].short}</span>
            </Button>
          ))}
        </div>
        <div
          className={`show-breath-stage mode-${breathMode} ${breathing ? "is-running" : "is-paused"}`}
          style={{ "--breath-duration": `${activeBreathPhase.duration}s` } as CSSProperties}
        >
          <div className="show-breath-track" aria-hidden="true">
            <span className="show-breath-corner corner-one" />
            <span className="show-breath-corner corner-two" />
            <span className="show-breath-corner corner-three" />
            <span className="show-breath-corner corner-four" />
            <span key={`${breathMode}-${breathPhase}`} className={`show-breath-ball phase-${breathPhase}`} />
          </div>
          <div className="show-breath-readout" aria-live="polite">
            <span className="show-breath-phase">{breathing ? activeBreathPhase.label : activeBreath.label}</span>
            <strong>{breathing ? breathCount : "—"}</strong>
            <span className="show-breath-step">{breathing ? `${breathPhase + 1} / ${activeBreath.phases.length}` : "Ready when you are"}</span>
          </div>
        </div>
        <Button type="button" className="show-action-button show-breath-control" onClick={() => setBreathing((value) => !value)}>{breathing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{breathing ? "Pause" : "Start breathing"}</Button>
        <p className="show-gentle-note">Go at your own pace.</p>
      </section>

      <section id="audience" className="show-section show-audience" aria-labelledby="audience-title">
        <Volume2 aria-hidden="true" />
        <p className="show-kicker">You’re part of the game</p>
        <h2 id="audience-title">Join the Live Audience</h2>
        <p>Bring your expertise, your wildest idea, or one extremely well-timed joke.</p>
        {audienceStatus === "done" ? <div className="show-success">You’re on the guest list.</div> : (
          <form className="show-email-form" onSubmit={joinAudience}>
            <label className="sr-only" htmlFor="audience-email">Email address</label>
            <input id="audience-email" type="email" required value={audienceEmail} onChange={(event) => setAudienceEmail(event.target.value)} placeholder="you@example.com" />
            <Button type="submit" disabled={audienceStatus === "sending"}>{audienceStatus === "sending" ? "Adding you…" : "Save my seat"}</Button>
          </form>
        )}
        {audienceStatus === "error" && <p className="show-form-error">That didn’t work. Please try again.</p>}
      </section>

      <section className="show-section show-contestant" aria-labelledby="contestant-title">
        <div className="show-section-heading"><p className="show-kicker">Step into the light</p><h2 id="contestant-title">Be a Contestant</h2><p>Bring your biggest challenge.</p></div>
        {applicationStatus === "done" ? (
          <div className="show-applause" role="status"><span>Applause</span><p>Your challenge is officially in the running.</p></div>
        ) : (
          <form className="show-application-form" onSubmit={submitContestant}>
            <label>Name<input name="name" required maxLength={100} autoComplete="name" /></label>
            <label>Email<input name="email" type="email" required maxLength={320} autoComplete="email" /></label>
            <label className="show-challenge-field">Your challenge in one sentence<textarea name="challenge" required maxLength={500} rows={3} /></label>
            <Button type="submit" disabled={applicationStatus === "sending"}>{applicationStatus === "sending" ? "Entering the stage…" : "Throw my hat in the ring"}</Button>
            {applicationStatus === "error" && <p className="show-form-error">The signal dropped. Please try again.</p>}
          </form>
        )}
      </section>

      <footer className="show-footer">
        <p className="show-episode">Episode One · Coming Soon</p>
        <h2>The Mystic Method</h2>
        <p>An independent game show made by its creators and shared with the world.</p>
        <a href="#audience">Join the live audience</a>
      </footer>
    </main>
  );
}