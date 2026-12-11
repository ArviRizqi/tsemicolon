import type { ReactNode } from "react";

export interface StaticPageContent {
  title: string;
  intro: string;
  sections?: { heading: string; paragraphs: string[] }[];
}

/** Kerangka halaman teks (Tentang, Pedoman, Kontak). */
export function StaticPage({ content, children }: { content: StaticPageContent; children?: ReactNode }) {
  return (
    <article className="mx-auto max-w-reading px-6 pb-24 pt-12">
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">
        {content.title}
      </h1>
      <p className="mt-4 text-[19px] leading-relaxed text-muted">{content.intro}</p>
      {content.sections?.map((section) => (
        <section key={section.heading} className="mt-12">
          <h2 className="font-serif text-[26px] font-medium">{section.heading}</h2>
          {section.paragraphs.map((paragraph, i) => (
            <p key={i} className="mt-4 text-[17px] leading-[1.7]">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
      {children}
    </article>
  );
}
