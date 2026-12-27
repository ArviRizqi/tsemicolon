"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { savePostAction } from "@/actions/content";
import { PostContent } from "@/components/post/PostBody";
import { PostPreview } from "@/components/post/PostPreview";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { contentErrorText } from "@/lib/error-message";
import { bodyMaxLength, maxTags, sourceMaxLength, titleMaxLength } from "@/lib/limits";
import type { Lang, Post } from "@/lib/types";
import { parseTags } from "@/lib/validation";
import { blank, revise, type Draft, type Manuscript } from "./drafts";
import { CoverPicker, readImage } from "./CoverPicker";
import "./studio.css";

export function PostEditor({ username }: { username: string }) {
  const locale = useLocale();
  const copy = useCopy();
  const e = copy.editor;
  const t = (id: string, en: string) => locale === "id" ? id : en;
  const router = useRouter();
  const slug = useSearchParams().get("edit");
  const prefix = "tsem:draft:" + username + ":";
  const [draft, setDraft] = useState<Draft>();
  const [list, setList] = useState<Draft[]>([]);
  const [failed, setFailed] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [focus, setFocus] = useState(false);
  const [preview, setPreview] = useState(false);
  const [size, setSize] = useState(22);
  const [mono, setMono] = useState(false);
  const [file, setFile] = useState<File>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const review = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      let drafts: Draft[] = [];
      try {
        drafts = Object.keys(localStorage).filter(k => k.startsWith(prefix))
          .map(k => JSON.parse(localStorage.getItem(k)!) as Draft).sort((a,b) => b.time-a.time);
      } catch { setFailed(true); }
      let post: Post | undefined;
      if (slug) {
        const res = await fetch("/api/v1/posts/" + encodeURIComponent(slug), { cache: "no-store" });
        if (!res.ok) throw Error();
        post = await res.json();
        if (post?.author.username !== username) throw Error();
      }
      if (cancelled) return;
      setLoadError(false);
      setList(drafts);
      setDraft(drafts.find(d => d.postId === post?.id) ?? blank(locale, post));
    }
    init().catch(() => { if (!cancelled) setLoadError(true); });
    return () => { cancelled = true; };
  }, [prefix, locale, slug, username]);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !review.current?.open && !drawer.current?.open) setFocus(false);
    }
    function warn(event: BeforeUnloadEvent) {
      if (failed) { event.preventDefault(); event.returnValue = true; }
    }
    window.addEventListener("keydown", escape);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("beforeunload", warn);
    };
  }, [failed]);

  if (loadError) return <p role="alert" className="p-10">{copy.reader.notFoundTitle}</p>;
  if (!draft) return <p className="p-10">{copy.reader.loading}</p>;
  const d = draft;
  const quote = d.type === "quote";
  const max = bodyMaxLength[d.type];
  const words = d.body.match(/\S+/g)?.length ?? 0;
  const saved = list.some(item => item.key === d.key);
  const untitled = t("Tanpa judul","Untitled");
  const post = { ...d, sourceNote: quote ? d.source : undefined, excerpt: quote ? undefined : d.excerpt };
  const date = (time: number) => new Date(time).toLocaleString(locale, {dateStyle:"medium", timeStyle:"short"});

  function change(patch: Partial<Manuscript>, checkpoint = false) {
    const next = revise(d, patch, checkpoint);
    setError("");
    try {
      // Fork instead of overwriting newer work from a different tab.
      const stored = localStorage.getItem(prefix + d.key);
      if (stored && JSON.parse(stored).time !== d.time && !failed) next.key = crypto.randomUUID();
      localStorage.setItem(prefix + next.key, JSON.stringify(next));
      setList(items => [next, ...items.filter(item => item.key !== next.key)]);
      setFailed(false);
    } catch { setFailed(true); }
    setDraft(next);
  }
  function open(item: Draft) {
    if (failed && !confirm(t("Tinggalkan perubahan yang belum tersimpan?", "Discard unsaved changes?"))) return;
    setFile(undefined);
    setDraft(item);
    setPreview(false);
    setFailed(false);
    setError("");
    drawer.current?.close();
  }
  function insert(before: string, after = "") {
    const el = area.current!;
    const { selectionStart: a, selectionEnd: b } = el;
    const selection = d.body.slice(a,b);
    change({body: d.body.slice(0,a) + before + selection + after + d.body.slice(b)});
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(a + before.length, b + before.length));
  }
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([[quote ? "" : d.title,d.body,quote ? d.source : ""].filter(Boolean).join("\n\n")], {type:"text/plain;charset=utf-8"}));
    link.download = (quote ? untitled : d.title || untitled) + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),1000);
  }
  async function publish() {
    const errors = e.errors;
    if (!quote && !d.title.trim()) return setError(errors.titleRequired);
    if (d.body.trim().length < (quote ? 3 : 10)) return setError(errors.bodyRequired);
    if (d.body.length > max) return setError(errors.bodyTooLong(max));
    if (quote && !d.source.trim()) return setError(errors.sourceRequired);
    if (parseTags(d.tags).length > maxTags) return setError(errors.tagsTooMany(maxTags));
    if (post.excerpt && !d.body.includes(post.excerpt)) return setError(t("Pilih ulang cuplikan atau kosongkan.", "Reselect or clear the excerpt."));
    if (d.cover === "upload" && !file) return setError(t("Pilih ulang file sampul.", "Reselect the cover file."));
    setPending(true);
    const image = d.cover === "upload" && file ? await readImage(file).catch(() => "") : undefined;
    if (image === "") {
      setPending(false);
      return setError(t("File tidak dapat dibaca.", "Cannot read file."));
    }
    const cover = d.cover?.startsWith("https://") ? undefined : d.cover;
    const result = await savePostAction({username, cover, image, type:d.type, lang:d.lang, body:d.body,
      title:quote ? undefined : d.title, source:quote ? d.source : undefined, tags:d.tags, excerpt:post.excerpt}, d.postId);
    if (!result.ok) {
      setPending(false);
      if (result.code === "blobUnavailable") return setError(t("Unggahan belum tersedia. Coba lagi atau gunakan galeri.", "Uploads unavailable. Retry or use the gallery."));
      if (result.code === "badImage") return setError(t("Gambar tidak valid. Maksimal 3 MB dan 25 megapiksel.", "Invalid image. Maximum 3 MB and 25 megapixels."));
      return setError(contentErrorText(copy,result.code));
    }
    try {
      const latest = localStorage.getItem(prefix+d.key);
      if (latest && JSON.parse(latest).time === d.time) localStorage.removeItem(prefix+d.key);
    } catch { /* Storage unavailable */ }
    router.replace(localizedHref(locale, "/tulisan/"+result.slug));
    router.refresh();
  }

  return <section className={"studio" + (focus ? " focused" : "")}>
    <h1 className="sr-only">{e.title}</h1>
    <div className="studio-bar">
      {!focus && <button onClick={() => drawer.current?.showModal()}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M3 13 6 4h12l3 9v7H3zM3 13h5l2 3h4l2-3h5"/></svg>
        {t("Laci","Drawer")} · {list.length}
      </button>}
      <button className="ml-auto" aria-pressed={focus} onClick={() => setFocus(!focus)}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5"/></svg>
        {focus ? t("Keluar fokus","Exit focus") : t("Fokus","Focus")}
      </button>
      {!focus && <>
        <button aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? e.tabWrite : e.tabPreview}</button>
        <button className="primary" onClick={() => { setError(""); review.current?.showModal(); }}>{t("Tinjau","Review")} →</button>
      </>}
    </div>

    <div className="manuscript">
      {failed && <p role="alert">{t("Gagal menyimpan. Unduh sebelum keluar.", "Save failed. Download before leaving.")} <button onClick={download}>↓ .txt</button></p>}
      {!focus && <div className="studio-meta">
        <div className="genres" role="group" aria-label={e.typeLegend}>
          {(["poem","prose","quote"] as const).map(type => <button key={type} aria-pressed={type === d.type}
            onClick={() => change({type})}>{copy.types[type]}</button>)}
        </div>
        <span role="status">{d.postId ? t("Revisi · ","Revision · ") : ""}{failed ? "!" : saved ? t("✓ Tersimpan lokal","✓ Saved locally") : t("Draf pribadi","Private draft")}</span>
      </div>}
      {preview ? <div className="min-h-[45vh] wrap-anywhere">
        {!quote && <h2 className="mb-7 font-serif text-4xl">{d.title}</h2>}
        {d.body ? <PostContent post={post}/> : e.previewEmpty}
      </div> : <>
        {!quote && <input className="headline" aria-label={e.titleLabel} value={d.title} placeholder={t("Judul tulisan","Title")}
          maxLength={titleMaxLength} onChange={ev => change({title:ev.target.value})}/>}
        {!focus && <div className="tools">
          <button title={t("Tebal","Bold")} onClick={() => insert("**","**")}><b>B</b></button>
          <button title={t("Miring","Italic")} onClick={() => insert("*","*")}><i>I</i></button>
          <button title={t("Indentasi","Indent")} onClick={() => insert("    ")}>⇥</button>
          <button title={t("Pemisah","Divider")} onClick={() => insert("\n\n⁂\n\n")}>⁂</button>
          <button onClick={() => setMono(!mono)} aria-pressed={mono} title={t("Huruf mesin tik","Monospace")}>Aa</button>
          <button onClick={() => setSize(Math.max(16,size-2))}>A−</button>
          <button onClick={() => setSize(Math.min(32,size+2))}>A+</button>
          {!quote && <button title={t("Jadikan teks terpilih sebagai cuplikan","Use selection as excerpt")} onClick={() => {
            const el = area.current!;
            const selected = d.body.slice(el.selectionStart, el.selectionEnd);
            if (!selected.trim() || selected.length > 700) {
              setError(t("Sorot 1–700 karakter untuk cuplikan.","Select 1–700 characters for the excerpt."));
              return;
            }
            change({excerpt:selected});
            review.current?.showModal();
          }}>{t("Cuplikan","Excerpt")}</button>}
          <button className="ml-auto" onClick={download} title={t("Unduh teks","Download text")}>↓ .txt</button>
        </div>}
        {error && <p role="alert">{error}</p>}
        <textarea ref={area} className="sheet" lang={d.lang} aria-label={e.bodyLabel} value={d.body}
          style={{fontSize:size,fontFamily:mono ? "monospace" : "var(--font-serif)"}}
          placeholder={t("Mulai dari satu kalimat…","Begin with a single line…")}
          onKeyDown={ev => {
            if ((ev.ctrlKey || ev.metaKey) && ["b","i","s"].includes(ev.key.toLowerCase())) {
              ev.preventDefault();
              const key = ev.key.toLowerCase();
              if (key === "s") change({},true);
              else { const mark = key === "b" ? "**" : "*"; insert(mark,mark); }
            }
          }}
          onChange={ev => change({body:ev.target.value})}/>
      </>}
      {!focus && <div className="studio-meta stats">
        <span>{words} {t("kata","words")} · {d.body.split("\n").length} {t("baris","lines")}</span>
        <span className={d.body.length > max ? "text-red-600" : ""}>{e.counter(d.body.length,max)}</span>
      </div>}
      {!focus && <p className="text-xs leading-5 text-muted">{t("Draf hanya di browser ini. Batas karakter berlaku saat terbit.","Drafts stay in this browser. Limits apply at publication.")}</p>}
    </div>

    <dialog ref={drawer}>
      <div className="studio-bar"><h2>{t("Laci","Drawer")}</h2>
        <button className="ml-auto primary" onClick={() => open(blank(locale))}>＋ {t("Baru","New")}</button>
        <button onClick={() => drawer.current?.close()}>{t("Tutup","Close")}</button>
      </div>
      <p>{t("Draf tidak dikirim ke server. Siapa pun yang memakai profil browser ini dapat mengakses penyimpanannya. Unduh salinan sebelum menghapus data situs.","Drafts stay off the server. Anyone using this browser profile can access its storage. Download a copy before clearing site data.")}</p>
      {list.map(item => <div key={item.key} className="draft-row">
        <button aria-pressed={item.key === d.key} onClick={() => open(item)}>
          <span className="truncate">{(item.type !== "quote" && item.title) || item.body.slice(0,50) || untitled}</span>
          <small>{copy.types[item.type]} · {date(item.time)}</small>
        </button>
        <button onClick={() => {
          if (!confirm(t("Hapus draf dan riwayatnya?","Delete draft and its history?"))) return;
          try { localStorage.removeItem(prefix+item.key); } catch { setFailed(true); return; }
          setList(list.filter(x => x.key !== item.key));
          if (d.key === item.key) open(blank(locale));
        }}>{t("Hapus","Delete")}</button>
      </div>)}
      <h3>{t("Riwayat draf aktif","Active draft history")}</h3>
      <button onClick={() => change({},true)}>＋ {t("Simpan versi","Save version")}</button>
      {d.history.map((v,i) => <div className="draft-row" key={i}>
        <button onClick={() => {setFile(undefined); change(v,true); setPreview(false); drawer.current?.close();}}>
          <span className="truncate">{v.title || v.body.slice(0,50) || untitled}</span>
          <small>{t("Pulihkan","Restore")} · {date(v.time)}</small>
        </button>
      </div>)}
    </dialog>

    <dialog ref={review} onCancel={ev => {if (pending) ev.preventDefault();}}>
      <fieldset disabled={pending}>
        <div className="studio-bar"><h2>{t("Sebelum terbit","Before publishing")}</h2>
          <button className="ml-auto" onClick={() => review.current?.close()}>{t("Kembali","Back")}</button>
        </div>
        <p>{t("Tulisan akan terbuka untuk umum sebagai @","Your work will be public as @")}{username}.</p>
        <label>{e.languageLabel}<select value={d.lang} onChange={ev => change({lang:ev.target.value as Lang})}>
          <option value="id">{copy.languages.id}</option><option value="en">{copy.languages.en}</option>
        </select></label>
        {quote && <><label>{e.sourceLabel}<input value={d.source} maxLength={sourceMaxLength}
          placeholder={t("Penulis, buku, halaman, penerjemah","Author, book, page, translator")} onChange={ev => change({source:ev.target.value})}/></label>
          <button onClick={() => change({source:e.sourceOwn})}>{e.sourceOwn}</button></>}
        <CoverPicker key={d.key} choice={d.cover ?? "auto"} file={file} select={(cover, selected) => {
          setFile(selected);
          change({cover});
        }}/>
        <label>{e.tagsLabel}<input value={d.tags} placeholder={e.tagsHint} onChange={ev => change({tags:ev.target.value})}/></label>
        {!quote && <label>{t("Cuplikan beranda · opsional","Feed excerpt · optional")}
          <textarea maxLength={700} value={d.excerpt} placeholder={t("Salin bagian dari naskah, atau biarkan otomatis.","Paste a passage or leave automatic.")}
            onChange={ev => change({excerpt:ev.target.value})}/></label>}
        <div className="my-5 border-y border-line py-5">
          {!quote && <h3>{d.title}</h3>}
          <PostPreview post={post} locale={locale}/>
          <details id="full-preview"><summary className="mt-4">{e.tabPreview}</summary><PostContent post={post}/></details>
        </div>
        {error && <p role="alert">{error}</p>}
        <p className="mb-3 text-xs text-muted">{t("Setelah terbit, draf ini dan riwayatnya dihapus dari Laci.","Publishing removes this draft and its history from the drawer.")}</p>
        <button className="primary" onClick={publish}>{pending ? "…" : d.postId ? t("Terbitkan revisi","Publish revision") : e.publish}</button>
      </fieldset>
    </dialog>
  </section>;
}
