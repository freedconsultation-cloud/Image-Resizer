"use client";

import { useState, useRef, useCallback } from "react";

interface Preset {
  label: string;
  w: number;
  h: number;
}

const PRESETS: Record<string, Preset[]> = {
  "Social Media": [
    { label: "Instagram Square", w: 1080, h: 1080 },
    { label: "Instagram Portrait", w: 1080, h: 1350 },
    { label: "Instagram Story / TikTok", w: 1080, h: 1920 },
    { label: "X / Twitter Post", w: 1200, h: 675 },
    { label: "Facebook Post", w: 1200, h: 630 },
    { label: "Facebook Cover", w: 820, h: 312 },
    { label: "LinkedIn Post", w: 1200, h: 627 },
    { label: "YouTube Thumbnail", w: 1280, h: 720 },
  ],
  Display: [
    { label: "HD 720p", w: 1280, h: 720 },
    { label: "Full HD 1080p", w: 1920, h: 1080 },
    { label: "4K UHD", w: 3840, h: 2160 },
    { label: "Avatar / Profile", w: 400, h: 400 },
    { label: "Thumbnail", w: 150, h: 150 },
    { label: "Open Graph", w: 1200, h: 630 },
  ],
};

type Format = "jpeg" | "png" | "webp";

export default function ImageResizerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [originalSrc, setOriginalSrc] = useState<string | null>(null);
  const [originalW, setOriginalW] = useState(0);
  const [originalH, setOriginalH] = useState(0);
  const [dragging, setDragging] = useState(false);

  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [lockAspect, setLockAspect] = useState(true);
  const [format, setFormat] = useState<Format>("jpeg");
  const [quality, setQuality] = useState(90);

  const [resizedSrc, setResizedSrc] = useState<string | null>(null);
  const [resizedW, setResizedW] = useState(0);
  const [resizedH, setResizedH] = useState(0);
  const [resizing, setResizing] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  function loadFile(f: File) {
    if (!f.type.startsWith("image/")) return;
    setFile(f);
    setResizedSrc(null);
    setSelectedPreset(null);
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      setOriginalSrc(url);
      setOriginalW(img.naturalWidth);
      setOriginalH(img.naturalHeight);
      setWidth(String(img.naturalWidth));
      setHeight(String(img.naturalHeight));
    };
    img.src = url;
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) loadFile(f);
  }, []);

  function applyPreset(preset: Preset) {
    setSelectedPreset(preset.label);
    setWidth(String(preset.w));
    setHeight(String(preset.h));
    setLockAspect(false);
  }

  function onWidthChange(val: string) {
    setWidth(val);
    setSelectedPreset(null);
    if (lockAspect && originalW && originalH) {
      const n = parseInt(val);
      if (!isNaN(n)) setHeight(String(Math.round((n * originalH) / originalW)));
    }
  }

  function onHeightChange(val: string) {
    setHeight(val);
    setSelectedPreset(null);
    if (lockAspect && originalW && originalH) {
      const n = parseInt(val);
      if (!isNaN(n)) setWidth(String(Math.round((n * originalW) / originalH)));
    }
  }

  function resize() {
    if (!originalSrc || !width || !height) return;
    setResizing(true);
    const img = new window.Image();
    img.onload = () => {
      const w = parseInt(width);
      const h = parseInt(height);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL(`image/${format}`, quality / 100);
      setResizedSrc(dataUrl);
      setResizedW(w);
      setResizedH(h);
      setResizing(false);
    };
    img.src = originalSrc;
  }

  function download() {
    if (!resizedSrc || !file) return;
    const ext = format === "jpeg" ? "jpg" : format;
    const base = file.name.replace(/\.[^.]+$/, "");
    const a = document.createElement("a");
    a.href = resizedSrc;
    a.download = `${base}-${resizedW}x${resizedH}.${ext}`;
    a.click();
  }

  const canResize = !!originalSrc && !!width && !!height && parseInt(width) > 0 && parseInt(height) > 0;

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      {/* Nav */}
      <nav
        className="flex items-center justify-between px-4 sm:px-8 py-4 sticky top-0 z-10"
        style={{ background: "var(--background)", borderBottom: "1px solid var(--border)" }}
      >
        <span className="font-bold font-mono text-sm" style={{ color: "var(--accent)" }}>{"</>"}</span>
        <div className="flex items-center gap-4">
          <span className="text-xs hidden sm:inline" style={{ color: "var(--border)" }}>image-resizer-freed.vercel.app</span>
          <a
            href="https://freedprojects.vercel.app"
            className="text-xs transition-opacity hover:opacity-70"
            style={{ color: "var(--text-muted)" }}
          >
            ← Portfolio
          </a>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
            Image Resizer
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Resize images to popular dimensions or custom sizes — free, instant, processed in your browser.
          </p>
        </div>

        {/* Upload zone */}
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className="flex flex-col items-center justify-center gap-3 rounded-xl p-8 sm:p-12 cursor-pointer transition-all"
          style={{
            border: `2px dashed ${dragging ? "var(--accent)" : "var(--border)"}`,
            background: dragging ? "var(--accent-bg)" : "var(--surface)",
          }}
        >
          <span className="text-4xl">🖼️</span>
          {file ? (
            <div className="text-center space-y-1">
              <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{file.name}</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {originalW} × {originalH}px · {(file.size / 1024).toFixed(0)} KB · click to change
              </p>
            </div>
          ) : (
            <div className="text-center space-y-1">
              <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                <span className="hidden sm:inline">Drop an image here, or click to browse</span>
                <span className="sm:hidden">Tap to browse</span>
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>JPG, PNG, WebP, GIF, BMP</p>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) loadFile(f); }}
          />
        </div>

        {file && (
          <>
            {/* Preset grid */}
            <div className="space-y-4">
              {Object.entries(PRESETS).map(([category, presets]) => (
                <div key={category} className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                    {category}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {presets.map((p) => (
                      <button
                        key={p.label}
                        onClick={() => applyPreset(p)}
                        className="text-left px-3 py-2.5 rounded-lg transition-all text-xs"
                        style={
                          selectedPreset === p.label
                            ? { background: "var(--accent-bg)", border: "1px solid var(--accent)", color: "var(--accent)" }
                            : { background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-muted)" }
                        }
                      >
                        <p className="font-semibold truncate" style={{ color: selectedPreset === p.label ? "var(--accent)" : "var(--foreground)" }}>
                          {p.label}
                        </p>
                        <p className="mt-0.5 opacity-70">{p.w} × {p.h}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Custom dimensions + options */}
            <div
              className="rounded-xl p-5 sm:p-6 space-y-5"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                Dimensions
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3">
                <div className="flex items-end gap-2 sm:gap-3">
                  <div className="flex-1 sm:flex-none space-y-1">
                    <label className="text-xs" style={{ color: "var(--text-muted)" }}>Width (px)</label>
                    <input
                      type="number"
                      value={width}
                      onChange={(e) => onWidthChange(e.target.value)}
                      className="w-full sm:w-28 px-3 py-2 rounded-lg text-sm outline-none"
                      style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--foreground)" }}
                    />
                  </div>
                  <span className="text-lg pb-2" style={{ color: "var(--text-muted)" }}>×</span>
                  <div className="flex-1 sm:flex-none space-y-1">
                    <label className="text-xs" style={{ color: "var(--text-muted)" }}>Height (px)</label>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => onHeightChange(e.target.value)}
                      className="w-full sm:w-28 px-3 py-2 rounded-lg text-sm outline-none"
                      style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--foreground)" }}
                    />
                  </div>
                </div>
                <button
                  onClick={() => setLockAspect((v) => !v)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all w-full sm:w-auto"
                  style={
                    lockAspect
                      ? { background: "var(--accent-bg)", border: "1px solid var(--accent)", color: "var(--accent)" }
                      : { background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-muted)" }
                  }
                >
                  {lockAspect ? "🔒" : "🔓"} Lock aspect ratio
                </button>
              </div>

              <div className="flex flex-wrap gap-4">
                {/* Format */}
                <div className="space-y-1">
                  <label className="text-xs" style={{ color: "var(--text-muted)" }}>Format</label>
                  <div className="flex gap-1.5">
                    {(["jpeg", "png", "webp"] as Format[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFormat(f)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition-all"
                        style={
                          format === f
                            ? { background: "var(--accent-bg)", border: "1px solid var(--accent)", color: "var(--accent)" }
                            : { background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-muted)" }
                        }
                      >
                        {f === "jpeg" ? "JPG" : f.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quality — only for lossy formats */}
                {format !== "png" && (
                  <div className="space-y-1">
                    <label className="text-xs" style={{ color: "var(--text-muted)" }}>Quality: {quality}%</label>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full sm:w-40 accent-[#F88379]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Resize button */}
            <button
              onClick={resize}
              disabled={!canResize || resizing}
              className="w-full py-3 rounded-lg text-sm font-semibold transition-opacity disabled:opacity-40"
              style={{ background: "var(--accent)", color: "#000" }}
            >
              {resizing ? "Resizing…" : "Resize Image"}
            </button>
          </>
        )}

        {/* Result */}
        {resizedSrc && (
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: "1px solid var(--border)" }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 py-3"
              style={{ background: "var(--surface-2)", borderBottom: "1px solid var(--border)" }}
            >
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                Comparison
              </p>
              <button
                onClick={download}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-opacity hover:opacity-80"
                style={{ background: "var(--accent)", color: "#000" }}
              >
                ↓ Download
              </button>
            </div>

            {/* Side-by-side */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2"
              style={{ background: "var(--surface)" }}
            >
              {/* Original */}
              <div
                className="flex flex-col"
                style={{ borderRight: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}
              >
                <div
                  className="px-4 py-2 text-center"
                  style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-2)" }}
                >
                  <p className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>Original</p>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>{originalW} × {originalH}px</p>
                </div>
                <div
                  className="flex items-center justify-center p-4 flex-1"
                  style={{
                    backgroundImage: "linear-gradient(45deg, #374151 25%, transparent 25%), linear-gradient(-45deg, #374151 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #374151 75%), linear-gradient(-45deg, transparent 75%, #374151 75%)",
                    backgroundSize: "16px 16px",
                    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                    backgroundColor: "#1f2937",
                  }}
                >
                  <img
                    src={originalSrc!}
                    alt="Original"
                    className="max-h-72 max-w-full object-contain block rounded"
                  />
                </div>
              </div>

              {/* Resized */}
              <div className="flex flex-col">
                <div
                  className="px-4 py-2 text-center"
                  style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-2)" }}
                >
                  <p className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>Resized</p>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {resizedW} × {resizedH}px · {format === "jpeg" ? "JPG" : format.toUpperCase()}
                    {format !== "png" && ` · ${quality}%`}
                  </p>
                </div>
                <div
                  className="flex items-center justify-center p-4 flex-1"
                  style={{
                    backgroundImage: "linear-gradient(45deg, #374151 25%, transparent 25%), linear-gradient(-45deg, #374151 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #374151 75%), linear-gradient(-45deg, transparent 75%, #374151 75%)",
                    backgroundSize: "16px 16px",
                    backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                    backgroundColor: "#1f2937",
                  }}
                >
                  <img
                    src={resizedSrc}
                    alt="Resized"
                    className="max-h-72 max-w-full object-contain block rounded"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
