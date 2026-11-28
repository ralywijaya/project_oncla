import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Attachment, Classroom } from "../data/types";
import { uid } from "../lib/id";
import Button from "./ui/Button";

export interface AssignmentDraft {
  title: string;
  instructions: string;
  attachments: Attachment[];
  deadline: string;
  classIds: string[];
}

interface AssignmentFormProps {
  classes: Classroom[];
  onSubmit: (draft: AssignmentDraft) => void;
  onCancel: () => void;
}

export default function AssignmentForm({ classes, onSubmit, onCancel }: AssignmentFormProps) {
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [deadline, setDeadline] = useState("");
  const [classIds, setClassIds] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [link, setLink] = useState("");
  const [error, setError] = useState("");

  function toggleClass(id: string) {
    setClassIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function addFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setAttachments((prev) => [...prev, ...files.map((f) => ({ id: uid(), name: f.name, kind: "file" as const }))]);
    e.target.value = "";
  }

  function addLink() {
    if (!link.trim()) return;
    setAttachments((prev) => [...prev, { id: uid(), name: link.trim(), kind: "link" }]);
    setLink("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError("Judul tugas wajib diisi.");
    if (!deadline) return setError("Tentukan tenggat pengumpulan.");
    if (classIds.length === 0) return setError("Pilih minimal satu kelas tujuan.");
    onSubmit({ title: title.trim(), instructions: instructions.trim(), attachments, deadline, classIds });
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label className="form-label">
        Judul tugas
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      </label>
      <label className="form-label">
        Instruksi
        <textarea className="textarea" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Jelaskan apa yang harus dikerjakan siswa" />
      </label>

      <div className="form-label">
        Lampiran dan materi
        <div className="row">
          <label className="btn btn--ghost btn--sm">
            Pilih berkas
            <input type="file" multiple hidden onChange={addFiles} />
          </label>
          <input className="input grow" value={link} onChange={(e) => setLink(e.target.value)} placeholder="Tempel tautan materi" aria-label="Tautan materi" />
          <Button size="sm" onClick={addLink}>Tambah tautan</Button>
        </div>
        {attachments.length > 0 && (
          <ul className="attach-list">
            {attachments.map((a) => (
              <li key={a.id}>
                <span className="badge">{a.kind === "file" ? "Berkas" : "Tautan"}</span>
                <span className="grow">{a.name}</span>
                <Button size="sm" variant="ghost" onClick={() => setAttachments((p) => p.filter((x) => x.id !== a.id))}>Hapus</Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <label className="form-label">
        Tenggat
        <input className="input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </label>

      <fieldset className="form-label fieldset">
        <legend>Kelas tujuan</legend>
        <div className="chips">
          {classes.map((c) => (
            <label key={c.id} className="chip">
              <input type="checkbox" checked={classIds.includes(c.id)} onChange={() => toggleClass(c.id)} />
              {c.name}
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-foot">
        <Button variant="ghost" onClick={onCancel}>Batal</Button>
        <Button type="submit">Terbitkan tugas</Button>
      </div>
    </form>
  );
}
