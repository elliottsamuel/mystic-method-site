import * as React from "react";
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { NEXT_CALL_LABEL } from "../callprep";

function LiveWelcome() {
  return <Html lang="en"><Head /><Preview>Your meditation and the next free live call with Mystic.</Preview>
    <Body><Container>
      <Text>The Mystic Method</Text>
      <Heading>You’re in.</Heading>
      <Text>Take five minutes for yourself. Your free guided relaxation meditation is ready whenever you are.</Text>
      <Button href="https://mysticmethod.com/relax">Listen to the five-minute meditation</Button>
      <Heading as="h2">Learn how to talk about what you do.</Heading>
      <Text>{NEXT_CALL_LABEL}</Text>
      <Text>A free, one-hour story, showcase and workshop. I’ll share what happened after I left a senior corporate career at 47 to focus on healing and follow my bliss—and introduce The Mystic Method, the 5-step process that came out of that journey.</Text>
      <Text>Then we’ll explore how to communicate the value of your own work with clarity and confidence. Five people will share their work and receive live coaching. You’re welcome to present or simply listen.</Text>
      <Text><a href="https://mysticmethod.com/live">Interested in presenting? Apply on the invitation page.</a></Text>
      <Text><a href="https://mysticmethod.com/callprep">Prepare for the call and find the joining link here.</a> If the link isn’t available yet, check back closer to the call.</Text>
      <Text>—Mystic</Text>
    </Container></Body>
  </Html>;
}

export const template = {
  component: LiveWelcome,
  subject: "You’re in: Monday’s story, showcase & workshop",
  displayName: "Live invitation welcome",
  previewData: {},
} satisfies TemplateEntry;