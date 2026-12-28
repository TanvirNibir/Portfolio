import { profile } from '@/data/profile'

// FormSubmit emails each message to profile.email. The first message ever sent from a site
// triggers an activation email; messages are delivered once its link is clicked.
const ENDPOINT = `https://formsubmit.co/ajax/${profile.email}`

export async function sendMessage({ name, email, message, _honey }) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      name,
      email,
      message,
      _honey,
      _subject: `Portfolio message from ${name}`,
      _template: 'table',
    }),
    signal: AbortSignal.timeout(20000),
  })
  const result = await response.json()
  // The service answers 200 with success: "false" when it did not deliver.
  if (!response.ok || String(result.success) !== 'true') {
    throw new Error(result.message || `FormSubmit answered ${response.status}`)
  }
}
