import * as React from "react";
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from "@react-email/components";
import { SITE_URL, styles } from "./_shared";

interface ReauthenticationEmailProps {
  token: string;
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Kinect verification code</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FIRST Tech Challenge teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>Confirm reauthentication</Heading>
          <Text style={styles.text}>Use the code below to confirm your identity:</Text>
          <Text style={styles.code}>{token}</Text>
          <Text style={styles.footer}>
            This code expires shortly. If you didn't request it, you can safely ignore this email.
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

export default ReauthenticationEmail;
