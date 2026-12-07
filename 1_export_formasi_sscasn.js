/*
 * EXPORT FORMASI SSCASN  →  file JSON untuk dashboard analisa
 * -----------------------------------------------------------
 * Cara pakai:
 *   1. Buka https://sscasn.bkn.go.id/daftar-formasi di Chrome/Edge/Firefox
 *      dan tunggu sampai "Total ... formasi" muncul.
 *   2. Tekan F12 (atau Cmd+Option+J di Mac) → tab "Console".
 *   3. Copy-paste SELURUH isi file ini ke Console, tekan Enter.
 *      (Kalau Chrome minta, ketik dulu:  allow pasting  lalu Enter.)
 *   4. File "formasi_sscasn_<tanggal>.json" akan terunduh otomatis.
 *
 * Script ini hanya memanggil endpoint publik yang sama dengan yang dipakai
 * halaman Daftar Formasi, dari browser kamu sendiri, satu kali per event.
 */
(async () => {
  const API = "https://api-rekrutmen.bkn.go.id/portal/api";
  const log = (...a) => console.log("%c[export-formasi]", "color:#0a7", ...a);

  // Kalau fetch gagal, pakai cache yang sudah dimuat halaman (IndexedDB).
  async function fromCache() {
    const db = await new Promise((res) => {
      const q = indexedDB.open("portal-sscasn", 1);
      q.onsuccess = () => res(q.result);
      q.onerror = () => res(null);
    });
    if (!db || !db.objectStoreNames.contains("kv")) return [];
    const store = () => db.transaction("kv").objectStore("kv");
    const keys = await new Promise((r) => { const q = store().getAllKeys(); q.onsuccess = () => r(q.result); });
    const rows = [];
    for (const k of keys) {
      if (!String(k).startsWith("formasi-cache:")) continue;
      const v = await new Promise((r) => { const q = store().get(k); q.onsuccess = () => r(q.result); });
      try { rows.push(...(JSON.parse(v).data || [])); } catch {}
    }
    return rows;
  }

  let rows = [];
  let sumber = "api";
  try {
    const ev = await (await fetch(`${API}/event`)).json();
    if (!ev || ev.error !== false || !Array.isArray(ev.data)) throw new Error(ev?.message || "event gagal");
    const events = ev.data.filter((e) => e?.event_id);
    log("Event ditemukan:", events.map((e) => e.nama_event).join(" | "));
    for (const e of events) {
      const r = await (await fetch(`${API}/spf/${encodeURIComponent(e.event_id)}`)).json();
      if (r && r.error === false && Array.isArray(r.data)) {
        log(`${e.nama_event}: ${r.data.length} formasi`);
        rows.push(...r.data);
      } else {
        console.warn("[export-formasi] gagal:", e.nama_event, r?.message);
      }
      await new Promise((s) => setTimeout(s, 800)); // jeda sopan antar request
    }
  } catch (err) {
    console.warn("[export-formasi] fetch API gagal, pakai cache halaman:", err);
  }
  if (rows.length === 0) {
    rows = await fromCache();
    sumber = "cache-halaman";
  }
  if (rows.length === 0) {
    alert("Tidak ada data. Buka dulu halaman Daftar Formasi dan tunggu datanya tampil, lalu jalankan lagi.");
    return;
  }

  // Data sangat berulang → simpan teks di kamus, baris cukup berisi nomor indeks.
  const KAMUS = ["event", "instansi", "jabatan", "jenis_formasi", "jenis_pengadaan", "jenjang", "pendidikan", "jobdesc", "persyaratan"];
  const dict = Object.fromEntries(KAMUS.map((k) => [k, []]));
  const idx = Object.fromEntries(KAMUS.map((k) => [k, new Map()]));
  const enc = (k, v) => {
    v = v == null ? "" : String(v);
    let i = idx[k].get(v);
    if (i === undefined) { i = dict[k].length; dict[k].push(v); idx[k].set(v, i); }
    return i;
  };
  const cols = ["id", "event", "instansi", "jabatan", "lokasi", "jenis_formasi", "jenis_pengadaan", "kuota",
    "pendidikan", "jenjang", "gaji_min", "gaji_max", "usia_min", "usia_max", "butuh_str", "disabilitas", "jobdesc", "persyaratan"];
  const data = rows.map((x) => [
    x.id,
    enc("event", x.nama_event),
    enc("instansi", x.instansi),
    enc("jabatan", x.nama_jabatan),
    (x.lokasi_formasi || "").replace(/\s+/g, " ").trim(),
    enc("jenis_formasi", x.jenis_formasi),
    enc("jenis_pengadaan", x.jenis_pengadaan),
    x.jumlah || 0,
    enc("pendidikan", x.nama_pendidikan),
    enc("jenjang", x.group_pendidikan),
    x.penghasilan_min || 0,
    x.penghasilan_max || 0,
    x.usia_min ?? null,
    x.usia_max ?? null,
    x.is_butuh_str == 1 ? 1 : 0,
    x.is_disabilitas == 1 ? 1 : 0,
    enc("jobdesc", x.jobdesc),
    enc("persyaratan", JSON.stringify((x.persyaratan || []).map((p) => p.nama || ""))),
  ]);

  const out = { format: "sscasn-formasi-v2", diambil: new Date().toISOString(), sumber, total: data.length, cols, dict, data };
  const blob = new Blob([JSON.stringify(out)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `formasi_sscasn_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  log(`Selesai: ${data.length} formasi (${(blob.size / 1e6).toFixed(1)} MB) dari ${sumber}.`);
})();
