import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Check, HelpCircle, Mic, MicOff, Upload, X } from "lucide-react";
import avatarMaya from "@/assets/persona-avatar-maya.jpg";
import avatarJordan from "@/assets/persona-avatar-jordan.jpg";
import avatarRiley from "@/assets/persona-avatar-riley.jpg";
import avatarSam from "@/assets/persona-avatar-sam.jpg";
import { Button } from "@/components/ui/button";

type PersonaStep = "persona" | "describe";
type CustomField = "gender" | "name" | "work";
type DetailKind = "help" | "age" | "gender" | "work";

type SpeechResultEvent = Event & {
  results: ArrayLike<{ 0?: { transcript?: string } }>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const ageOptions = ["18–24", "25–34", "35–44", "45–54", "55+"];
const genderOptions = ["Female", "Male", "Nonbinary", "Gender-fluid", "Other"];
const workOptions = ["Self-employed", "Business owner", "Employee", "Student or exploring", "Other"];
const avatars = [
  { id: "maya", src: avatarMaya, alt: "A smiling person with short curly hair" },
  { id: "jordan", src: avatarJordan, alt: "A smiling person with close-cropped hair" },
  { id: "riley", src: avatarRiley, alt: "A smiling person with glasses and wavy hair" },
  { id: "sam", src: avatarSam, alt: "A smiling person with silver hair" },
] as const;
const prompts = [
  "What does a normal day look like for them?",
  "What do they want most right now?",
  "What keeps them from getting it?",
  "What words would they use to describe the problem?",
  "What would make them stop scrolling and pay attention?",
];

const nameSets = {
  Female: ["Maya", "Sofia", "Aisha", "Emma"],
  Male: ["Jordan", "Mateo", "Marcus", "Ethan"],
  Nonbinary: ["Riley", "Alex", "Quinn", "Avery"],
  neutral: ["Sam", "Taylor", "Casey", "Jamie"],
} as const;

const ageGuidance: Record<string, string> = {
  "18–24": "People in this season are often forming their adult identity, testing possibilities, and balancing optimism with pressure to choose a direction quickly.",
  "25–34": "People in this season may be building independence, relationships, careers, or businesses while deciding which version of success actually belongs to them.",
  "35–44": "People in this season are often carrying several roles at once and becoming more selective about what deserves their limited time and attention.",
  "45–54": "People in this season may be reassessing old definitions of success, navigating responsibility and change, and looking for choices that feel meaningful as well as practical.",
  "55+": "People in this season often bring deep experience and sharper priorities while navigating reinvention, legacy, freedom, or a changing relationship with work and family.",
};

const workGuidance: Record<string, string> = {
  "Self-employed": "Self-employed people often move between creative freedom and uncertainty. They may be protecting their time, finding consistent work, and making every decision without a large support system.",
  "Business owner": "Business owners often balance growth, cash flow, customers, and responsibility for other people. They may crave leverage and clarity while feeling that everything ultimately lands on them.",
  Employee: "Employees often navigate expectations, collaboration, stability, and the desire to grow without controlling every decision around them.",
  "Student or exploring": "People who are learning or exploring may be comparing many possible futures, building confidence, and trying to turn curiosity into a direction that feels like their own.",
};

function DetailOverlay({ kind, name, age, gender, work, onClose }: { kind: DetailKind; name: string; age: string; gender: string; work: string; onClose: () => void }) {
  const person = name || "this person";
  const title = kind === "help" ? `Picture ${person} clearly.` : kind === "age" ? `${person} is ${age}.` : kind === "gender" ? `${person} identifies as ${gender}.` : `${person} is ${work.toLowerCase()}.`;
  const introduction = kind === "help"
    ? "Use these questions to move past demographics and describe a real human being."
    : kind === "age"
      ? ageGuidance[age] ?? "Age can shape someone’s context, but it never tells their whole story."
      : kind === "gender"
        ? "Gender can influence how someone moves through the world, how others respond to them, and where they feel seen. It is context—not a shortcut to personality, taste, or behavior."
        : workGuidance[work] ?? "Work can shape someone’s time, pressures, identity, and sense of possibility, but it is only one part of who they are.";
  const questions = kind === "help" ? prompts : kind === "age" ? [
    `Which of these broad pressures actually matter to ${person}?`,
    `What feels exciting, urgent, or newly possible at this point in ${person}’s life?`,
    `What makes ${person} different from other people in the same age range?`,
  ] : kind === "gender" ? [
    `How important is gender to the way ${person} sees themself?`,
    `Where does ${person} feel understood—and where do they feel overlooked?`,
    `Describe ${person} without relying on assumptions about ${gender.toLowerCase()} people.`,
  ] : [
    `What does a typical workday actually feel like for ${person}?`,
    `What pressure follows ${person} home after work?`,
    `What does ${person} wish were easier about this part of life?`,
  ];

  return (
    <div className="persona-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="persona-detail-title" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className={`persona-detail-panel detail-${kind}`}>
        <Button type="button" variant="quiet" className="persona-detail-close" aria-label="Close guidance" onClick={onClose}><X aria-hidden="true" /></Button>
        <p className="persona-detail-kicker">{kind === "help" ? "A few questions to guide you" : "A lens, not a label"}</p>
        <h3 id="persona-detail-title">{title}</h3>
        <p className="persona-detail-intro">{introduction}</p>
        <div className="persona-detail-questions">
          <p>{kind === "help" ? `Describe ${person} in your own words:` : `Now make it specific to ${person}:`}</p>
          <ul>{questions.map((question) => <li key={question}>{question}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}

function PaperChoices({ options, value, customValue = "", customLabel = "Enter another answer", editingCustom = false, onSelect, onSaveCustom, onCancelCustom }: { options: readonly string[]; value: string; customValue?: string; customLabel?: string; editingCustom?: boolean; onSelect: (value: string) => void; onSaveCustom?: (value: string) => void; onCancelCustom?: () => void }) {
  const [draft, setDraft] = useState(customValue);

  useEffect(() => {
    if (editingCustom) setDraft(customValue);
  }, [customValue, editingCustom]);

  return (
    <div className="persona-choices">
      {options.map((option) => {
        const isCustom = option === "Other" && Boolean(customValue);
        const selected = value === option || (isCustom && value === customValue);
        if (option === "Other" && editingCustom) {
          return (
            <form key={option} className="persona-choice persona-choice-editing" onSubmit={(event) => { event.preventDefault(); if (draft.trim()) onSaveCustom?.(draft.trim()); }}>
              <label><span className="sr-only">{customLabel}</span><input value={draft} onChange={(event) => setDraft(event.target.value)} aria-label={customLabel} /></label>
              <Button type="submit" variant="quiet" aria-label="Save custom answer"><Check aria-hidden="true" /></Button>
              <Button type="button" variant="quiet" aria-label="Cancel custom answer" onClick={onCancelCustom}><X aria-hidden="true" /></Button>
            </form>
          );
        }
        return (
          <Button key={option} type="button" variant="quiet" className="persona-choice" aria-pressed={selected} onClick={() => onSelect(option)}>
            {selected && <Check aria-hidden="true" />}{isCustom ? customValue : option}
          </Button>
        );
      })}
    </div>
  );
}

function SelectionFlash({ eventId }: { eventId: number }) {
  return eventId > 0 ? <span key={eventId} className="persona-selection-flash" aria-hidden="true" /> : null;
}

export function PersonaBuilder({ step, onStepChange, onBackToIntro }: { step: PersonaStep; onStepChange: (step: PersonaStep) => void; onBackToIntro: () => void }) {
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [name, setName] = useState("");
  const [work, setWork] = useState("");
  const [avatar, setAvatar] = useState("");
  const [uploadedAvatar, setUploadedAvatar] = useState("");
  const [customField, setCustomField] = useState<CustomField | null>(null);
  const [description, setDescription] = useState("");
  const [detailKind, setDetailKind] = useState<DetailKind | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [introFrame, setIntroFrame] = useState(0);
  const [selectionEvent, setSelectionEvent] = useState({ field: "", id: 0 });
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => () => {
    if (uploadedAvatar) URL.revokeObjectURL(uploadedAvatar);
    recognitionRef.current?.stop();
  }, [uploadedAvatar]);

  useEffect(() => {
    avatars.forEach((item) => {
      const image = new Image();
      image.src = item.src;
    });
  }, []);

  const suggestedNames = useMemo(() => {
    const set = nameSets[gender as keyof typeof nameSets] ?? nameSets.neutral;
    const offset = age === "55+" || age === "45–54" ? 1 : age === "18–24" ? 2 : 0;
    return [...set.slice(offset), ...set.slice(0, offset)];
  }, [age, gender]);

  const selectedAvatar = uploadedAvatar || avatars.find((item) => item.id === avatar)?.src || "";
  const complete = Boolean(age && gender && name && work && selectedAvatar);

  function celebrate(field: string) {
    setSelectionEvent((current) => ({ field, id: current.id + 1 }));
  }

  function chooseWithOther(field: CustomField, value: string, setter: (value: string) => void) {
    if (value === "Other") { setCustomField(field); return; }
    setter(value);
    celebrate(field);
    setCustomField(null);
  }

  function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (uploadedAvatar) URL.revokeObjectURL(uploadedAvatar);
    const nextUrl = URL.createObjectURL(file);
    setUploadedAvatar(nextUrl);
    setAvatar("upload");
  }

  function toggleVoice() {
    if (listening) { recognitionRef.current?.stop(); return; }
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) { setVoiceMessage("Voice entry isn’t supported in this browser. You can still type below."); return; }
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0]?.transcript ?? "").join(" ").trim();
      if (transcript) setDescription((current) => `${current}${current ? " " : ""}${transcript}`);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => { setListening(false); setVoiceMessage("I couldn’t hear that. Try again or type your thoughts below."); };
    recognitionRef.current = recognition;
    setVoiceMessage("Listening… speak naturally.");
    setListening(true);
    recognition.start();
  }

  return (
    <>
      <section className="persona-screen" aria-labelledby="persona-title">
        <Button variant="quiet" type="button" className="glass-back" aria-label="Back to introduction" onClick={onBackToIntro}><ArrowLeft aria-hidden="true" /><span>Back</span></Button>
        <div className="persona-scroll">
          <header className="persona-heading">
            <p className="glass-kicker persona-step-kicker">Step one: See your destination</p>
            <div className="persona-heading-sequence">
              <div key={introFrame} className={`persona-heading-block persona-heading-frame persona-heading-frame-${introFrame + 1}`}>
                {introFrame === 0 && <h2 id="persona-title">Who are you talking to?</h2>}
                {introFrame === 1 && <p>Let’s identify one person in your audience.</p>}
                {introFrame === 2 && <p>You can come back and create others later. For now, start with one.</p>}
              </div>
              {introFrame > 0 && <Button type="button" variant="quiet" className="persona-frame-control persona-frame-previous" aria-label="Previous introduction" onClick={() => setIntroFrame((current) => current - 1)}><ArrowLeft aria-hidden="true" /></Button>}
              {introFrame < 2 && <Button type="button" variant="quiet" className="persona-frame-control persona-frame-next" aria-label="Next introduction" onClick={() => setIntroFrame((current) => current + 1)}><ArrowRight aria-hidden="true" /></Button>}
              <div className="persona-frame-progress" aria-label={`Introduction ${introFrame + 1} of 3`}>{[0, 1, 2].map((frame) => <span key={frame} className={frame === introFrame ? "is-current" : ""} />)}</div>
            </div>
          </header>

          <div className="persona-form-flow">
            <section className="persona-question animate-fade-in"><SelectionFlash eventId={selectionEvent.field === "age" ? selectionEvent.id : 0} /><span className="persona-number">01</span><h3>How old are they?</h3><PaperChoices options={ageOptions} value={age} onSelect={(value) => { setAge(value); celebrate("age"); }} /></section>

            {age && <section className="persona-question animate-fade-in"><SelectionFlash eventId={selectionEvent.field === "gender" ? selectionEvent.id : 0} /><span className="persona-number">02</span><h3>What is their gender?</h3>
              <PaperChoices options={genderOptions} value={gender} customValue={genderOptions.includes(gender) ? "" : gender} customLabel="How do they describe their gender?" editingCustom={customField === "gender"} onSelect={(value) => chooseWithOther("gender", value, setGender)} onSaveCustom={(value) => { setGender(value); celebrate("gender"); setCustomField(null); }} onCancelCustom={() => setCustomField(null)} />
            </section>}

            {gender && <section className="persona-question animate-fade-in"><SelectionFlash eventId={selectionEvent.field === "name" ? selectionEvent.id : 0} /><span className="persona-number">03</span><h3>What’s their name?</h3>
              <PaperChoices options={[...suggestedNames, "Other"]} value={name} customValue={suggestedNames.includes(name as never) ? "" : name} customLabel="Enter their name" editingCustom={customField === "name"} onSelect={(value) => chooseWithOther("name", value, setName)} onSaveCustom={(value) => { setName(value); celebrate("name"); setCustomField(null); }} onCancelCustom={() => setCustomField(null)} />
            </section>}

            {name && <section className="persona-question animate-fade-in"><SelectionFlash eventId={selectionEvent.field === "work" ? selectionEvent.id : 0} /><span className="persona-number">04</span><h3>What do they do?</h3>
              <PaperChoices options={workOptions} value={work} customValue={workOptions.includes(work) ? "" : work} customLabel="Describe their work" editingCustom={customField === "work"} onSelect={(value) => chooseWithOther("work", value, setWork)} onSaveCustom={(value) => { setWork(value); celebrate("work"); setCustomField(null); }} onCancelCustom={() => setCustomField(null)} />
            </section>}

            {work && <section className="persona-question persona-avatar-question animate-fade-in"><SelectionFlash eventId={selectionEvent.field === "avatar" ? selectionEvent.id : 0} /><span className="persona-number">05</span><h3>What do they look like?</h3><div className="persona-avatars">
              {avatars.map((item) => <Button key={item.id} type="button" variant="quiet" className="persona-avatar" aria-label={`Choose avatar ${item.id}`} aria-pressed={avatar === item.id && !uploadedAvatar} onClick={() => { setAvatar(item.id); celebrate("avatar"); if (uploadedAvatar) URL.revokeObjectURL(uploadedAvatar); setUploadedAvatar(""); }}><img src={item.src} alt={item.alt} width={768} height={768} /></Button>)}
              <label className={`persona-avatar persona-upload ${avatar === "upload" ? "is-selected" : ""}`} aria-label="Upload your own avatar">{uploadedAvatar ? <img src={uploadedAvatar} alt="Your uploaded avatar" /> : <Upload aria-hidden="true" />}<input type="file" accept="image/*" onChange={(event) => { uploadAvatar(event); if (event.target.files?.[0]) celebrate("avatar"); }} /></label>
            </div></section>}
          </div>
          {complete && <Button type="button" className="persona-continue animate-fade-in" onClick={() => onStepChange("describe")}>Continue</Button>}
        </div>
      </section>

      <section className="persona-screen persona-describe" aria-labelledby="describe-title">
        <Button variant="quiet" type="button" className="glass-back" aria-label="Back to persona choices" onClick={() => onStepChange("persona")}><ArrowLeft aria-hidden="true" /><span>Back</span></Button>
        <div className="persona-scroll">
          {selectedAvatar && <img className="persona-portrait" src={selectedAvatar} alt={`${name}'s selected avatar`} />}
          <p className="glass-kicker">Bring them into focus</p>
          <h2 id="describe-title">Now, let’s describe {name || "this person"} in more detail.</h2>
          <div className="persona-summary" aria-label="Selected persona attributes">
            <Button type="button" variant="quiet" onClick={() => setDetailKind("age")}>{age}</Button>
            <Button type="button" variant="quiet" onClick={() => setDetailKind("gender")}>{gender}</Button>
            <Button type="button" variant="quiet" onClick={() => setDetailKind("work")}>{work}</Button>
          </div>
          <div className="persona-description-wrap">
            <div className="persona-description-tools">
              <Button type="button" variant="quiet" aria-label="Open writing help" onClick={() => setDetailKind("help")}><HelpCircle aria-hidden="true" /><span>Need help</span></Button>
              <Button type="button" variant="quiet" aria-label={listening ? "Stop voice entry" : "Start voice entry"} aria-pressed={listening} onClick={toggleVoice}>{listening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}<span>{listening ? "Stop listening" : "Talk it out"}</span></Button>
            </div>
            <label><span className="sr-only">Describe {name || "this person"} in detail</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder={`Describe ${name || "this person"}—their hopes, frustrations, habits, and the way they see the world…`} rows={10} /></label>
            {voiceMessage && <p className={`persona-voice-status ${listening ? "is-listening" : ""}`} role="status">{voiceMessage}</p>}
          </div>
        </div>
        {detailKind && createPortal(<DetailOverlay kind={detailKind} name={name} age={age} gender={gender} work={work} onClose={() => setDetailKind(null)} />, document.body)}
      </section>
    </>
  );
}