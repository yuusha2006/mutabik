// Metni kelimelere böler; hareketler kelime kelime ilerler. Boşluklar metinde kalır, ekran okuyucu cümleyi bütün okur.
export function Words({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className="words" style={{ "--n": words.length } as React.CSSProperties}>
      {words.map((w, i) => <span key={i}><span className="w" style={{ "--i": i } as React.CSSProperties}>{w}</span>{i < words.length - 1 ? " " : ""}</span>)}
    </span>
  );
}
