import type {Metadata} from 'next';
import {FilePenLine, BookPlus, KeyRound, MessageCircle, ArrowUpRight, ShieldCheck} from 'lucide-react';
import Link from '@/components/native-link';
import {CopyContactAddress} from '@/components/copy-contact-address';
import {contactEmail, contactMailto, contactGmail, contactTopics} from '@/lib/contact';
import {team, officials} from '@/lib/project-people';
import './contact.css';

export const metadata: Metadata = {
  title: {absolute: 'Contact | KUTA SLSU Gumaca'},
  description: 'Contact KUTA, the SLSU Gumaca research archive, for record corrections, adding verified research, SLSU account help, questions, and feedback.',
};
const icons = [FilePenLine, BookPlus, KeyRound, MessageCircle];
const maintainers = [...team, ...officials.filter(person => person.role === 'SLSU Gumaca University Librarian' || person.role === 'Research and Extension Coordinator')];

export default function Contact() {
  const email = contactEmail();
  return <main id="main" className="page-main contact-page"><div className="wrap contact-wrap">
    <div className="contact-intro"><p className="contact-eyebrow">CONTACT</p><h1>Contact KUTA</h1><p>Questions, corrections, or help with your account. Choose a topic so your message reaches the right person.</p></div>
    <div className="contact-topics">{contactTopics.map((topic, index) => {
      const Icon = icons[index];
      return <section key={topic.id} id={topic.id} className="contact-topic" aria-labelledby={`${topic.id}-title`}>
        <Icon className="contact-topic-icon" size={26} strokeWidth={1.7} aria-hidden="true"/>
        <h2 id={`${topic.id}-title`}>{topic.heading}</h2><p>{topic.sentence}</p>
        <div className="contact-topic-actions"><a className={`contact-action${index === 0 ? ' contact-action-primary' : ''}`} href={contactMailto(topic.subject, topic.body)}>{topic.button}<ArrowUpRight size={18} aria-hidden="true"/></a>
        <a className="contact-webmail" href={contactGmail(topic.subject, topic.body)} target="_blank" rel="noopener noreferrer" aria-label={`Write in Gmail: ${topic.heading} (opens in a new tab)`}>Write in Gmail<ArrowUpRight size={16} aria-hidden="true"/></a></div>
      </section>;
    })}</div>
    <CopyContactAddress email={email}/>
    <p className="contact-webmail-note">The email buttons open your mail app. Choose “Write in Gmail” to compose in your browser instead; Gmail sign-in may be required. Review your message and press Send there. You can also copy the address into any email service.</p>
    <p className="contact-before">Most sign-in questions are answered in the <Link href="/faq">FAQ</Link>.</p>
    <section className="contact-maintainers" aria-labelledby="maintainers-title"><h2 id="maintainers-title">Who Maintains KUTA</h2><ul>{maintainers.map(person => <li key={person.name}><h3>{person.name}</h3><p>{person.role}</p></li>)}</ul></section>
    <p className="contact-safety"><ShieldCheck size={22} aria-hidden="true"/><span>KUTA will never ask for your password or verification code by email.</span></p>
  </div></main>;
}
