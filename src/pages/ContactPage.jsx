import { useState } from 'react'
import { CheckCircle, Mail, Send } from 'lucide-react'
import GlassCard from '@/components/GlassCard'
import Reveal from '@/components/Reveal'
import { profile } from '@/data/profile'
import { sendMessage } from '@/lib/sendMessage'

const mailtoLink = ({ name, message }) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(`Message from ${name}`)}&body=${encodeURIComponent(message)}`

export default function ContactPage() {
  const [status, setStatus] = useState('idle') // idle, sending, sent or failed
  const [draft, setDraft] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    setDraft(fields)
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
    <div className="wrap page contact">
      <Reveal className="contactText">
        <h1>
          Get in <span className="gradientText">touch</span>
        </h1>
        <p>Have a role, a project or a question? Write to me.</p>
        <p>
          <a className="contactEmail" href={`mailto:${profile.email}`}>
            <Mail size={20} /> {profile.email}
          </a>
        </p>
      </Reveal>
      <Reveal delay={0.12}>
        <GlassCard className="contactForm">
          {status === 'sent' ? (
            <div className="formDone" role="status">
              <span className="iconBadge">
                <CheckCircle size={24} />
              </span>
              <h2>Message sent</h2>
              <p>Thanks, {draft.name}. I'll reply to {draft.email}.</p>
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
              <label>
                Your email
                <input type="email" name="email" autoComplete="email" required />
              </label>
              <label>
                Message
                <textarea name="message" rows={6} required />
              </label>
              <input className="trap" type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <button type="submit" className="button buttonPrimary" disabled={status === 'sending'}>
                <Send size={18} /> {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>
              <p className="formNote" role="status">
                {status === 'failed' ? (
                  <>
                    The message didn't go through. Try again, or{' '}
                    <a href={mailtoLink(draft)}>send it from your email app</a>.
                  </>
                ) : (
                  'Delivered to my inbox by FormSubmit.'
                )}
              </p>
            </form>
          )}
        </GlassCard>
      </Reveal>
    </div>
  )
}
