"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useLocale } from "@/i18n/LocaleProvider";
import { MoonIcon, SunIcon } from "@/components/ui/Icon";
import type { Post } from "@/lib/types";
import { Verse } from "@/components/post/Verse";
import "./cover.css";

const scenes = ["morning", "sunset", "night"] as const;
type Leaf = Pick<Post, "slug" | "lang"> & { line: string; by: string };

export function Cover({ leaves }: { leaves: Leaf[] }) {
  const locale = useLocale();
  const id = locale === "id";
  const router = useRouter();
  const [pending, start] = useTransition();
  const [scene, setScene] = useState<typeof scenes[number]>("sunset");
  const [index, setIndex] = useState(0);
  const origin = useRef<number | null>(null);
  const labels = id ? ["Pagi", "Senja", "Malam"] : ["Morning", "Dusk", "Night"];
  const leaf = leaves[index - 1];
  const path = "/" + locale + "/tulisan/";
  const pull = id ? "Tarik larik" : "Pull a line";

  function surprise() {
    const choices = leaves.filter(item => item !== leaf);
    const pool = choices.length ? choices : leaves;
    start(() => router.push(path + pool[Math.floor(Math.random() * pool.length)].slug));
  }

  return (
    <section className="mx-auto max-w-page px-5 sm:px-6" aria-label={id ? "Mesin petik larik" : "Line picker"}>
      <div className="home-cover" data-scene={scene}>
        <div className="home-cover-copy">
          <div className="imprint">
            <span aria-hidden>✳</span> {id ? "Ruang sastra" : "Literary journal"}
            <i/> {String(index).padStart(2,"0")} / {String(leaves.length).padStart(2,"0")}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div className="leaf" key={index}>
              {leaf ? <>
                <h1 lang={leaf.lang}><Verse text={leaf.line}/></h1>
                <p>— {leaf.by}</p>
              </> : <h1>{id ? "Kata-kata yang tinggal," : "Words that linger"}<br/>
                <em>{id ? "setelah halaman ditutup." : "after the page turns."}</em>
              </h1>}
            </div>
          </div>
          <div className="home-cover-links">
            <Link href={leaf ? path + leaf.slug : "/" + locale + "/jelajahi"}>
              {leaf ? (id ? "Baca utuh" : "Read more") : (id ? "Jelajahi karya" : "Explore writing")} <span aria-hidden>↗</span>
            </Link>
            {leaves.length > 0 && <button onClick={surprise} disabled={pending}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4m4-5q2-3 4-3h3m-3-3 3 3-3 3"/>
              </svg>
              {pending ? "…" : id ? "Baca acak" : "Surprise me"}
            </button>}
          </div>
        </div>
        {leaves.length > 0 && <button className="ribbon" aria-label={pull}
          onPointerDown={ev => {
            origin.current = ev.clientY;
            ev.currentTarget.setPointerCapture(ev.pointerId);
          }}
          onPointerMove={ev => {
            if (origin.current !== null) ev.currentTarget.style.setProperty("--pull", Math.min(54, Math.max(0,ev.clientY-origin.current))+"px");
          }}
          onLostPointerCapture={ev => {
            origin.current = null;
            ev.currentTarget.style.removeProperty("--pull");
          }}
          onClick={() => setIndex(i => (i+1) % (leaves.length+1))}>
          <b>{pull}</b><span aria-hidden>↓</span>
        </button>}
        <div className="weather" role="group" aria-label={id ? "Suasana ilustrasi" : "Illustration mood"}>
          {scenes.map((value,i) => (
            <button key={value} aria-label={labels[i]} title={labels[i]} aria-pressed={scene === value} onClick={() => setScene(value)}>
              {i === 0 ? <SunIcon/> : i === 2 ? <MoonIcon/> :
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
                  <path d="M3 16h18M6 20h12M7 16a5 5 0 0 1 10 0M12 4v3m-8 1 2 2m14-2-2 2"/>
                </svg>}
              {value === scene && <span>{labels[i]}</span>}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
