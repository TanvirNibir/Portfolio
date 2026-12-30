import { profile } from '@/content/profile'

/** The form sends by itself once profile.formKey is set; until then it hands over to the email app. */
export const canSend = Boolean(profile.formKey)

export const mailtoLink = ({ name, message }) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(`Message from ${name}`)}&body=${encodeURIComponent(message)}`

export async function sendMessage({ name, email, message, botcheck }) {
  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: profile.formKey,
      subject: `Portfolio message from ${name}`,
      from_name: 'Portfolio',
      name,
      email,
      message,
      botcheck,
    }),
    signal: AbortSignal.timeout(20000),
  })
  const result = await response.json()
  if (!response.ok || !result.success) {
    throw new Error(result.message || `Web3Forms answered ${response.status}`)
  }
}
