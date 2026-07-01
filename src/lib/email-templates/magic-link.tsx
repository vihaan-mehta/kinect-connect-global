import * as React from "react";

import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Text } from "@react-email/components";

interface MagicLinkEmailProps {
  siteName: string;
  confirmationUrl: string;
}

export const MagicLinkEmail = ({ siteName, confirmationUrl }: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your sign-in link for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Sign in to {siteName}</Heading>
        <Text style={text}>
          Hi there,
        </Text>
        <Text style={text}>
          You requested a sign-in link for your {siteName} team account. Click the button below to
          continue to your team portal. This link will expire in 60 minutes and can only be used once.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Sign in to {siteName}
        </Button>
        <Text style={smallText}>
          If the button doesn't work, copy and paste this link into your browser:
        </Text>
        <Text style={linkFallback}>{confirmationUrl}</Text>
        <Hr style={hr} />
        <Text style={footer}>
          To make sure sign-in emails always reach your inbox, add
          <strong> noreply@kinect-global.com </strong>
          to your contacts.
        </Text>
        <Text style={footer}>
          If you didn't request this link, you can safely ignore this email — no one can access your
          account without clicking the link above.
        </Text>
        <Text style={footer}>
          Kinect · Connecting FIRST Tech Challenge teams worldwide<br />
          <a href="https://kinect-global.com" style={footerLink}>kinect-global.com</a>
        </Text>
      </Container>
    </Body>
  </Html>
);

export default MagicLinkEmail;

const main = { backgroundColor: "#ffffff", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif" };
const container = { padding: "24px", maxWidth: "560px", margin: "0 auto" };
const h1 = {
  fontSize: "22px",
  fontWeight: "bold" as const,
  color: "#111827",
  margin: "0 0 20px",
};
const text = {
  fontSize: "15px",
  color: "#374151",
  lineHeight: "1.6",
  margin: "0 0 16px",
};
const smallText = {
  fontSize: "13px",
  color: "#6b7280",
  lineHeight: "1.5",
  margin: "24px 0 8px",
};
const linkFallback = {
  fontSize: "12px",
  color: "#2563EB",
  wordBreak: "break-all" as const,
  margin: "0 0 24px",
};
const button = {
  backgroundColor: "#2563EB",
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: "600" as const,
  borderRadius: "8px",
  padding: "12px 24px",
  textDecoration: "none",
  display: "inline-block",
  margin: "8px 0 16px",
};
const hr = { borderColor: "#e5e7eb", margin: "24px 0" };
const footer = { fontSize: "12px", color: "#6b7280", lineHeight: "1.5", margin: "0 0 12px" };
const footerLink = { color: "#6b7280", textDecoration: "underline" };
