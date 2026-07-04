import * as React from "react";
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";
import { SENDER_ADDRESS, SITE_URL, styles } from "./_shared";

interface MagicLinkEmailProps {
  siteName: string;
  confirmationUrl: string;
}

export const MagicLinkEmail = ({ siteName, confirmationUrl }: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your sign-in link for {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FIRST Tech Challenge teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>Sign in to your team portal</Heading>
          <Text style={styles.text}>Hi there,</Text>
          <Text style={styles.text}>
            You requested a sign-in link for your {siteName} team account. Click the button below to
            continue. This link expires in 60 minutes and can only be used once.
          </Text>
          <Button style={styles.button} href={confirmationUrl}>
            Sign in to Kinect
          </Button>
          <Text style={styles.smallText}>
            If the button doesn't work, copy and paste this link into your browser:
          </Text>
          <Text style={styles.linkFallback}>{confirmationUrl}</Text>
          <Hr style={styles.hr} />
          <Text style={styles.footer}>
            To make sure sign-in emails always reach your inbox, add
            <strong> {SENDER_ADDRESS} </strong> to your contacts.
          </Text>
          <Text style={styles.footer}>
            If you didn't request this link, you can safely ignore this email — no one can access your
            account without clicking the link above.
          </Text>
        </Section>
        <Section style={styles.footerBar}>
          <Text style={styles.footer}>
            Kinect · <a href={SITE_URL} style={styles.footerLink}>kinect-global.com</a>
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default MagicLinkEmail;
