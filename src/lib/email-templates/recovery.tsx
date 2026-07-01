import * as React from "react";
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from "@react-email/components";
import { SITE_URL, styles } from "./_shared";

interface RecoveryEmailProps {
  siteName: string;
  confirmationUrl: string;
}

export const RecoveryEmail = ({ siteName, confirmationUrl }: RecoveryEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Reset your password for {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FIRST Tech Challenge teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>Reset your password</Heading>
          <Text style={styles.text}>
            We received a request to reset your password for {siteName}. Click the button below to
            choose a new password.
          </Text>
          <Button style={styles.button} href={confirmationUrl}>
            Reset password
          </Button>
          <Text style={styles.footer}>
            If you didn't request a password reset, you can safely ignore this email — your password
            won't change.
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

export default RecoveryEmail;
