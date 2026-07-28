"use client";

import { useEffect, useRef } from "react";

interface ModelViewer3DProps {
  src: string;
  alt?: string;
}

export function ModelViewer3D({
  src,
  alt = "3D garment preview",
}: ModelViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const existing = document.querySelector(
      'script[data-model-viewer="true"]',
    );
    if (!existing) {
      const script = document.createElement("script");
      script.type = "module";
      script.src =
        "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";
      script.dataset.modelViewer = "true";
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="overflow-hidden border border-stone-200 bg-stone-100"
    >
      {/* @ts-expect-error model-viewer is a web component */}
      <model-viewer
        src={src}
        alt={alt}
        auto-rotate
        camera-controls
        touch-action="pan-y"
        shadow-intensity="1"
        exposure="1"
        style={{ width: "100%", height: "420px", background: "#f5f0eb" }}
      />
    </div>
  );
}
