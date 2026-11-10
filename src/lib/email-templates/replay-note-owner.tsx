import * as React from "react";
import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { REPLAY_TITLE } from "../replay-notes";

function ReplayNoteOwner({ note = "", email = "" }: { note?: string; email?: string }) {
  return <Html lang="en"><Head /><Preview>A viewer shared a replay note with you.</Preview><Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" }}><Container style={{ padding: "32px 24px", maxWidth: "560px" }}>
    <Heading>A shared replay note</Heading><Text>{REPLAY_TITLE}</Text><Text>From: {email}</Text><Text style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>{note}</Text><Text>The viewer chose to share this private note with you; it is not a public video comment.</Text>
  </Container></Body></Html>;
}
export const template = { component: ReplayNoteOwner, subject: "A viewer shared a Clarify replay note", displayName: "Shared replay note", to: "guide@midlife-mystic.com", previewData: { note: "My takeaway from the replay.", email: "viewer@example.com" } } satisfies TemplateEntry;