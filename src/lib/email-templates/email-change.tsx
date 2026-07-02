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

interface EmailChangeEmailProps {
  siteName: string
  oldEmail: string
  email: string
  newEmail: string
  confirmationUrl: string
}

export const EmailChangeEmail = ({
  siteName,
  oldEmail,
  newEmail,
  confirmationUrl,
}: EmailChangeEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your new email for {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FTC teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>Confirm your email change</Heading>
          <Text style={styles.text}>
            You requested to change your {siteName} email address from{' '}
            <Link href={`mailto:${oldEmail}`} style={styles.link}>{oldEmail}</Link>{' '}
            to{' '}
            <Link href={`mailto:${newEmail}`} style={styles.link}>{newEmail}</Link>.
          </Text>
          <Button style={styles.button} href={confirmationUrl}>
            Confirm email change
          </Button>
          <Text style={styles.smallText}>
            If the button doesn't work, copy and paste this link into your browser:
          </Text>
          <Text style={styles.linkFallback}>{confirmationUrl}</Text>
          <Text style={styles.smallText}>
            Didn't request this? Please secure your account right away.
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

export default EmailChangeEmail
