import * as React from "react";
import { Body, Button, Container, Head, Heading, Html, Link, Preview, Section, Text } from "@react-email/components";
import { SITE_URL, styles } from "./_shared";

interface InviteEmailProps {
  siteName: string;
  siteUrl: string;
  confirmationUrl: string;
}

export const InviteEmail = ({ siteName, confirmationUrl }: InviteEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You've been invited to join {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FIRST Tech Challenge teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>You've been invited</Heading>
          <Text style={styles.text}>
            You've been invited to join{" "}
            <Link href={SITE_URL} style={styles.link}>
              <strong>{siteName}</strong>
            </Link>
            . Click the button below to accept and set up your team account.
          </Text>
          <Button style={styles.button} href={confirmationUrl}>
            Accept invitation
          </Button>
          <Text style={styles.footer}>
            If you weren't expecting this invitation, you can safely ignore this email.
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

export default InviteEmail;
