import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiZoomIn,
  FiZoomOut,
  FiExternalLink,
} from "react-icons/fi";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// ==========================================
// KONFIGURASI WORKER PDFJS (VITE)
// ==========================================

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

// ==========================================
// KOMPONEN MODAL PREVIEW PDF
// ==========================================

function ModalPreviewPdf({ file, onClose }) {
  // ----------------------------------------
  // STATE
  // ----------------------------------------

  const [jumlahHalaman, setJumlahHalaman] = useState(null);
  const [halamanAktif, setHalamanAktif] = useState(1);
  const [skalaZoom, setSkalaZoom] = useState(1.0);
  const [pesanError, setPesanError] = useState("");

  if (!file) return null;

  const sumberPdf = file.sumber;
  const isUrl = typeof sumberPdf === "string";

  // ----------------------------------------
  // HANDLER LOAD & ERROR
  // ----------------------------------------

  const handleLoadSuccess = ({ numPages }) => {
    setJumlahHalaman(numPages);
    setHalamanAktif(1);
    setPesanError("");
  };

  const handleLoadError = (err) => {
    console.error("Gagal memuat PDF:", err);
    setPesanError(
      "Dokumen PDF gagal dimuat di browser. Silakan buka di tab baru."
    );
  };

  // ----------------------------------------
  // NAVIGASI HALAMAN & ZOOM
  // ----------------------------------------

  const halamanSebelumnya = () => {
    setHalamanAktif((prev) => Math.max(prev - 1, 1));
  };

  const halamanBerikutnya = () => {
    setHalamanAktif((prev) => Math.min(prev + 1, jumlahHalaman || 1));
  };

  const perkecilZoom = () => {
    setSkalaZoom((prev) => Math.max(Number((prev - 0.2).toFixed(1)), 0.6));
  };

  const perbesarZoom = () => {
    setSkalaZoom((prev) => Math.min(Number((prev + 0.2).toFixed(1)), 2.0));
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/60 p-4"
      onClick={onClose}
    >
      <div
        className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER MODAL */}
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-gray-900">
              {file.nama_file || "Preview Dokumen PDF"}
            </h3>
            <p className="text-xs text-gray-500">
              Pratinjau dokumen PDF langsung di browser
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isUrl && (
              <a
                href={sumberPdf}
                target="_blank"
                rel="noreferrer"
                title="Buka di tab baru"
                className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
              >
                <FiExternalLink className="h-4 w-4" />
                <span className="hidden sm:inline">Tab Baru</span>
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Preview PDF"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
            >
              <FiX className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* TOOLBAR NAVIGASI & ZOOM */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 px-5 py-2.5">
          {/* Kontrol Zoom */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={perkecilZoom}
              disabled={skalaZoom <= 0.6}
              title="Perkecil"
              className="rounded-lg border border-gray-300 bg-white p-1.5 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              <FiZoomOut className="h-4 w-4" />
            </button>

            <span className="min-w-12 text-center text-xs font-medium text-gray-700">
              {Math.round(skalaZoom * 100)}%
            </span>

            <button
              type="button"
              onClick={perbesarZoom}
              disabled={skalaZoom >= 2.0}
              title="Perbesar"
              className="rounded-lg border border-gray-300 bg-white p-1.5 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              <FiZoomIn className="h-4 w-4" />
            </button>
          </div>

          {/* Kontrol Halaman */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={halamanSebelumnya}
              disabled={halamanAktif <= 1}
              className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              <FiChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <span className="text-xs font-medium text-gray-700">
              Hal {halamanAktif} / {jumlahHalaman || "-"}
            </span>

            <button
              type="button"
              onClick={halamanBerikutnya}
              disabled={!jumlahHalaman || halamanAktif >= jumlahHalaman}
              className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Berikutnya
              <FiChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* AREA KONTEN PDF */}
        <div className="flex flex-1 justify-center overflow-auto bg-gray-100 p-4">
          {pesanError ? (
            <div className="my-auto max-w-md rounded-lg border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
              <p>{pesanError}</p>
              {isUrl && (
                <a
                  href={sumberPdf}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
                >
                  Buka File PDF
                </a>
              )}
            </div>
          ) : (
            <Document
              file={sumberPdf}
              onLoadSuccess={handleLoadSuccess}
              onLoadError={handleLoadError}
              loading={
                <div className="py-16 text-center text-sm text-gray-500">
                  Memuat dokumen PDF...
                </div>
              }
            >
              <Page
                pageNumber={halamanAktif}
                scale={skalaZoom}
                className="shadow-md"
              />
            </Document>
          )}
        </div>
      </div>
    </div>
  );
}

export default ModalPreviewPdf;