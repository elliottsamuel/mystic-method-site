import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { ArrowLeft, Check, HelpCircle, Mic, MicOff, Pencil, Upload } from "lucide-react";
import avatarMaya from "@/assets/persona-avatar-maya.jpg";
import avatarJordan from "@/assets/persona-avatar-jordan.jpg";
import avatarRiley from "@/assets/persona-avatar-riley.jpg";
import avatarSam from "@/assets/persona-avatar-sam.jpg";
import { Button } from "@/components/ui/button";

type PersonaStep = "persona" | "describe";
type CustomField = "gender" | "name" | "work";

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
const genderOptions = ["Woman", "Man", "Nonbinary", "Prefer not to say", "Other"];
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
  Woman: ["Maya", "Sofia", "Aisha", "Emma"],
  Man: ["Jordan", "Mateo", "Marcus", "Ethan"],
  Nonbinary: ["Riley", "Alex", "Quinn", "Avery"],
  neutral: ["Sam", "Taylor", "Casey", "Jamie"],
} as const;

function PaperChoices({ options, value, onSelect }: { options: readonly string[]; value: string; onSelect: (value: string) => void }) {
  return (
    <div className="persona-choices">
      {options.map((option) => (
        <Button key={option} type="button" variant="quiet" className="persona-choice" aria-pressed={value === option} onClick={() => onSelect(option)}>
          {value === option && <Check aria-hidden="true" />}{option}
        </Button>
      ))}
    </div>
  );
}

function CustomAnswer({ label, value, onSave, onCancel }: { label: string; value: string; onSave: (value: string) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState(value);
  return (
    <form className="persona-custom" onSubmit={(event) => { event.preventDefault(); if (draft.trim()) onSave(draft.trim()); }}>
      <label><span className="sr-only">{label}</span><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={label} autoFocus /></label>
      <Button type="submit">Save</Button>
      <Button type="button" variant="quiet" onClick={onCancel}>Cancel</Button>
    </form>
  );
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
  const [showPrompts, setShowPrompts] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => () => {
    if (uploadedAvatar) URL.revokeObjectURL(uploadedAvatar);
    recognitionRef.current?.stop();
  }, [uploadedAvatar]);

  const suggestedNames = useMemo(() => {
    const set = nameSets[gender as keyof typeof nameSets] ?? nameSets.neutral;
    const offset = age === "55+" || age === "45–54" ? 1 : age === "18–24" ? 2 : 0;
    return [...set.slice(offset), ...set.slice(0, offset)];
  }, [age, gender]);

  const selectedAvatar = uploadedAvatar || avatars.find((item) => item.id === avatar)?.src || "";
  const complete = Boolean(age && gender && name && work && selectedAvatar);

  function chooseWithOther(field: CustomField, value: string, setter: (value: string) => void) {
    if (value === "Other") { setCustomField(field); return; }
    setter(value);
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

  const editButton = (field: CustomField) => (
    <Button type="button" variant="quiet" className="persona-edit" onClick={() => setCustomField(field)}><Pencil aria-hidden="true" /> Edit</Button>
  );

  return (
    <>
      <section className="persona-screen" aria-labelledby="persona-title">
        <Button variant="quiet" type="button" className="glass-back" aria-label="Back to introduction" onClick={onBackToIntro}><ArrowLeft aria-hidden="true" /><span>Back</span></Button>
        <div className="persona-scroll">
          <header className="persona-heading">
            <p className="glass-kicker">Step one: See your destination</p>
            <h2 id="persona-title">Who are you talking to?</h2>
            <p>The first step to creating viral content is getting crystal clear about who you’re talking to.</p>
            <p>Let’s identify one person in your audience. You can come back and create others later; for now, start with one.</p>
          </header>

          <div className="persona-form-flow">
            <section className="persona-question animate-fade-in"><span className="persona-number">01</span><h3>How old are they?</h3><PaperChoices options={ageOptions} value={age} onSelect={setAge} /></section>

            {age && <section className="persona-question animate-fade-in"><span className="persona-number">02</span><h3>What is their gender?</h3>
              {gender && customField !== "gender" && !genderOptions.includes(gender) ? <div className="persona-saved"><span>{gender}</span>{editButton("gender")}</div> : <PaperChoices options={genderOptions} value={gender} onSelect={(value) => chooseWithOther("gender", value, setGender)} />}
              {customField === "gender" && <CustomAnswer label="How do they describe their gender?" value={genderOptions.includes(gender) ? "" : gender} onSave={(value) => { setGender(value); setCustomField(null); }} onCancel={() => setCustomField(null)} />}
            </section>}

            {gender && <section className="persona-question animate-fade-in"><span className="persona-number">03</span><h3>What’s their name?</h3>
              {name && customField !== "name" && !suggestedNames.includes(name as never) ? <div className="persona-saved"><span>{name}</span>{editButton("name")}</div> : <PaperChoices options={[...suggestedNames, "Other"]} value={name} onSelect={(value) => chooseWithOther("name", value, setName)} />}
              {customField === "name" && <CustomAnswer label="Enter their name" value={suggestedNames.includes(name as never) ? "" : name} onSave={(value) => { setName(value); setCustomField(null); }} onCancel={() => setCustomField(null)} />}
            </section>}

            {name && <section className="persona-question animate-fade-in"><span className="persona-number">04</span><h3>What do they do?</h3>
              {work && customField !== "work" && !workOptions.includes(work) ? <div className="persona-saved"><span>{work}</span>{editButton("work")}</div> : <PaperChoices options={workOptions} value={work} onSelect={(value) => chooseWithOther("work", value, setWork)} />}
              {customField === "work" && <CustomAnswer label="Describe their work" value={workOptions.includes(work) ? "" : work} onSave={(value) => { setWork(value); setCustomField(null); }} onCancel={() => setCustomField(null)} />}
            </section>}

            {work && <section className="persona-question persona-avatar-question animate-fade-in"><span className="persona-number">05</span><h3>Choose their avatar</h3><div className="persona-avatars">
              {avatars.map((item) => <Button key={item.id} type="button" variant="quiet" className="persona-avatar" aria-label={`Choose avatar ${item.id}`} aria-pressed={avatar === item.id && !uploadedAvatar} onClick={() => { setAvatar(item.id); if (uploadedAvatar) URL.revokeObjectURL(uploadedAvatar); setUploadedAvatar(""); }}><img src={item.src} alt={item.alt} width={816} height={816} loading="lazy" /></Button>)}
              <label className={`persona-avatar persona-upload ${avatar === "upload" ? "is-selected" : ""}`}>{uploadedAvatar ? <img src={uploadedAvatar} alt="Your uploaded avatar" /> : <><Upload aria-hidden="true" /><span>Upload yours</span></>}<input type="file" accept="image/*" onChange={uploadAvatar} /></label>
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
          <div className="persona-summary" aria-label="Selected persona attributes"><span>{age}</span><span>{gender}</span><span>{work}</span></div>
          <div className="persona-description-wrap">
            <div className="persona-description-tools">
              <Button type="button" variant="quiet" aria-label="Show writing prompts" aria-pressed={showPrompts} onClick={() => setShowPrompts((value) => !value)}><HelpCircle aria-hidden="true" /><span>Need a spark?</span></Button>
              <Button type="button" variant="quiet" aria-label={listening ? "Stop voice entry" : "Start voice entry"} aria-pressed={listening} onClick={toggleVoice}>{listening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}<span>{listening ? "Stop listening" : "Talk it out"}</span></Button>
            </div>
            {showPrompts && <aside className="persona-prompts animate-fade-in"><strong>Picture {name || "them"} clearly:</strong><ul>{prompts.map((prompt) => <li key={prompt}>{prompt}</li>)}</ul></aside>}
            <label><span className="sr-only">Describe {name || "this person"} in detail</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder={`Describe ${name || "this person"}—their hopes, frustrations, habits, and the way they see the world…`} rows={10} /></label>
            {voiceMessage && <p className={`persona-voice-status ${listening ? "is-listening" : ""}`} role="status">{voiceMessage}</p>}
          </div>
        </div>
      </section>
    </>
  );
}