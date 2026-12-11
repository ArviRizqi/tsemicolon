/**
 * Sampul tipografis monokrom sebagai pengganti gambar sampul sungguhan.
 * Dekoratif (aria-hidden): judul dan penulis selalu ada sebagai teks di
 * dekatnya. Ganti dengan <Image> bila nanti ada sampul asli.
 */
export function BookCover({ title, author }: { title: string; author: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[2/3] w-24 shrink-0 flex-col justify-between border border-ink p-3"
    >
      <span className="font-serif text-[15px] font-medium leading-tight">{title}</span>
      <span className="text-[10px] uppercase tracking-[0.08em] text-muted">{author}</span>
    </div>
  );
}
