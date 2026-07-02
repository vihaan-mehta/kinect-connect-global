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

interface RecoveryEmailProps {
  siteName: string
  confirmationUrl: string
}

export const RecoveryEmail = ({ siteName, confirmationUrl }: RecoveryEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Reset your {siteName} password</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FTC teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>Reset your password</Heading>
          <Text style={styles.text}>
            We received a request to reset your password for {siteName}. Click
            the button below to choose a new one.
          </Text>
          <Button style={styles.button} href={confirmationUrl}>
            Reset my password
          </Button>
          <Text style={styles.smallText}>
            If the button doesn't work, copy and paste this link into your browser:
          </Text>
          <Text style={styles.linkFallback}>{confirmationUrl}</Text>
          <Text style={styles.smallText}>
            Didn't request this? You can safely ignore this email — your password
            won't change.
          </Text>
        </Section>
        <Section style={styles.footerBar}>
          <Text style={styles.footer}>
            <Link href={`mailto:${SENDER_ADDRESS}`} style={styles.footerLink}>{SENDER_ADDRESS}</Link>
            {' · '}
            <Link href={SITE_URL} style={styles.footerLink}>{SITE_URL.replace('https://', '')}</Link>
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default RecoveryEmail
