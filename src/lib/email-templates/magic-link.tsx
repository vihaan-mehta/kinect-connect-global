import * as React from 'react'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import { SITE_URL, SENDER_ADDRESS, styles } from './_shared'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({ siteName, confirmationUrl }: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Sign in to {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FTC teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>Sign in to your team account</Heading>
          <Text style={styles.text}>
            You requested a sign-in link for {siteName}. Click the button below to
            access your team dashboard. The link expires shortly.
          </Text>
          <Button style={styles.button} href={confirmationUrl}>
            Sign in to Kinect
          </Button>
          <Text style={styles.smallText}>
            If the button doesn't work, copy and paste this link into your browser:
          </Text>
          <Text style={styles.linkFallback}>{confirmationUrl}</Text>
          <Text style={styles.smallText}>
            Didn't request this? You can safely ignore this email.
          </Text>
        </Section>
        <Section style={styles.footerBar}>
          <Text style={styles.footer}>
            Add <Link href={`mailto:${SENDER_ADDRESS}`} style={styles.footerLink}>{SENDER_ADDRESS}</Link> to
            your contacts so future sign-in links land in your inbox.
          </Text>
          <Text style={styles.footer}>
            <Link href={SITE_URL} style={styles.footerLink}>{SITE_URL.replace('https://', '')}</Link>
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail
