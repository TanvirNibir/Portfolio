import { useState } from 'react'
import { ArrowUpRight, CheckCircle, FileText, Mail, Send } from 'lucide-react'
import GlassCard from '@/components/GlassCard'
import LocalTime from '@/components/LocalTime'
import PageHead from '@/components/PageHead'
import Reveal from '@/components/Reveal'
import { profile } from '@/data/profile'
import { canSend, mailtoLink, sendMessage } from '@/lib/sendMessage'

const [name, domain] = profile.email.split('@')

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
      <PageHead title="Get in touch">
        <p>Have a role, a project or a question? Write to me.</p>
      </PageHead>
      <div className="wrap contact">
        <Reveal className="contactInfo">
          <a className="contactEmail" href={`mailto:${profile.email}`}>
            <Mail size={28} strokeWidth={1.7} />
            <span>
              {name}
              <wbr />@{domain}
            </span>
          </a>
          <div className="contactTile">
            <p className="tileNumber">
              <LocalTime />
            </p>
            <p>My time, in Finland</p>
          </div>
          <a className="contactTile" href={profile.cv} target="_blank" rel="noopener noreferrer">
            <FileText size={34} strokeWidth={1.5} />
            <p>Read my CV</p>
          </a>
          <ul className="contactLinks">
            {profile.links.map(({ icon: Icon, label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <Icon size={20} /> {label} <ArrowUpRight size={18} />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.12}>
          <GlassCard className="contactForm">
            {status === 'sent' ? (
              <div className="formDone" role="status">
                <span className="iconBadge">
                  <CheckCircle size={24} />
                </span>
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
                <button type="submit" className="button buttonPrimary" disabled={status === 'sending'}>
                  <Send size={18} />{' '}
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
          </GlassCard>
        </Reveal>
      </div>
    </>
  )
}
