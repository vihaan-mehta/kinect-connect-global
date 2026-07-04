import * as React from "react";
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";
import { SENDER_ADDRESS, SITE_URL, styles } from "./_shared";

interface SignupEmailProps {
  siteName: string;
  siteUrl: string;
  recipient: string;
  confirmationUrl: string;
}

export const SignupEmail = ({ siteName, recipient, confirmationUrl }: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your email to activate your {siteName} team account</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FIRST Tech Challenge teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>Confirm your email</Heading>
          <Text style={styles.text}>Hi there,</Text>
          <Text style={styles.text}>
            Thanks for registering your team with {siteName}. Please confirm that{" "}
            <strong>{recipient}</strong> is the right address for your team account by clicking the
            button below.
          </Text>
          <Button style={styles.button} href={confirmationUrl}>
            Confirm email address
          </Button>
          <Text style={styles.smallText}>
            If the button doesn't work, copy and paste this link into your browser:
          </Text>
          <Text style={styles.linkFallback}>{confirmationUrl}</Text>
          <Hr style={styles.hr} />
          <Text style={styles.footer}>
            To make sure Kinect emails always reach your inbox, add
            <strong> {SENDER_ADDRESS} </strong> to your contacts.
          </Text>
          <Text style={styles.footer}>
            If you didn't register a team with Kinect, you can safely ignore this email.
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

export default SignupEmail;
