import * as React from "react";
import { Body, Container, Head, Heading, Html, Link, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { REPLAY_TITLE } from "../replay-notes";

function ReplayNoteCopy({ note = "", shared = false }: { note?: string; shared?: boolean }) {
  return <Html lang="en"><Head /><Preview>Your private note from the Clarify replay.</Preview>
    <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif", color: "#0b2219" }}>
      <Container style={{ padding: "32px 24px", maxWidth: "560px" }}>
        <Text>The Mystic Method</Text><Heading>Your replay note</Heading><Text>{REPLAY_TITLE}</Text>
        <Text style={{ whiteSpace: "pre-wrap", fontSize: "18px", lineHeight: "1.6" }}>{note}</Text>
        <Text>{shared ? "You also chose to share this note with Mystic." : "This note is private and hasn’t been shared with Mystic."} It is not a public comment on the video.</Text>
        <Link href="https://mysticmethod.com/replays">Return to the replay and capture another note</Link>
        <Text>—Mystic</Text>
      </Container>
    </Body></Html>;
}

export const template = { component: ReplayNoteCopy, subject: "Your note from the Clarify replay", displayName: "Replay note copy", previewData: { note: "I can start by getting clear on what I want.", shared: true } } satisfies TemplateEntry;