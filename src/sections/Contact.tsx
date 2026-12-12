import { contact, profile } from '../content';
import { Level } from '../components/ui';

export function Contact() {
  return (
    <Level lvl={7} side="right" className="contact-section">
      <div className="card contact">
        <span className="tag">{contact.tag}</span>
        <div className="contact-head">
          <img src={profile.photo} alt="Ephraim Borseta" width={76} height={76} />
          <div>
            <h2>{contact.title}</h2>
            <span>{contact.pitch}</span>
          </div>
        </div>
        <div className="contact-links">
          {contact.links.map((l) => (
            <a key={l.label} href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
              <span>{l.label}</span><span>{l.value}</span>
            </a>
          ))}
        </div>
        <div className="ctas">
          <a href={`mailto:${profile.email}`} className="btn-primary">{contact.cta}</a>
          <a href={profile.cv} className="btn-ghost" download="CV-Ephraim-Borseta.pdf">CV PDF ↓</a>
        </div>
        <span className="langs">{contact.languages}</span>
      </div>
    </Level>
  );
}
