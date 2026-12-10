// Static sections. Structure comes from the JSON; every text goes through <T>/<R>
// so it can be edited inline by the admin.
import type { Content } from "@/lib/content";
import { R, T } from "./Edit";
import ParticleGlobe from "./ParticleGlobe";
import HeroPerson from "./HeroPerson";
import StatValue from "./StatValue";
import CopyEmail from "./CopyEmail";
import { CapIcon, FileIcon, LinkedInIcon, PhoneIcon } from "./Icons";

export function Hero({ c }: { c: Content }) {
  return (
    <section className="hero">
      <ParticleGlobe />
      <HeroPerson />
      <div className="hero__content">
        <div className="wrap">
          <div className="hero__status h-in"><i className="live" /><T p="hero.status" /></div>
          <h1 className="hero__name">
            <span className="ln"><span className="h-ln"><T p="person.firstName" /></span></span>
            <span className="ln"><span className="h-ln"><em><T p="person.lastName" />.</em></span></span>
          </h1>
          <div className="hero__role h-in">
            {c.person.headline.map((_, i) => <T key={i} className={`chip${i === 0 ? " chip--gold" : ""}`} p={`person.headline.${i}`} />)}
          </div>
          <T as="p" className="hero__desc h-in" p="person.intro" />
          <div className="hero__cta h-in">
            <a href="#journey" className="btn btn--gold"><T p="hero.ctaPrimary" /></a>
            <a href="#contact" className="btn btn--ghost"><T p="hero.ctaSecondary" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Stats({ c }: { c: Content }) {
  return (
    <section className="stats">
      <div className="wrap stats__grid">
        {c.stats.map((s, i) => (
          <div className="stat rv" key={i}>
            <div className="stat__v"><StatValue i={i} />{s.suffix && <sup>{s.suffix}</sup>}</div>
            <T as="div" className="stat__l" p={`stats.${i}.label`} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function About({ c }: { c: Content }) {
  return (
    <section className="about" id="about">
      <div className="wrap about__grid">
        <div>
          <span className="label rv"><i className="dot" /><T p="about.label" /></span>
          <R as="div" className="h2 rv" p="about.heading" />
          <T as="p" className="lead rv" p="about.text" />
          <div className="about__facts rv">
            {c.about.facts.map((_, i) => (
              <div className="fact" key={i}><T as="small" p={`about.facts.${i}.label`} /><T as="b" p={`about.facts.${i}.value`} /></div>
            ))}
          </div>
        </div>
        <div className="quote-card rv">
          <div className="quote-card__mark">“</div>
          <T as="div" className="quote-card__text" p="about.statement" />
          <div className="quote-card__sign">
            <div><b>{c.person.firstName} {c.person.lastName}</b><small>{c.person.title}, {c.company.name}</small></div>
            <span className="hint">{c.person.location}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Company({ c }: { c: Content }) {
  const co = c.company;
  return (
    <section className="company" id="company">
      <div className="wrap">
        <span className="label rv"><i className="dot" /><T p="company.label" /></span>
        <R as="div" className="h2 rv" p="company.heading" />
        <div className="co rv">
          <div className="co__main">
            <div className="co__brand">
              <div className="co__logo">
                <span>{co.name[0]}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {co.logo && <img src={co.logo} alt={`${co.name} logo`} />}
              </div>
              <div><small>Company</small><T as="b" p="company.name" /><T p="company.tagline" /></div>
            </div>
            <T as="p" className="co__desc" p="company.description" />
            <div className="co__services">{co.services.map((_, i) => <T key={i} className="chip" p={`company.services.${i}`} />)}</div>
            <div className="co__cta">
              {co.website && <a href={co.website} className="btn btn--gold" target="_blank" rel="noopener">Visit website ↗</a>}
              {co.facebook && <a href={co.facebook} className="btn btn--ghost" target="_blank" rel="noopener">Facebook ↗</a>}
            </div>
          </div>
          <dl className="co__facts">
            {co.facts.map((_, i) => <div key={i}><T as="small" p={`company.facts.${i}.label`} className="dt" /><T as="b" className="dd" p={`company.facts.${i}.value`} /></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function Experience({ c }: { c: Content }) {
  return (
    <section className="ventures" id="experience">
      <div className="wrap">
        <span className="label rv"><i className="dot" /><T p="experience.label" /></span>
        <R as="div" className="h2 rv" p="experience.heading" />
        <div className="v-grid">
          {c.experience.roles.map((r, i) => (
            <article className={`v-card tilt rv${"main" in r && r.main ? " v-card--main" : ""}`} key={i}>
              <div className="v-top"><T className="role" p={`experience.roles.${i}.role`} /><T p={`experience.roles.${i}.period`} /></div>
              <div>
                <T as="div" className={`v-title${"main" in r && r.main ? " v-title--main" : ""}`} p={`experience.roles.${i}.company`} />
                <ul className="v-list">{r.points.map((_, k) => <li key={k}><T p={`experience.roles.${i}.points.${k}`} /></li>)}</ul>
                {"kpis" in r && r.kpis && (
                  <div className="v-kpis">{r.kpis.map((_, k) => <div key={k}><T as="b" p={`experience.roles.${i}.kpis.${k}.value`} /><T as="small" p={`experience.roles.${i}.kpis.${k}.label`} /></div>)}</div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Capabilities({ c }: { c: Content }) {
  return (
    <section className="caps" id="caps">
      <div className="wrap">
        <span className="label rv"><i className="dot" /><T p="capabilities.label" /></span>
        <R as="div" className="h2 rv" p="capabilities.heading" />
        <div className="caps__grid">
          {c.capabilities.groups.map((g, i) => (
            <div className="cap rv" key={i}>
              <div className="cap__head"><T as="b" className="cap__title" p={`capabilities.groups.${i}.title`} /><span className="cap__ic"><CapIcon name={g.icon as "globe" | "chart" | "bars"} /></span></div>
              <ul>{g.items.map((_, k) => <li key={k}><T p={`capabilities.groups.${i}.items.${k}.label`} /><T as="small" p={`capabilities.groups.${i}.items.${k}.code`} /></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact({ c }: { c: Content }) {
  const p = c.person;
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div className="c-box rv">
          <div>
            <span className="label"><i className="dot" /><T p="contact.label" /></span>
            <R as="div" className="c-title" p="contact.heading" />
            <T as="p" className="lead" p="contact.lead" />
            <div className="c-avail"><i className="live" /><T p="contact.availability" /></div>
          </div>
          <div className="c-list">
            <a className="c-item c-item--li" href={p.linkedin || "#contact"} target={p.linkedin ? "_blank" : undefined} rel="noopener">
              <span className="c-ic"><LinkedInIcon /></span>
              <span><small>LinkedIn</small><b className={p.linkedin ? "" : "ph"}>{p.linkedin ? p.linkedin.replace(/^https?:\/\/(www\.)?/, "") : c.contact.linkedinPlaceholder}</b></span>
              <span className="c-arrow">↗</span>
            </a>
            <CopyEmail />
            <a className="c-item" href={p.phoneHref}>
              <span className="c-ic"><PhoneIcon /></span>
              <span><small>Phone · WhatsApp</small><b>{p.phone}</b></span><span className="c-arrow">→</span>
            </a>
            <a className="c-item" href={p.cv} download>
              <span className="c-ic"><FileIcon /></span>
              <span><small>Curriculum Vitae</small><b>Download CV · PDF</b></span><span className="c-arrow">↓</span>
            </a>
          </div>
        </div>
        <footer className="foot">
          <span>© {new Date().getFullYear()} {p.firstName} {p.lastName} · {p.title}, {c.company.name}</span>
          <span><a href="#top">Back to top ↑</a></span>
        </footer>
      </div>
    </section>
  );
}
