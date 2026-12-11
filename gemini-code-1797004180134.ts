"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Printer,
  Upload,
  Trash2,
  FileText,
  Eye,
  CheckCircle2,
  RotateCcw,
  Save,
} from "lucide-react";

interface OPRData {
  logo: string | null;
  namaSekolah: string;
  kodSekolah: string;
  tajukProgram: string;
  anjuran: string;
  tarikhMasa: string;
  tempat: string;
  sasaran: string;
  objektif: string;
  aktiviti: string;
  kekuatan: string;
  kelemahan: string;
  penambahbaikan: string;
  impak: string;
  disediakanOleh: string;
  jawatanPenyedia: string;
  disahkanOleh: string;
  jawatanPengesah: string;
  gambar: string[];
}

const DEFAULT_DATA: OPRData = {
  logo: null,
  namaSekolah: "SK TAMAN MUTIARA",
  kodSekolah: "BBA2041",
  tajukProgram: "PROGRAM TRANSISI TAHUN 1",
  anjuran: "Jawatankuasa Transisi Tahun 1",
  tarikhMasa: "12 – 16 Januari 2026 | 7.30 pg – 12.30 tgh",
  tempat: "Dewan, padang dan kawasan sekolah",
  sasaran: "86 murid Tahun 1",
  objektif:
    "• Membantu murid menyesuaikan diri dengan suasana sekolah rendah\n• Membina hubungan mesra antara murid, guru dan rakan baharu\n• Memperkenalkan kawasan dan kemudahan sekolah kepada murid",
  aktiviti:
    "1. Aktiviti fizikal: senaman pagi dan permainan berkumpulan\n2. Aktiviti suai kenal: permainan nama dan lencana nama\n3. Jelajah sekolah: lawatan ke pusat sumber dan tandas\n4. Aktiviti pembelajaran: mewarna, nyanyian dan bercerita",
  kekuatan:
    "1. Murid seronok dan cepat mesra dengan guru serta rakan\n2. Ibu bapa memberi kerjasama yang baik",
  kelemahan: "1. Sebahagian murid masih malu pada hari pertama",
  penambahbaikan:
    "1. Menambah aktiviti suai kenal dalam kumpulan kecil\n2. Menyediakan peta sekolah bergambar untuk murid",
  impak:
    "Program Transisi Tahun 1 berjaya membantu murid menyesuaikan diri dengan persekitaran sekolah. Murid lebih yakin dan mengenali guru serta rakan baharu.",
  disediakanOleh: "CIKGU TACA",
  jawatanPenyedia: "Penyelaras Program",
  disahkanOleh: "PUAN ROHANA BINTI SALLEH",
  jawatanPengesah: "Guru Besar",
  gambar: [],
};

const STORAGE_KEY = "opr_pantas_draf_v1";

export default function OPRPantas() {
  const [activeTab, setActiveTab] = useState<"isi" | "pratonton">("isi");
  const [fontSize, setFontSize] = useState<number>(11);
  const [isFitted, setIsFitted] = useState<boolean>(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<"tersimpan" | "penuh">("tersimpan");
  const contentRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState<OPRData>(DEFAULT_DATA);

  // 1. Muatkan draf daripada LocalStorage semasa aplikasi dibuka
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(STORAGE_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        setData({ ...DEFAULT_DATA, ...parsed });
      }
    } catch (error) {
      console.error("Gagal memuatkan draf:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 2. Simpan perubahan ke LocalStorage secara automatik
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaveStatus("tersimpan");
    } catch (error) {
      // Berlaku jika saiz gambar melebihi kapasiti ~5MB LocalStorage
      console.warn("Storan pelayar penuh:", error);
      setSaveStatus("penuh");
    }
  }, [data, isLoaded]);

  // 3. Logik Auto-Fit: Mengecilkan saiz teks secara automatik supaya muat 1 muka surat A4
  useEffect(() => {
    setFontSize(11);
  }, [data]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const maxHeight = 1040;
    if (el.scrollHeight > maxHeight && fontSize > 7.5) {
      setIsFitted(false);
      const timer = setTimeout(() => {
        setFontSize((prev) => Number((prev - 0.3).toFixed(1)));
      }, 10);
      return () => clearTimeout(timer);
    } else {
      setIsFitted(true);
    }
  }, [fontSize, data]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  // Fungsi memampatkan gambar secara automatik sebelum disimpan ke LocalStorage
  const compressImage = (file: File, maxWidth = 800): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.75));
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const compressed = await compressImage(file, 300);
      setData((prev) => ({ ...prev, logo: compressed }));
    }
  };

  const handleImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4 - data.gambar.length);
    for (const file of files) {
      const compressed = await compressImage(file, 800);
      setData((prev) => ({
        ...prev,
        gambar: [...prev.gambar, compressed].slice(0, 4),
      }));
    }
  };

  const removeImage = (index: number) => {
    setData((prev) => ({
      ...prev,
      gambar: prev.gambar.filter((_, i) => i !== index),
    }));
  };

  const handleResetDraft = () => {
    const sahkan = window.confirm(
      "Adakah anda pasti mahu memadam draf semasa dan kembali kepada templat asal?"
    );
    if (sahkan) {
      localStorage.removeItem(STORAGE_KEY);
      setData(DEFAULT_DATA);
    }
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Gaya CSS Khas untuk Cetakan PDF A4 */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm;
          }
          body {
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .print-area {
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: 281mm !important;
            max-height: 281mm !important;
            overflow: hidden !important;
          }
        }
      `}</style>

      {/* Bar Navigasi Atas */}
      <header className="no-print sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg font-bold">OPR</div>
            <div>
              <h1 className="font-bold text-lg leading-tight">OPR Pantas</h1>
              <p className="text-xs text-slate-500">Penjana Laporan Satu Muka Surat (A4)</p>
            </div>
          </div>

          {/* Penunjuk Status Auto-Fit & Simpan Draf */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isFitted
                  ? `Muat satu halaman (teks ${Math.round((fontSize / 11) * 100)}%)`
                  : "Melaras saiz teks..."}
              </span>
            </div>

            <div
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border ${
                saveStatus === "tersimpan"
                  ? "bg-slate-100 text-slate-600 border-slate-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {saveStatus === "tersimpan"
                  ? "Draf disimpan automatik"
                  : "Storan penuh (gambar tidak disimpan)"}
              </span>
            </div>
          </div>

          {/* Butang Kawalan */}
          <div className="flex items-center gap-2">
            <div className="flex lg:hidden bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab("isi")}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium ${
                  activeTab === "isi" ? "bg-white shadow text-blue-600" : "text-slate-600"
                }`}
              >
                <FileText className="w-4 h-4" /> Isi Data
              </button>
              <button
                onClick={() => setActiveTab("pratonton")}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium ${
                  activeTab === "pratonton" ? "bg-white shadow text-blue-600" : "text-slate-600"
                }`}
              >
                <Eye className="w-4 h-4" /> Pratonton
              </button>
            </div>

            <button
              onClick={handleResetDraft}
              title="Set Semula Borang"
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium border border-slate-300 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Set Semula</span>
            </button>

            <button
              onClick={handlePrintPDF}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm transition"
            >
              <Printer className="w-4 h-4" />
              <span>Simpan PDF / Cetak</span>
            </button>
          </div>
        </div>
      </header>

      {/* Kandungan Utama: Borang Kiri + Pratonton Kanan */}
      <main className="max-w-7xl mx-auto p-4 lg:py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* BAHAGIAN 1: BORANG ISI DATA */}
        <section
          className={`no-print lg:col-span-5 bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4 h-fit ${
            activeTab === "pratonton" ? "hidden lg:block" : "block"
          }`}
        >
          <h2 className="font-bold text-base border-b pb-2 text-slate-800">
            1. Maklumat Sekolah & Program
          </h2>

          {/* Muat Naik Logo */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Logo / Lencana Sekolah
            </label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300">
                <Upload className="w-4 h-4" /> Pilih Logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              {data.logo && (
                <button
                  onClick={() => setData((p) => ({ ...p, logo: null }))}
                  className="text-xs text-red-600 hover:underline"
                >
                  Padam Logo
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Sekolah</label>
              <input
                type="text"
                name="namaSekolah"
                value={data.namaSekolah}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Kod Sekolah</label>
              <input
                type="text"
                name="kodSekolah"
                value={data.kodSekolah}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Nama / Tajuk Program
            </label>
            <input
              type="text"
              name="tajukProgram"
              value={data.tajukProgram}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Anjuran</label>
            <input
              type="text"
              name="anjuran"
              value={data.anjuran}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tarikh & Masa</label>
              <input
                type="text"
                name="tarikhMasa"
                value={data.tarikhMasa}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tempat</label>
              <input
                type="text"
                name="tempat"
                value={data.tempat}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Bilangan Peserta / Sasaran
            </label>
            <input
              type="text"
              name="sasaran"
              value={data.sasaran}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <h2 className="font-bold text-base border-b pb-2 pt-2 text-slate-800">2. Butiran Laporan</h2>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Objektif Program</label>
            <textarea
              name="objektif"
              rows={3}
              value={data.objektif}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Aktiviti Dilaksanakan
            </label>
            <textarea
              name="aktiviti"
              rows={4}
              value={data.aktiviti}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Kekuatan Program
              </label>
              <textarea
                name="kekuatan"
                rows={2}
                value={data.kekuatan}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Kelemahan Program
              </label>
              <textarea
                name="kelemahan"
                rows={2}
                value={data.kelemahan}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Penambahbaikan</label>
            <textarea
              name="penambahbaikan"
              rows={2}
              value={data.penambahbaikan}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Impak / Refleksi</label>
            <textarea
              name="impak"
              rows={2}
              value={data.impak}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          {/* Muat Naik Gambar Aktiviti */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Gambar Aktiviti (Maksimum 4 keping)
            </label>
            {data.gambar.length < 4 && (
              <label className="cursor-pointer flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-lg p-3 text-xs font-medium text-slate-600">
                <Upload className="w-4 h-4" /> Tambah Gambar ({data.gambar.length}/4)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImagesUpload}
                  className="hidden"
                />
              </label>
            )}
            {data.gambar.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-2">
                {data.gambar.map((src, idx) => (
                  <div key={idx} className="relative group aspect-square rounded overflow-hidden border">
                    <img src={src} alt={`Aktiviti ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-90 hover:opacity-100"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <h2 className="font-bold text-base border-b pb-2 pt-2 text-slate-800">3. Pengesahan</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Disediakan Oleh</label>
              <input
                type="text"
                name="disediakanOleh"
                value={data.disediakanOleh}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm mb-1"
              />
              <input
                type="text"
                name="jawatanPenyedia"
                placeholder="Jawatan"
                value={data.jawatanPenyedia}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-1.5 text-xs text-slate-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Disahkan Oleh</label>
              <input
                type="text"
                name="disahkanOleh"
                value={data.disahkanOleh}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm mb-1"
              />
              <input
                type="text"
                name="jawatanPengesah"
                placeholder="Jawatan"
                value={data.jawatanPengesah}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-1.5 text-xs text-slate-600"
              />
            </div>
          </div>
        </section>

        {/* BAHAGIAN 2: PRATONTON KERTAS A4 (210mm x 297mm) */}
        <section
          className={`lg:col-span-7 flex justify-center overflow-x-auto ${
            activeTab === "isi" ? "hidden lg:flex" : "flex"
          }`}
        >
          <div
            className="print-area bg-white shadow-xl border border-slate-300 flex flex-col justify-between"
            style={{
              width: "210mm",
              minWidth: "210mm",
              height: "297mm",
              padding: "10mm",
              fontSize: `${fontSize}px`,
              lineHeight: 1.35,
            }}
          >
            {/* Kandungan Utama A4 */}
            <div ref={contentRef} className="space-y-2">
              {/* Header Sekolah */}
              <div className="flex items-center gap-3 border-b-2 border-slate-800 pb-2">
                {data.logo ? (
                  <img src={data.logo} alt="Logo" className="w-14 h-14 object-contain" />
                ) : (
                  <div className="w-14 h-14 border border-dashed border-slate-400 flex items-center justify-center text-[9px] text-slate-400 text-center">
                    LOGO SEKOLAH
                  </div>
                )}
                <div className="flex-1 text-center pr-14">
                  <h2 className="font-bold text-[1.25em] uppercase tracking-wide">{data.namaSekolah}</h2>
                  <p className="font-semibold text-[0.95em] text-slate-700">({data.kodSekolah})</p>
                  <div className="mt-1 inline-block bg-slate-800 text-white px-3 py-0.5 text-[0.9em] font-bold tracking-wider uppercase">
                    ONE PAGE REPORT (OPR)
                  </div>
                </div>
              </div>

              {/* Kotak Tajuk & Anjuran */}
              <div className="border border-slate-800 text-center">
                <div className="bg-slate-100 border-b border-slate-800 py-1 px-2">
                  <p className="text-[0.8em] font-bold uppercase text-slate-600">NAMA PROGRAM</p>
                  <p className="font-bold text-[1.1em] uppercase">{data.tajukProgram}</p>
                </div>
                <div className="py-1 px-2">
                  <p className="text-[0.8em] font-bold uppercase text-slate-600">ANJURAN</p>
                  <p className="font-semibold">{data.anjuran}</p>
                </div>
              </div>

              {/* Jadual Tarikh, Tempat & Sasaran */}
              <div className="grid grid-cols-2 border border-slate-800">
                <div className="border-r border-slate-800 p-1.5 text-center">
                  <p className="text-[0.8em] font-bold uppercase bg-slate-100 -m-1.5 mb-1 py-0.5 border-b border-slate-800">
                    TARIKH DAN MASA
                  </p>
                  <p className="font-medium pt-1">{data.tarikhMasa}</p>
                </div>
                <div className="p-1.5 text-center">
                  <p className="text-[0.8em] font-bold uppercase bg-slate-100 -m-1.5 mb-1 py-0.5 border-b border-slate-800">
                    TEMPAT
                  </p>
                  <p className="font-medium pt-1">{data.tempat}</p>
                </div>
                <div className="col-span-2 border-t border-slate-800 p-1.5 text-center">
                  <p className="text-[0.8em] font-bold uppercase bg-slate-100 -m-1.5 mb-1 py-0.5 border-b border-slate-800">
                    BILANGAN PESERTA / KUMPULAN SASARAN
                  </p>
                  <p className="font-medium pt-1">{data.sasaran}</p>
                </div>
              </div>

              {/* Objektif */}
              <div className="border border-slate-800">
                <div className="bg-slate-100 border-b border-slate-800 py-0.5 px-2 text-center font-bold text-[0.85em] uppercase">
                  OBJEKTIF PROGRAM
                </div>
                <div className="p-2 whitespace-pre-line">{data.objektif}</div>
              </div>

              {/* Rumusan Program */}
              <div className="border border-slate-800">
                <div className="bg-slate-100 border-b border-slate-800 py-0.5 px-2 text-center font-bold text-[0.85em] uppercase">
                  RUMUSAN PROGRAM
                </div>
                <div className="p-2 space-y-1.5">
                  <div>
                    <p className="font-bold underline">Aktiviti:</p>
                    <p className="whitespace-pre-line">{data.aktiviti}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="font-bold underline">Kekuatan Program:</p>
                      <p className="whitespace-pre-line">{data.kekuatan}</p>
                    </div>
                    <div>
                      <p className="font-bold underline">Kelemahan Program:</p>
                      <p className="whitespace-pre-line">{data.kelemahan}</p>
                    </div>
                  </div>
                  <div>
                    <p className="font-bold underline">Penambahbaikan:</p>
                    <p className="whitespace-pre-line">{data.penambahbaikan}</p>
                  </div>
                  <div>
                    <p className="font-bold underline">Impak / Refleksi:</p>
                    <p className="whitespace-pre-line">{data.impak}</p>
                  </div>
                </div>
              </div>

              {/* Grid Gambar Aktiviti */}
              {data.gambar.length > 0 && (
                <div className="border border-slate-800">
                  <div className="bg-slate-100 border-b border-slate-800 py-0.5 px-2 text-center font-bold text-[0.85em] uppercase">
                    LENSA AKTIVITI
                  </div>
                  <div
                    className={`p-1.5 grid gap-1.5 ${
                      data.gambar.length === 1
                        ? "grid-cols-1"
                        : data.gambar.length === 2
                        ? "grid-cols-2"
                        : "grid-cols-4"
                    }`}
                  >
                    {data.gambar.map((src, i) => (
                      <div key={i} className="h-28 border border-slate-300 overflow-hidden">
                        <img src={src} alt={`Gambar ${i + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Tandatangan (Sentiasa di bahagian bawah A4) */}
            <div className="grid grid-cols-2 gap-8 pt-4 mt-2 text-[0.9em]">
              <div>
                <p className="font-semibold">Disediakan oleh:</p>
                <div className="h-10 border-b border-dotted border-slate-500 w-4/5 mb-1"></div>
                <p className="font-bold uppercase">({data.disediakanOleh})</p>
                <p className="text-[0.85em] text-slate-600">{data.jawatanPenyedia}</p>
              </div>
              <div>
                <p className="font-semibold">Disahkan oleh:</p>
                <div className="h-10 border-b border-dotted border-slate-500 w-4/5 mb-1"></div>
                <p className="font-bold uppercase">({data.disahkanOleh})</p>
                <p className="text-[0.85em] text-slate-600">{data.jawatanPengesah}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}