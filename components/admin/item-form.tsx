"use client";
import { useActionState, useState } from "react";
import { deleteItem, saveItem } from "@/app/yonetim/actions";
import type { Field } from "@/lib/collections";
import { DeleteButton } from "./delete-button";
import { Editor } from "./editor";
import { Status, submitWith } from "./forms";
import { ImageField } from "./image-field";

type Props = {
  section: string; id: number | null; fields: Field[]; values: Record<string, any>; canDelete: boolean; notice?: string;
};

function Control({ field, name, value }: { field: Field; name: string; value: any }) {
  if (field.type === "textarea") return <textarea id={name} name={name} rows={3} defaultValue={value ?? ""} />;
  if (field.type === "html") return <Editor name={name} label={field.label} value={value ?? ""} />;
  if (field.type === "image") return <ImageField name={name} value={value ?? ""} />;
  if (field.type === "boolean") return <input id={name} name={name} type="checkbox" defaultChecked={!!value} />;
  if (field.type === "select")
    return <select id={name} name={name} defaultValue={value ?? field.options![0][0]}>{field.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
  return <input id={name} name={name} type={field.type === "number" ? "number" : "text"} defaultValue={value ?? ""} />;
}

function Entry({ field, lang, values }: { field: Field; lang?: string; values: Record<string, any> }) {
  const name = lang ? `${field.name}_${lang}` : field.name;
  return (
    <div className={`entry ${field.type}`}>
      <label htmlFor={name}>{field.label}</label>
      <Control field={field} name={name} value={values[name]} />
      {field.help && <small>{field.help}</small>}
    </div>
  );
}

export function ItemForm({ section, id, fields, values, canDelete, notice }: Props) {
  const [state, action, pending] = useActionState(saveItem.bind(null, section, id), { ok: notice });
  const [lang, setLang] = useState("tr");
  const localized = fields.filter((f) => f.localized);
  const shared = fields.filter((f) => !f.localized);
  return (
    <>
      <form onSubmit={submitWith(action)} noValidate>
        <div className="langs" role="group" aria-label="Düzenlenen dil">
          {[["tr", "Türkçe"], ["en", "İngilizce"]].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={lang === key} onClick={() => setLang(key)}>{label}</button>
          ))}
        </div>
        {/* İki dil de her zaman formdadır; yalnızca seçili olan görünür. */}
        {["tr", "en"].map((key) => (
          <div key={key} hidden={lang !== key} className="stack">
            {localized.map((f) => <Entry key={f.name} field={f} lang={key} values={values} />)}
          </div>
        ))}
        {shared.length > 0 && (
          <fieldset className="stack"><legend>İki dilde ortak</legend>
            {shared.map((f) => <Entry key={f.name} field={f} values={values} />)}
          </fieldset>
        )}
        <div className="bar"><button className="button" disabled={pending}>{id === null ? "Ekle" : "Kaydet"}</button><Status state={state} /></div>
      </form>
      {canDelete && <DeleteButton action={deleteItem.bind(null, section, id!)} question="Bu kayıt kalıcı olarak silinsin mi?" />}
    </>
  );
}
