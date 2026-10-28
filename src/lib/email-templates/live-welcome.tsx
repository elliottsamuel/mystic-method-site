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
      <Heading as="h2">Join me live</Heading>
      <Text>{NEXT_CALL_LABEL}</Text>
      <Text>In our session, you’ll gain greater clarity on your challenge or goal and see a new path forward. The call is free.</Text>
      <Text><a href="https://mysticmethod.com/callprep">Prepare for the call and find the joining link here.</a> If the link isn’t available yet, check back closer to the call.</Text>
      <Text>—Mystic</Text>
    </Container></Body>
  </Html>;
}

export const template = {
  component: LiveWelcome,
  subject: "Your meditation + the next live Mystic Method call",
  displayName: "Live invitation welcome",
  previewData: {},
} satisfies TemplateEntry;