import * as React from 'react'
import {
  Body,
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

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Kinect verification code</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.header}>
          <Text style={styles.brand}>Kinect</Text>
          <Text style={styles.brandTag}>Connecting FTC teams worldwide</Text>
        </Section>
        <Section style={styles.content}>
          <Heading style={styles.h1}>Confirm reauthentication</Heading>
          <Text style={styles.text}>Use the code below to confirm your identity:</Text>
          <Text style={styles.code}>{token}</Text>
          <Text style={styles.smallText}>
            This code expires shortly. Didn't request it? You can safely ignore
            this email.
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

export default ReauthenticationEmail
