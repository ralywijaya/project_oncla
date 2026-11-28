import { useState, type FormEvent } from "react";
import type { Submission } from "../data/types";
import Button from "./ui/Button";

interface GradeFormProps {
  studentName: string;
  submission: Submission;
  onSave: (score: number, feedback: string) => void;
  onCancel: () => void;
}

export default function GradeForm({ studentName, submission, onSave, onCancel }: GradeFormProps) {
  const [score, setScore] = useState(submission.score !== undefined ? String(submission.score) : "");
  const [feedback, setFeedback] = useState(submission.feedback ?? "");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const n = Number(score);
    if (score === "" || Number.isNaN(n) || n < 0 || n > 100) {
      setError("Nilai harus berupa angka 0 sampai 100.");
      return;
    }
    onSave(n, feedback.trim());
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="card card--flat">
        <p className="muted small">Pekerjaan {studentName}</p>
        <h3>{submission.fileName ?? "Belum ada berkas"}</h3>
      </div>
      <label className="form-label">
        Nilai (0–100)
        <input className="input" type="number" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} autoFocus />
      </label>
      <label className="form-label">
        Feedback untuk siswa
        <textarea className="textarea" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Tulis masukan yang membantu siswa memperbaiki pekerjaannya" />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-foot">
        <Button variant="ghost" onClick={onCancel}>Batal</Button>
        <Button type="submit">Simpan nilai</Button>
      </div>
    </form>
  );
}
