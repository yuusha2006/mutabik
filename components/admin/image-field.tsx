"use client";
import { useState } from "react";

// Telefondan çekilen büyük fotoğraflar yüklenmeden önce küçültülür.
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("boş"))), "image/webp", 0.85));
}

export function ImageField({ name, value }: { name: string; value: string }) {
  const [url, setUrl] = useState(value);
  const [note, setNote] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setNote("Yükleniyor");
    try {
      const body = new FormData();
      body.append("file", await shrink(file), "gorsel.webp");
      const response = await fetch("/api/yukle", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) return setNote(result.error);
      setUrl(result.url);
      setNote("Yüklendi. Sitede görünmesi için kaydedin.");
    } catch {
      setNote("Görsel yüklenemedi. JPG, PNG veya WebP dosyası seçip yeniden deneyin.");
    }
  }

  return (
    <div className="image-field">
      {url ? <img src={url} alt="Seçili görsel" /> : <span className="no-image">Görsel seçilmedi</span>}
      <input type="hidden" name={name} value={url} />
      <div>
        <input id={name} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files?.[0])} />
        {url && <button type="button" className="link danger" onClick={() => { setUrl(""); setNote("Kaldırmak için kaydedin."); }}>Görseli kaldır</button>}
        <small role="status">{note}</small>
      </div>
    </div>
  );
}
