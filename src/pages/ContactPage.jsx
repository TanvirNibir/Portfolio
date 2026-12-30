import { useState } from 'react'
import { profile } from '@/content/profile'
import ContactForm from '@/features/contact/ContactForm'

export default function ContactPage() {
  const [sent, setSent] = useState(false)

  return (
    <>
      <header className="pageHead">
        <h1>Write to me</h1>
      </header>
      <div className="contact">
        <figure className="mailbox" data-sent={sent || undefined}>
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
          <ContactForm onSent={setSent} />
        </div>
      </div>
    </>
  )
}
