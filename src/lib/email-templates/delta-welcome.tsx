import * as React from "react";
import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

function DeltaWelcome({ name }: { name?: string }) {
  return <Html lang="en"><Head /><Preview>We’ll send you information about the call as soon as it’s scheduled.</Preview>
    <Body style={body}><Container style={container}>
      <Text style={brand}>Delta Bridging</Text>
      <Heading style={heading}>{name ? `Thank you for signing up, ${name}.` : "Thank you for signing up."}</Heading>
      <Text style={text}>We will send you information about the call as soon as it’s scheduled.</Text>
    </Container></Body>
  </Html>;
}

const body = { backgroundColor: "#ffffff", fontFamily: "Georgia, serif" };
const container = { padding: "32px 24px", maxWidth: "520px" };
const brand = { color: "#b8862b", fontStyle: "italic", fontSize: "16px" };
const heading = { color: "#1b1838", fontSize: "26px", fontWeight: 400 };
const text = { color: "#2c2a44", fontSize: "16px", lineHeight: "1.6", fontFamily: "Arial, sans-serif" };

export const template = {
  component: DeltaWelcome,
  subject: "Thank you for signing up",
  displayName: "Delta Bridging welcome",
  previewData: { name: "Jane" },
} satisfies TemplateEntry;
