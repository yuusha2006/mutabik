"use client";
import { useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor as Core } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TableKit } from "@tiptap/extension-table";

function Toolbar({ editor }: { editor: Core }) {
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), bold: e.isActive("bold"),
      italic: e.isActive("italic"), ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), link: e.isActive("link"), table: e.isActive("table"),
    }),
  });
  const run = () => editor.chain().focus();
  function link() {
    const url = prompt("Bağlantı adresi (kaldırmak için boş bırakın)", editor.getAttributes("link").href ?? "https://");
    if (url === null) return;
    if (url) run().extendMarkRange("link").setLink({ href: url }).run();
    else run().extendMarkRange("link").unsetLink().run();
  }
  const buttons: [string, boolean, () => void][] = [
    ["Başlık", on.h2, () => run().toggleHeading({ level: 2 }).run()],
    ["Alt başlık", on.h3, () => run().toggleHeading({ level: 3 }).run()],
    ["Kalın", on.bold, () => run().toggleBold().run()],
    ["İtalik", on.italic, () => run().toggleItalic().run()],
    ["Madde listesi", on.ul, () => run().toggleBulletList().run()],
    ["Sıralı liste", on.ol, () => run().toggleOrderedList().run()],
    ["Bağlantı", on.link, link],
  ];
  const table: [string, () => void][] = on.table
    ? [["Satır ekle", () => run().addRowAfter().run()], ["Satır sil", () => run().deleteRow().run()],
       ["Sütun ekle", () => run().addColumnAfter().run()], ["Sütun sil", () => run().deleteColumn().run()],
       ["Tabloyu sil", () => run().deleteTable().run()]]
    : [["Tablo ekle", () => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()]];
  return (
    <div className="toolbar" role="toolbar" aria-label="Biçimlendirme">
      {buttons.map(([label, active, click]) => <button key={label} type="button" aria-pressed={active} onClick={click}>{label}</button>)}
      {table.map(([label, click]) => <button key={label} type="button" onClick={click}>{label}</button>)}
    </div>
  );
}

export function Editor({ name, label, value }: { name: string; label: string; value: string }) {
  const [html, setHtml] = useState(value);
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false }, codeBlock: false, code: false }), TableKit],
    content: value,
    immediatelyRender: false,
    editorProps: { attributes: { "aria-label": label, id: name } },
    onUpdate: ({ editor: e }) => setHtml(e.isEmpty ? "" : e.getHTML()),
  });
  return (
    <div className="editor">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
