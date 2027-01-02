"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const RATIO = 16 / 9;
const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
type Point = { x: number; y: number };

function cropBounds(image: HTMLImageElement, center: Point, zoom: number) {
  const width = Math.min(image.naturalWidth, image.naturalHeight * RATIO) / zoom;
  const height = width / RATIO;
  const x = Math.max(0, Math.min(image.naturalWidth - width, center.x - width / 2));
  const y = Math.max(0, Math.min(image.naturalHeight - height, center.y - height / 2));
  return { x, y, width, height };
}

export default function LandscapeImageCropper({ valueUrl, onChange, onPendingChange }: {
  valueUrl?: string;
  onChange: (file: File | null) => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const [source, setSource] = useState("");
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [center, setCenter] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [applied, setApplied] = useState(false);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const drag = useRef<{ x: number; y: number; center: Point } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);
  useEffect(() => {
    if (!source) return;
    let active = true;
    const next = new window.Image();
    next.onload = () => {
      if (!active) return;
      setImage(next);
      setCenter({ x: next.naturalWidth / 2, y: next.naturalHeight / 2 });
      setZoom(1);
    };
    next.onerror = () => {
      if (active) {
        toast.error("This image could not be opened.");
        setSource("");
        onPendingChange(false);
      }
    };
    next.src = source;
    return () => { active = false; };
  }, [source]); // The source owns the image lifecycle.

  function selectFile(file: File) {
    if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      toast.error("Choose a JPEG, PNG, WebP or AVIF image under 5 MB.");
      return;
    }
    setImage(null);
    setApplied(false);
    setSource(URL.createObjectURL(file));
    onPendingChange(true);
  }

  async function loadUrl(targetUrl = url) {
    setBusy(true);
    try {
      const response = await fetch(targetUrl);
      if (!response.ok) throw new Error("Could not load that image.");
      const blob = await response.blob();
      selectFile(new File([blob], "image", { type: blob.type }));
    } catch {
      toast.error("Could not load the image URL. Download it and choose the file instead.");
    } finally { setBusy(false); }
  }

  function changeCrop() {
    setApplied(false);
    onPendingChange(true);
  }

  async function applyCrop() {
    if (!image) return;
    const box = cropBounds(image, center, zoom);
    const output = document.createElement("canvas");
    output.width = 1600;
    output.height = 900;
    const context = output.getContext("2d");
    if (!context) { toast.error("Could not prepare the crop."); return; }
    context.drawImage(image, box.x, box.y, box.width, box.height, 0, 0, 1600, 900);
    setBusy(true);
    output.toBlob((blob) => {
      setBusy(false);
      if (!blob) { toast.error("Could not prepare the crop."); return; }
      const extension = blob.type === "image/webp" ? "webp" : "png";
      onChange(new File([blob], `crop.${extension}`, { type: blob.type }));
      setApplied(true);
      onPendingChange(false);
    }, "image/webp", 0.9);
  }

  function reset() {
    setSource("");
    setImage(null);
    setApplied(false);
    if (fileInput.current) fileInput.current.value = "";
    onChange(null);
    onPendingChange(false);
  }

  return <div className="space-y-3">
    <label className="grid gap-1.5 text-sm font-medium">
      Choose image
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={(event) => { const file = event.target.files?.[0]; if (file) selectFile(file); }}
        className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary-light file:px-3 file:py-2 file:font-semibold file:text-primary" />
    </label>
    <div className="flex gap-2">
      <input type="url" aria-label="Image URL to crop" placeholder="Image URL (optional)" value={url}
        onChange={(event) => setUrl(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm" />
      <button type="button" disabled={!url.trim() || busy} onClick={() => void loadUrl()} className="rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-50">Load</button>
    </div>
    {source && image ? <>
      <p className="text-xs text-muted">Drag the outlined 16:9 frame over the image, then adjust zoom.</p>
      <div aria-label="16:9 crop selector"
        className="relative mx-auto touch-none overflow-hidden rounded-lg bg-surface-secondary"
        style={{ width: `min(100%, 320px, ${360 * image.naturalWidth / image.naturalHeight}px)`, aspectRatio: `${image.naturalWidth} / ${image.naturalHeight}` }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const box = cropBounds(image, center, zoom);
          drag.current = { x: event.clientX, y: event.clientY, center: { x: box.x + box.width / 2, y: box.y + box.height / 2 } };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const box = cropBounds(image, drag.current.center, zoom);
          const x = drag.current.center.x + (event.clientX - drag.current.x) * image.naturalWidth / rect.width;
          const y = drag.current.center.y + (event.clientY - drag.current.y) * image.naturalHeight / rect.height;
          setCenter({ x: Math.max(box.width / 2, Math.min(image.naturalWidth - box.width / 2, x)), y: Math.max(box.height / 2, Math.min(image.naturalHeight - box.height / 2, y)) });
          changeCrop();
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}>
        <img src={source} alt="" draggable={false} className="pointer-events-none absolute inset-0 size-full" />
        {(() => {
          const box = cropBounds(image, center, zoom);
          return <div className="pointer-events-none absolute border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]"
            style={{ left: `${box.x / image.naturalWidth * 100}%`, top: `${box.y / image.naturalHeight * 100}%`,
              width: `${box.width / image.naturalWidth * 100}%`, height: `${box.height / image.naturalHeight * 100}%` }} />;
        })()}
      </div>
      <label className="grid gap-1 text-sm">Zoom
        <input type="range" min={1} max={4} step={0.05} value={zoom} onChange={(event) => { setZoom(Number(event.target.value)); changeCrop(); }} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy || applied} onClick={() => void applyCrop()} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">{applied ? "Crop applied" : "Use 16:9 crop"}</button>
        <button type="button" onClick={reset} className="rounded-lg border border-border px-3 py-2 text-sm">Cancel crop</button>
      </div>
    </> : valueUrl && !source ? <div className="space-y-2">
      <img src={valueUrl} alt="Current image" className="aspect-[16/9] w-20 rounded-lg border border-border object-cover" />
      <button type="button" disabled={busy} onClick={() => { setUrl(valueUrl); void loadUrl(valueUrl); }} className="text-sm text-primary underline">Crop current image</button>
    </div> : null}
    <p className="text-xs text-muted">Cropped uploads are 1600 × 900 pixels. Source images must be under 5 MB.</p>
  </div>;
}
