"use client";

import { useContent, useEdit } from "./Edit";
import { useUpload } from "./Upload";

// Company logo; in edit mode clicking it uploads a new one.
export default function CompanyLogo() {
  const { company } = useContent();
  const { editing } = useEdit();
  const { upload, busy } = useUpload();
  const inner = (
    <>
      <span>{company.name[0]}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {company.logo && <img key={company.logo} src={company.logo} alt={`${company.name} logo`} />}
    </>
  );
  if (!editing) return <div className="co__logo">{inner}</div>;
  return (
    <button type="button" className="co__logo co__logo--edit" title="Upload a new logo" onClick={() => upload("company.logo")}>
      {inner}
      <i>{busy === "company.logo" ? "…" : "Change"}</i>
    </button>
  );
}
