"use client";

// Client logo wall. Logos render as monochrome marks in the site's colours and show their real colours on hover.
// Badge-style logos (white text on a colour shape) set "keepColor": true so they stay legible.
// Clients without a logo file get a typographic wordmark. In edit mode, click a logo to upload a new one.
import { R, T, useContent, useEdit } from "./Edit";
import { useUpload } from "./Upload";

export default function Clients() {
  const { clients } = useContent();
  const { editing } = useEdit();
  const { upload, busy } = useUpload();

  return (
    <section className="clients" id="clients">
      <div className="wrap">
        <div className="clients__head">
          <div>
            <span className="label rv"><i className="dot" /><T p="clients.label" /></span>
            <R as="div" className="h2 rv" p="clients.heading" />
          </div>
          <T as="p" className="lead rv" p="clients.lead" />
        </div>
        <ul className="cl-grid">
          {clients.items.map((c, i) => {
            const mark = c.logo
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={c.logo} alt={`${c.name} logo`} loading="lazy" className={"keepColor" in c && c.keepColor ? "is-color" : undefined} />
              : <span className="cl__word">{c.name}</span>;
            return (
              <li className="cl rv" key={i}>
                {editing ? (
                  <button type="button" className="cl__logo cl__logo--edit" onClick={() => upload(`clients.items.${i}.logo`)} title="Upload logo">
                    {mark}<i>{busy === `clients.items.${i}.logo` ? "Uploading…" : c.logo ? "Change logo" : "Upload logo"}</i>
                  </button>
                ) : <div className="cl__logo">{mark}</div>}
                <div className="cl__meta">
                  <T as="b" p={`clients.items.${i}.name`} />
                  <T as="small" p={`clients.items.${i}.sector`} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
