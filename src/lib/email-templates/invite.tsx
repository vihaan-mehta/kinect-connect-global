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

interface InviteEmailProps {
  siteName: string
  siteUrl: string
  confirmationUrl: string
}

export const InviteEmail = ({ siteName, confirmationUrl }: InviteEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You've been invited to join {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FTC teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>You've been invited</Heading>
          <Text style={styles.text}>
            You've been invited to join {siteName}. Click below to accept and
            set up your team account.
          </Text>
          <Button style={styles.button} href={confirmationUrl}>
            Accept invitation
          </Button>
          <Text style={styles.smallText}>
            If the button doesn't work, copy and paste this link into your browser:
          </Text>
          <Text style={styles.linkFallback}>{confirmationUrl}</Text>
          <Text style={styles.smallText}>
            Weren't expecting this? You can safely ignore this email.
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

export default InviteEmail
