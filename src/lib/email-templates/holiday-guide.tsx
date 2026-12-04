import * as React from "react";
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { HOLIDAY_GUIDE_URL } from "../guide";

function HolidayGuide({ guideUrl = HOLIDAY_GUIDE_URL }: { guideUrl?: string }) {
  return <Html lang="en"><Head /><Preview>Create holiday marketing you’re excited about. Your guide is ready.</Preview>
    <Body style={main}><Container style={container}>
      <Text style={brand}>The Mystic Method</Text>
      <Heading style={heading}>Create holiday marketing you’re excited about.</Heading>
      <Text style={copy}>My holiday marketing guide will help you learn how to approach marketing from a place of authenticity. It incorporates best practices from my 25-year career in marketing and product development.</Text>
      <Button href={guideUrl} style={button}>Read the free guide</Button>
      <Text style={copy}>Follow the 5 simple steps outlined in this guide to help you get more attention and more business over the holidays.</Text>
      <Text style={signature}>—Mystic</Text>
    </Container></Body>
  </Html>;
}

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" };
const container = { padding: "32px 25px", maxWidth: "560px" };
const brand = { color: "#252b27", fontSize: "15px", fontWeight: "600", margin: "0 0 36px" };
const heading = { color: "#252b27", fontFamily: "Georgia, serif", fontSize: "38px", fontWeight: "400", lineHeight: "1.08", margin: "0 0 20px" };
const copy = { color: "#4f5751", fontSize: "16px", lineHeight: "1.65", margin: "20px 0" };
const button = { backgroundColor: "#ED248E", borderRadius: "6px", color: "#ffffff", display: "inline-block", fontSize: "16px", fontWeight: "600", padding: "15px 24px", textDecoration: "none" };
const signature = { color: "#252b27", fontFamily: "Georgia, serif", fontSize: "20px", fontStyle: "italic", margin: "28px 0 0" };

export const template = {
  component: HolidayGuide,
  subject: "Your free holiday marketing guide",
  displayName: "Holiday marketing guide",
  previewData: { guideUrl: HOLIDAY_GUIDE_URL },
} satisfies TemplateEntry;
