"use client";

import { useRef, useState, type ReactNode } from "react";
import { useLocale } from "@/i18n/LocaleProvider";

export function ReadingDesk({ children, target }: { children: ReactNode; target: string }) {
  const desk = useRef<HTMLDivElement>(null);
  const id = useLocale() === "id";
  const [size, setSize] = useState(0);
  const [quiet, setQuiet] = useState(false);
  return (
    <div ref={desk} className="reading-desk" data-quiet={quiet} data-size={size}>
      <div className="desk-tools" role="group" aria-label={id ? "Pengaturan baca" : "Reading settings"}>
        <button disabled={size === -1} aria-label={id ? "Perkecil teks" : "Smaller text"} onClick={() => setSize(size - 1)}>A−</button>
        <button disabled={size === 2} aria-label={id ? "Perbesar teks" : "Larger text"} onClick={() => setSize(size + 1)}>A+</button>
        <button aria-pressed={quiet} onClick={() => {
          const element = desk.current;
          if (!element) return;
          const offset = element.getBoundingClientRect().top;
          setQuiet(!quiet);
          requestAnimationFrame(() => {
            if (element.isConnected) window.scrollBy(0, element.getBoundingClientRect().top - offset);
          });
        }}>
          {quiet ? (id ? "Keluar fokus" : "Exit focus") : (id ? "Fokus" : "Focus")}
        </button>
        <a href={"#" + target}>{id ? "Tanggapan" : "Responses"} ↓</a>
      </div>
      <div className="manuscript">{children}</div>
    </div>
  );
}
