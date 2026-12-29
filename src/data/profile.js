import { Github, Instagram, Linkedin, Twitter } from 'lucide-react'

export const profile = {
  name: 'Tanvir Nibir',
  email: 'tanvir.nibir@metropolia.fi',
  cv: '/cv/Tanvir-Nibir-CV.pdf',
  // Web3Forms access key for the contact form. It is public by design; get one at web3forms.com.
  formKey: '26564105-eb23-4351-87b5-ad2221a12202',
  github: 'https://github.com/TanvirNibir',
  linkedin: 'https://www.linkedin.com/in/tanvirnibir/',
  languages: [
    { name: 'English', level: 'fluent' },
    { name: 'Bengali', level: 'native' },
    { name: 'Finnish', level: 'basic' },
  ],
  links: [
    { icon: Github, label: 'GitHub', href: 'https://github.com/TanvirNibir' },
    { icon: Linkedin, label: 'LinkedIn', href: 'https://www.linkedin.com/in/tanvirnibir/' },
    { icon: Twitter, label: 'X', href: 'https://twitter.com/Tanvir_Nibir_' },
    { icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/callme.tanvirr/' },
  ],
}

// Update these three numbers each term.
export const studies = {
  school: 'Metropolia University of Applied Sciences',
  programme: 'Software Engineering, Mobile Development major',
  creditsDone: 120,
  creditsTotal: 240,
  gpa: 4.0,
  courses: [
    {
      title: 'Core software engineering',
      items: ['Software 1', 'Software 2', 'Object-oriented Programming', 'Programming Project'],
    },
    { title: 'Web development', items: ['Web Development', 'Web Project'] },
    { title: 'Hardware and systems', items: ['Hardware 1', 'Hardware 2'] },
  ],
}
