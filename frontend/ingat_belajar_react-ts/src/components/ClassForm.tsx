import { useState, type FormEvent } from "react";
import Button from "./ui/Button";

interface ClassFormProps {
  initial?: { name: string; description: string };
  submitLabel: string;
  onSubmit: (name: string, description: string) => void;
  onCancel: () => void;
}

export default function ClassForm({ initial, submitLabel, onSubmit, onCancel }: ClassFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Nama kelas wajib diisi.");
      return;
    }
    onSubmit(name.trim(), description.trim());
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label className="form-label">
        Nama kelas
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: IPA 8D" autoFocus />
      </label>
      <label className="form-label">
        Deskripsi
        <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tulis tujuan atau materi kelas ini" />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-foot">
        <Button variant="ghost" onClick={onCancel}>Batal</Button>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
