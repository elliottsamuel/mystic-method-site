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
      <Heading as="h2">Your free Mystic Method call</Heading>
      <Text>{NEXT_CALL_LABEL}</Text>
      <Text>Your place is saved for a free call to learn The Mystic Method with Mystic. We’ll explore how to clarify where you’re going, see a path there, and find creative ways through the barriers in your way.</Text>
      <Text>Bring a challenge you’re currently navigating in your life or work. You don’t need to have it figured out—we’ll explore a new, inspired way forward together.</Text>
      <Text><a href="https://mysticmethod.com/callprep">Prepare for the call and find the joining link here.</a> If the link isn’t available yet, check back closer to the call.</Text>
      <Text>—Mystic</Text>
    </Container></Body>
  </Html>;
}

export const template = {
  component: LiveWelcome,
  subject: "You’re in: Wednesday’s free Mystic Method call",
  displayName: "Live invitation welcome",
  previewData: {},
} satisfies TemplateEntry;