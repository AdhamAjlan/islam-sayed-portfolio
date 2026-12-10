"use client";

// Hero photo upload: removes the background in the browser (no server, no API key),
// shows before / after, then uploads either the cut-out (pop-out hero) or the original (card).
import { useEffect, useState } from "react";
import { toast } from "@/lib/site";
import { useEdit } from "./Edit";
import { IMAGE_TYPES, pickFile, uploadFile } from "./Upload";

type Stage =
  | { k: "idle" }
  | { k: "working"; original: string; label: string; pct: number }
  | { k: "ready"; original: string; cutout: string; file: File; blob: Blob }
  | { k: "failed"; original: string; file: File }
  | { k: "uploading"; original: string; cutout?: string };

export default function PortraitUploader() {
  const { set } = useEdit();
  const [stage, setStage] = useState<Stage>({ k: "idle" });

  const start = async () => {
    const file = await pickFile(IMAGE_TYPES);
    if (!file) return;
    const original = URL.createObjectURL(file);
    setStage({ k: "working", original, label: "Loading the AI model…", pct: 0 });
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(file, {
        model: "isnet_fp16",
        output: { format: "image/png", quality: 1 },
        progress: (key, cur, total) => {
          const downloading = key.startsWith("fetch");
          setStage(s => s.k === "working"
            ? { ...s, label: downloading ? "Downloading the AI model (first time only)…" : "Removing the background…", pct: total ? Math.round(cur / total * 100) : s.pct }
            : s);
        },
      });
      setStage({ k: "ready", original, cutout: URL.createObjectURL(blob), file, blob });
    } catch {
      setStage({ k: "failed", original, file });
    }
  };

  useEffect(() => {
    const open = () => { if (stage.k === "idle") start(); };
    addEventListener("site:portrait", open);
    return () => removeEventListener("site:portrait", open);
  });

  const close = () => setStage({ k: "idle" });

  const use = async (mode: "cutout" | "card") => {
    if (stage.k !== "ready" && stage.k !== "failed") return;
    const { original, file } = stage;
    const cutout = stage.k === "ready" ? stage.cutout : undefined;
    setStage({ k: "uploading", original, cutout });
    try {
      const base = file.name.replace(/\.[^.]+$/, "");
      const url = mode === "cutout" && stage.k === "ready"
        ? await uploadFile(stage.blob, `${base}-cutout.png`)
        : await uploadFile(file, file.name);
      set("person.photo", url);
      set("person.photoMode", mode);
      toast("Photo updated — press Save changes to keep it");
      close();
    } catch (e) {
      toast((e as Error).message || "Upload failed");
      setStage(stage);
    }
  };

  if (stage.k === "idle") return null;
  return (
    <div className="pu" role="dialog" aria-modal="true" aria-label="Hero photo">
      <div className="pu__box">
        <div className="pu__head"><b>Hero photo</b>{stage.k !== "uploading" && <button onClick={close}>✕</button>}</div>

        <div className="pu__grid">
          <figure><figcaption>Original · shown as a card</figcaption><div className="pu__img"><img src={stage.original} alt="" /></div></figure>
          <figure>
            <figcaption>Cut-out · steps out of the globe</figcaption>
            <div className="pu__img pu__img--check">
              {stage.k === "working" && (
                <div className="pu__work"><span className="pu__spin" /><p>{stage.label}</p><i style={{ width: `${stage.pct}%` }} /></div>
              )}
              {(stage.k === "ready" || (stage.k === "uploading" && stage.cutout)) && <img src={stage.k === "ready" ? stage.cutout : stage.cutout} alt="" />}
              {stage.k === "failed" && <div className="pu__work"><p>Couldn&apos;t remove the background on this device. You can still use the photo as a card.</p></div>}
            </div>
          </figure>
        </div>

        <div className="pu__actions">
          {stage.k === "uploading" ? <span className="hint">Uploading…</span> : (
            <>
              <button className="btn btn--ghost" onClick={close}>Cancel</button>
              <button className="btn btn--ghost" disabled={stage.k === "working"} onClick={() => use("card")}>Use original as card</button>
              <button className="btn btn--gold" disabled={stage.k !== "ready"} onClick={() => use("cutout")}>Use cut-out</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
