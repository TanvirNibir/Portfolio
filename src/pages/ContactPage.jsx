import { useState } from 'react'
import { profile } from '@/data/profile'
import { canSend, mailtoLink, sendMessage } from '@/lib/sendMessage'

export default function ContactPage() {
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
    } catch (error) {
      console.error('Contact form:', error)
      setStatus('failed')
    }
  }

  return (
    <>
      <header className="pageHead">
        <h1>Write to me</h1>
      </header>
      <div className="contact">
        <figure className="mailbox" data-sent={status === 'sent' || undefined}>
          <img
            src="/images/mailbox-down.webp"
            width="1200"
            height="1500"
            alt="Red mailbox with the name Nibir, covered in snow, in front of birches"
          />
          <img src="/images/mailbox-up.webp" width="1200" height="1500" alt="" />
        </figure>
        <div className="contactForm">
          <p className="contactMail">
            Have a role, a project or a question? Use the form, or write to{' '}
            <a href={`mailto:${profile.email}`}>{profile.email}</a>.
          </p>
          {status === 'sent' ? (
            <div className="formDone" role="status">
              <h2>Message sent</h2>
              <p>
                Thanks, {draft.name}. I'll reply to {draft.email}.
              </p>
              <button type="button" className="button" onClick={() => setStatus('idle')}>
                Write another message
              </button>
            </div>
          ) : (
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
                    The message didn't go through. Try again, or{' '}
                    <a href={mailtoLink(draft)}>send it from your email app</a>.
                  </>
                )}
                {status === 'handedOver' &&
                  `Send the message from your email app. If nothing opened, write to ${profile.email}.`}
              </p>
            </form>
          )}
        </div>
      </div>
    </>
  )
}
