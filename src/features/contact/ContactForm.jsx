import { useState } from 'react'
import { profile } from '@/content/profile'
import { canSend, mailtoLink, sendMessage } from './sendMessage'

/** Sends a message to Tanvir. `onSent` is told whether the last message has gone out. */
export default function ContactForm({ onSent }) {
  const [status, setStatus] = useState('idle') // idle, sending, sent, failed or handedOver
  const [draft, setDraft] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    setDraft(fields)
    if (!canSend) {
      window.location.href = mailtoLink(fields)
      setStatus('handedOver')
      return
    }
    setStatus('sending')
    try {
      await sendMessage(fields)
      setStatus('sent')
      onSent(true)
    } catch (error) {
      console.error('Contact form:', error)
      setStatus('failed')
    }
  }

  const writeAnother = () => {
    setStatus('idle')
    onSent(false)
  }

  if (status === 'sent') {
    return (
      <div className="formDone" role="status">
        <h2>Message sent</h2>
        <p>
          Thanks, {draft.name}. I’ll reply to {draft.email}.
        </p>
        <button type="button" className="button" onClick={writeAnother}>
          Write another message
        </button>
      </div>
    )
  }

  return (
    <form className="formFields" onSubmit={handleSubmit}>
      <label>
        Your name
        <input type="text" name="name" autoComplete="name" required />
      </label>
      {canSend && (
        <label>
          Your email
          <input type="email" name="email" autoComplete="email" required />
        </label>
      )}
      <label>
        Message
        <textarea name="message" rows={6} required />
      </label>
      <input
        className="trap"
        type="text"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <button type="submit" className="button" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : canSend ? 'Send message' : 'Open in email app'}
      </button>
      <p className="formNote" role="status">
        {status === 'failed' && (
          <>
            The message didn’t go through. Try again, or{' '}
            <a href={mailtoLink(draft)}>send it from your email app</a>.
          </>
        )}
        {status === 'handedOver' &&
          `Send the message from your email app. If nothing opened, write to ${profile.email}.`}
      </p>
    </form>
  )
}
