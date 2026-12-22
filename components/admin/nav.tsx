"use client";
import { usePathname } from "next/navigation";
import { collections } from "@/lib/collections";

export function AdminNav({ unread }: { unread: number }) {
  const path = usePathname();
  const items = [
    ...Object.entries(collections).map(([key, c]) => [key, c.label] as const),
    ["mesajlar", unread ? `Mesajlar (${unread})` : "Mesajlar"] as const,
    ["ayarlar", "Site bilgileri"] as const,
  ];
  return (
    <nav aria-label="Panel">
      {items.map(([key, label]) => (
        <a key={key} href={`/yonetim/${key}`} aria-current={path.split("/")[2] === key ? "page" : undefined}>{label}</a>
      ))}
    </nav>
  );
}
