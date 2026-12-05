import * as React from "react";
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { HOLIDAY_GUIDE_URL } from "../guide";

function HolidayGuide({ guideUrl = HOLIDAY_GUIDE_URL }: { guideUrl?: string }) {
  return <Html lang="en"><Head /><Preview>Market like a Mystic. Your free guide for artists is ready.</Preview>
    <Body style={main}><Container style={container}>
      <Text style={brand}>The Mystic Method</Text>
      <Heading style={heading}>Market like a Mystic.</Heading>
      <Text style={copy}>Your free marketing guide for artists is ready. It’s about learning to market your work in ways that agree with your sensibilities—and finding your own approach, not copying someone else’s.</Text>
      <Button href={guideUrl} style={button}>Read Market like a Mystic</Button>
      <Text style={copy}>Make yourself known. Still feel like yourself.</Text>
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
  subject: "Market like a Mystic: your free artist’s guide",
  displayName: "Market like a Mystic guide",
  previewData: { guideUrl: HOLIDAY_GUIDE_URL },
} satisfies TemplateEntry;
