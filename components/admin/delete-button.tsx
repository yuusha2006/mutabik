"use client";

export function DeleteButton({ action, question }: { action: () => Promise<void>; question: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(question)) e.preventDefault(); }}>
      <button className="link danger">Sil</button>
    </form>
  );
}
