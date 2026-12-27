import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";

export function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function CoverPicker({ choice, file, select }: {
  choice: string;
  file?: File;
  select: (choice: string, file?: File) => void;
}) {
  const id = useLocale() === "id";
  const [preview, setPreview] = useState("");
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // Only a temporary local URL; never save image data in draft history.
    const frame = requestAnimationFrame(() => setPreview(url));
    return () => { cancelAnimationFrame(frame); URL.revokeObjectURL(url); };
  }, [file]);
  const labels = id ? ["Otomatis","Hujan","Burung","Kamar","Kereta","Tanpa gambar"]
    : ["Automatic","Rain","Birds","Room","Train","No image"];
  const src = choice.startsWith("https://") ? choice : file ? preview : "";
  return (
    <fieldset className="cover-picker">
      <legend>{id ? "Sampul karya" : "Cover art"}</legend>
      <div>
        {["auto","rain","birds","room","train","none"].map((key,i) =>
          <button key={key} type="button" aria-pressed={choice === key}
            onClick={() => { setInvalid(false); select(key); }}>
            <span aria-hidden="true" data-option={key}>{i === 0 ? "✳" : i === 5 ? "∅" : ""}</span>
            {labels[i]}
          </button>
        )}
      </div>
      {src && <Image unoptimized src={src} alt={id ? "Sampul pilihan" : "Selected cover"} width={480} height={240} className="mt-3 max-h-52 rounded-lg object-contain"/>}
      <label>{id ? "Unggah gambar sendiri" : "Upload your own image"}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={ev => {
          const selected = ev.target.files?.[0];
          ev.target.value = "";
          if (!selected) return;
          const bad = !["image/jpeg","image/png","image/webp"].includes(selected.type) || selected.size > 3145728 || !selected.size;
          setInvalid(bad);
          if (!bad) select("upload",selected);
        }}/>
      </label>
      {invalid && <p role="alert">{id ? "Pilih JPG, PNG atau WebP hingga 3 MB." : "Choose JPG, PNG or WebP up to 3 MB."}</p>}
      <p className="mt-2 text-xs leading-5 text-muted">{id
        ? "JPG, PNG, WebP · maks. 3 MB. Gambar menjadi publik saat terbit. File tidak disimpan di Laci; pilih lagi setelah memuat ulang."
        : "JPG, PNG, WebP · max 3 MB. Images become public on publication. Files are not saved in drafts; reselect after reloading."}</p>
    </fieldset>
  );
}
