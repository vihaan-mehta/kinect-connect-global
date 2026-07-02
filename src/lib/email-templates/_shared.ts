// Shared branded styles for Kinect emails. Email clients (Gmail, Outlook)
// strip <style> tags and don't support CSS variables, so styles must be inline
// constants. Body background stays #ffffff per platform rules; brand accents
// go on the container, heading, and buttons.

export const BRAND = {
  primary: "#3B5BEF",
  primaryDark: "#2A46C9",
  gradient: "linear-gradient(135deg, #3B5BEF 0%, #6B8BFF 100%)",
  ink: "#1A1F36",
  body: "#4A5170",
  muted: "#8A90A8",
  border: "#E4E7F1",
  surface: "#F7F8FC",
  accent: "#EEF1FE",
};

export const styles = {
  main: {
    backgroundColor: "#ffffff",
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif",
    margin: 0,
    padding: "24px 12px",
  },
  container: {
    maxWidth: "560px",
    margin: "0 auto",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    border: `1px solid ${BRAND.border}`,
    overflow: "hidden" as const,
  },
  header: {
    background: BRAND.gradient,
    padding: "28px 32px",
    color: "#ffffff",
  },
  brand: {
    fontFamily: "'Space Grotesk', 'Inter', Arial, sans-serif",
    fontSize: "20px",
    fontWeight: 700 as const,
    color: "#ffffff",
    letterSpacing: "-0.01em",
    margin: 0,
  },
  brandTag: {
    fontSize: "12px",
    color: "rgba(255,255,255,0.85)",
    margin: "4px 0 0",
    letterSpacing: "0.02em",
  },
  content: { padding: "28px 32px 8px" },
  h1: {
    fontFamily: "'Space Grotesk', 'Inter', Arial, sans-serif",
    fontSize: "22px",
    fontWeight: 700 as const,
    color: BRAND.ink,
    margin: "0 0 16px",
    letterSpacing: "-0.01em",
  },
  text: {
    fontSize: "15px",
    color: BRAND.body,
    lineHeight: "1.65",
    margin: "0 0 16px",
  },
  smallText: {
    fontSize: "13px",
    color: BRAND.muted,
    lineHeight: "1.5",
    margin: "20px 0 8px",
  },
  linkFallback: {
    fontSize: "12px",
    color: BRAND.primary,
    wordBreak: "break-all" as const,
    margin: "0 0 8px",
  },
  button: {
    background: BRAND.gradient,
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: 600 as const,
    borderRadius: "10px",
    padding: "13px 26px",
    textDecoration: "none",
    display: "inline-block",
    margin: "8px 0 20px",
  },
  code: {
    display: "inline-block",
    fontFamily: "'JetBrains Mono', 'Menlo', monospace",
    fontSize: "24px",
    fontWeight: 700 as const,
    color: BRAND.primary,
    backgroundColor: BRAND.accent,
    borderRadius: "10px",
    padding: "12px 20px",
    letterSpacing: "0.2em",
    margin: "8px 0 20px",
  },
  hr: { borderColor: BRAND.border, margin: "24px 0" },
  footer: {
    fontSize: "12px",
    color: BRAND.muted,
    lineHeight: "1.6",
    margin: "0 0 10px",
  },
  footerBar: {
    backgroundColor: BRAND.surface,
    padding: "20px 32px",
    borderTop: `1px solid ${BRAND.border}`,
  },
  footerLink: { color: BRAND.primary, textDecoration: "underline" },
  link: { color: BRAND.primary, textDecoration: "underline" },
};

export const SITE_URL = "https://kinect-global.com";
export const SENDER_ADDRESS = "noreply@notify.kinect-global.com";
