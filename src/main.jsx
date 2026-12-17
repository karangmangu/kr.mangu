import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Home, Images, Trophy, Volleyball, Users, MapPin, Menu, X,
  Shield, LogOut, Save, Upload, Plus, Trash2, ExternalLink, Map,
  CalendarDays, ArrowUpRight, Landmark, ChevronRight, AlertCircle,
  Settings, Image as ImageIcon, Type, Megaphone
} from "lucide-react";
import "./style.css";
import "./style-cms-additions.css";

const defaults = {
  villageName: "Kampung Karang Mangu",
  brandSubtitle: "WEBSITE KAMPUNG",
  tagline: "Bersama Membangun Kampung, Menjaga Kebersamaan.",
  logoImage: "",
  heroImage: "",
  heroImages: ["", "", "", "", ""],
  population: "",
  heroEyebrow: "WEBSITE RESMI KAMPUNG",
  heroButton: "Kenali Kampung",
  welcomeEyebrow: "SAMBUTAN",
  welcomeTitle: "Salam hangat dari Kampung Karang Mangu",
  welcome: "Selamat datang di website Kampung Karang Mangu. Website ini menjadi pusat informasi, dokumentasi kegiatan, dan transparansi untuk seluruh masyarakat.",
  historyTitle: "Sejarah Kampung",
  history: "Tambahkan sejarah singkat Kampung Karang Mangu melalui dashboard admin.",
  mottoTitle: "Guyub Rukun",
  mottoSubtitle: "Untuk Karang Mangu",
  exploreEyebrow: "JELAJAHI",
  exploreTitle: "Informasi Kampung",
  newsEyebrow: "KABAR TERBARU",
  newsTitle: "Pengumuman & Kegiatan",
  galleryTitle: "Galeri Kampung",
  galleryDescription: "Foto dan video kegiatan masyarakat Kampung Karang Mangu.",
  footballTitle: "Sepak Bola",
  volleyballTitle: "Bola Voli",
  halalTitle: "Halal Bihalal",
  mapTitle: "Peta Kampung Karang Mangu",
  mapDescription: "Temukan lokasi kampung dan fasilitas umum.",
  address: "Karang Mangu, Indonesia",
  mapEmbed: "",
  mapLink: "",
  footerNavTitle: "Navigasi",
  footerInfoTitle: "Informasi",
  footerText: "Dibuat untuk masyarakat.",
  announcements: [],
  gallery: [],
  football: { description: "Dokumentasi dan informasi kegiatan sepak bola Kampung Karang Mangu.", items: [] },
  volleyball: { description: "Dokumentasi dan informasi kegiatan bola voli Kampung Karang Mangu.", items: [] },
  halalbihalal: { description: "Dokumentasi kegiatan halal bihalal warga Kampung Karang Mangu.", items: [] },
  facilities: []
};

const nav = [
  ["home", "Beranda", Home],
  ["gallery", "Galeri", Images],
  ["football", "Sepak Bola", Trophy],
  ["volleyball", "Bola Voli", Volleyball],
  ["halalbihalal", "Halal Bihalal", Users],
  ["map", "Maps Kampung", MapPin]
];
const mediaSections = ["gallery", "football", "volleyball", "halalbihalal"];
const money = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(n) || 0);

function App() {
  const [data, setData] = useState(defaults);
  const [page, setPage] = useState("home");
  const [loading, setLoading] = useState(true);
  const [mobile, setMobile] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem("km_admin_token") || "");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [adminSection, setAdminSection] = useState("identity");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaDate, setMediaDate] = useState(new Date().toISOString().slice(0, 10));
  const [mediaDescription, setMediaDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [lightbox, setLightbox] = useState("");
  const [photoViewer, setPhotoViewer] = useState(null);
  const touchStartX = useRef(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [announcement, setAnnouncement] = useState({ title: "", date: new Date().toISOString().slice(0, 10), body: "" });

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/content");
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Gagal memuat data");
      setData({ ...defaults, ...d });
    } catch (e) {
      setNotice(e.message + " Pastikan API dan data/site.json tersedia.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);
  const sliderImages = (data.heroImages || []).filter(Boolean).slice(0, 5);
  useEffect(() => { if (sliderImages.length < 2) return; const timer = setInterval(() => setSlideIndex(i => (i + 1) % sliderImages.length), 4500); return () => clearInterval(timer); }, [sliderImages.length]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 5500);
    return () => clearTimeout(t);
  }, [notice]);

  function update(key, value) { setData(prev => ({ ...prev, [key]: value })); }
  function updateNested(key, field, value) {
    setData(prev => ({ ...prev, [key]: { ...(prev[key] || {}), [field]: value } }));
  }

  async function login(e) {
    e.preventDefault(); setLoginError("");
    try {
      const r = await fetch("/api/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Login gagal");
      localStorage.setItem("km_admin_token", d.token);
      setToken(d.token); setPassword(""); setNotice("Login admin berhasil.");
    } catch (e) { setLoginError(e.message); }
  }
  function logout() {
    localStorage.removeItem("km_admin_token");
    setToken(""); setPage("home"); setNotice("Berhasil logout.");
  }
  async function save() {
    setSaving(true);
    try {
      const r = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ data })
      });
      const d = await r.json();
      if (!r.ok) throw new Error((d.error || "Gagal menyimpan") + (d.detail ? " — " + d.detail : ""));
      setNotice("Perubahan berhasil disimpan ke GitHub.");
    } catch (e) {
      setNotice(e.message);
      if (e.message.includes("Sesi admin")) logout();
    } finally { setSaving(false); }
  }

  async function uploadFile(file, purpose = "content") {
    if (!file) return "";
    if (!file.type.startsWith("image/")) throw new Error("Pilih file gambar.");
    if (file.size > 2.5 * 1024 * 1024) throw new Error("Ukuran gambar maksimal 2,5 MB.");
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const r = await fetch("/api/admin/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify({ fileName: purpose + "-" + file.name.replace(/\.[^.]+$/, ""), dataUrl })
    });
    const d = await r.json();
    if (!r.ok) throw new Error((d.error || "Upload gagal") + (d.detail ? " — " + d.detail : ""));
    return d.url;
  }

  async function uploadBrandImage(e, field) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, field);
      update(field, url);
      setNotice("Gambar berhasil diunggah. Tekan Simpan Perubahan untuk menerbitkannya.");
    } catch (err) { setNotice(err.message); }
    finally { setUploading(false); e.target.value = ""; }
  }

  async function uploadSliderImage(e, index) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, "slider-" + (index + 1));
      update("heroImages", Array.from({ length: 5 }, (_, n) => n === index ? url : ((data.heroImages || [])[n] || "")));
      setNotice("Foto slider " + (index + 1) + " berhasil diunggah. Tekan Simpan Perubahan.");
    } catch (err) { setNotice(err.message); }
    finally { setUploading(false); e.target.value = ""; }
  }

  async function uploadMedia(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, adminSection);
      const item = { type: "image", title: mediaTitle || file.name.replace(/\.[^.]+$/, ""), date: mediaDate, description: mediaDescription, url };
      if (adminSection === "gallery") update("gallery", [...(data.gallery || []), item]);
      else updateNested(adminSection, "items", [...(data[adminSection]?.items || []), item]);
      setMediaTitle(""); setMediaDescription("");
      setNotice("Foto masuk ke " + sectionLabel(adminSection) + ". Tekan Simpan Perubahan.");
    } catch (err) { setNotice(err.message); }
    finally { setUploading(false); e.target.value = ""; }
  }

  function sectionLabel(key) {
    return ({ identity: "Identitas & Tulisan", home: "Beranda & Slider", announcements: "Pengumuman", gallery: "Galeri Umum", football: "Sepak Bola", volleyball: "Bola Voli", halalbihalal: "Halal Bihalal", map: "Maps & Fasilitas" })[key] || key;
  }
  function itemsFor(key = adminSection) {
    if (key === "gallery") return data.gallery || [];
    if (mediaSections.includes(key)) return data[key]?.items || [];
    if (key === "announcements") return data.announcements || [];
    return [];
  }
  function deleteItem(index) {
    if (adminSection === "gallery") update("gallery", (data.gallery || []).filter((_, i) => i !== index));
    else if (adminSection === "announcements") update("announcements", (data.announcements || []).filter((_, i) => i !== index));
    else updateNested(adminSection, "items", (data[adminSection]?.items || []).filter((_, i) => i !== index));
  }
  function addAnnouncement() {
    if (!announcement.title.trim() || !announcement.body.trim()) { setNotice("Judul dan isi pengumuman wajib diisi."); return; }
    update("announcements", [...(data.announcements || []), announcement]);
    setAnnouncement({ title: "", date: new Date().toISOString().slice(0, 10), body: "" });
    setNotice("Pengumuman ditambahkan. Tekan Simpan Perubahan.");
  }
  function addVideo() {
    if (!videoUrl.trim()) { setNotice("Masukkan URL video."); return; }
    let embed = "";
    if (videoUrl.includes("youtube.com/watch?v=")) embed = "https://www.youtube.com/embed/" + videoUrl.split("v=")[1].split("&")[0];
    else if (videoUrl.includes("youtu.be/")) embed = "https://www.youtube.com/embed/" + videoUrl.split("youtu.be/")[1].split("?")[0];
    const item = { type: "video", title: mediaTitle || "Video kegiatan", date: mediaDate, description: mediaDescription, url: videoUrl.trim(), embed };
    if (adminSection === "gallery") update("gallery", [...(data.gallery || []), item]);
    else updateNested(adminSection, "items", [...(data[adminSection]?.items || []), item]);
    setVideoUrl(""); setMediaTitle(""); setMediaDescription("");
    setNotice("Video ditambahkan. Tekan Simpan Perubahan.");
  }
  function go(p) { setPage(p); setMobile(false); window.scrollTo({ top: 0, behavior: "smooth" }); }



  function openPhotoViewer(items, index) {
    const photos = (items || []).filter(item => item.type !== "video" && item.url);
    const selected = items[index];
    if (!selected || selected.type === "video") return;
    const photoIndex = photos.findIndex(item => item.url === selected.url);
    setPhotoViewer({ photos, index: Math.max(0, photoIndex) });
  }
  function movePhoto(direction) {
    setPhotoViewer(current => {
      if (!current || current.photos.length < 2) return current;
      return { ...current, index: (current.index + direction + current.photos.length) % current.photos.length };
    });
  }
  useEffect(() => {
    if (!photoViewer) return;
    const onKey = e => {
      if (e.key === "Escape") setPhotoViewer(null);
      if (e.key === "ArrowRight") movePhoto(1);
      if (e.key === "ArrowLeft") movePhoto(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [photoViewer]);
  function mediaCard(item, i, items) {
    return <article className="media-card" key={i}>
      {item.type === "video" ? <div className="video-box">{item.embed ? <iframe src={item.embed} title={item.title || "Video"} allowFullScreen /> : <a href={item.url} target="_blank" rel="noreferrer">Tonton video <ExternalLink size={16} /></a>}</div> : <button type="button" className="gallery-photo-button" onClick={() => openPhotoViewer(items, i)} aria-label={`Buka foto ${item.title || i + 1}`}><img src={item.url} alt={item.title || "Dokumentasi kampung"} loading="lazy" /></button>}
      <div className="media-caption"><b>{item.title || "Dokumentasi kegiatan"}</b><small>{item.date || ""}</small>{item.description && <p>{item.description}</p>}</div>
    </article>;
  }
  function heading(eyebrow, title, desc) {
    return <div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{desc}</p></div>;
  }
  function empty(text = "Dokumentasi belum tersedia.") { return <div className="empty"><Images size={32} /><p>{text}</p></div>; }

  function publicHome() {
    return <>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">{data.heroEyebrow}</span><h1>{data.villageName}</h1><p>{data.tagline}</p>
          <a className="primary-btn" href="#tentang" onClick={() => document.getElementById("tentang")?.scrollIntoView({ behavior: "smooth" })}>{data.heroButton} <ChevronRight size={17} /></a>
        </div>
        <div className="hero-art">
          {(sliderImages.length ? sliderImages : (data.heroImage ? [data.heroImage] : [])).length ? <>
            <button className="hero-image-button" onClick={() => setLightbox((sliderImages.length ? sliderImages : [data.heroImage])[slideIndex % (sliderImages.length || 1)])} aria-label="Perbesar foto sampul">
              <img src={(sliderImages.length ? sliderImages : [data.heroImage])[slideIndex % (sliderImages.length || 1)]} alt="Foto sampul Kampung Karang Mangu" />
            </button>
            {sliderImages.length > 1 && <><button className="slide-arrow prev" onClick={() => setSlideIndex(i => (i - 1 + sliderImages.length) % sliderImages.length)} aria-label="Foto sebelumnya">‹</button><button className="slide-arrow next" onClick={() => setSlideIndex(i => (i + 1) % sliderImages.length)} aria-label="Foto berikutnya">›</button><div className="slide-dots">{sliderImages.map((_, i) => <button key={i} className={i === slideIndex ? "active" : ""} onClick={() => setSlideIndex(i)} aria-label={`Foto ${i + 1}`} />)}</div></>}
          </> : <div className="hero-placeholder"><Landmark size={76} /><span>Karang Mangu</span></div>}
          
        </div>
      </section>
      <section className="welcome section" id="tentang">
        <div><span className="eyebrow">{data.welcomeEyebrow}</span><h2>{data.welcomeTitle}</h2><p>{data.welcome}</p><h3>{data.historyTitle}</h3><p>{data.history}</p></div>
        <div className="welcome-mark"><Landmark size={60} /><strong>{data.mottoTitle}</strong><span>{data.mottoSubtitle}</span></div>
      </section>
      <section className="section"><div className="section-head"><div><span className="eyebrow">{data.exploreEyebrow}</span><h2>{data.exploreTitle}</h2></div></div>
        <div className="village-population-info"><Users size={27} /><div><small>JUMLAH PENDUDUK</small><strong>{data.population ? Number(data.population).toLocaleString("id-ID") : "Belum diisi"}</strong><span>Jiwa</span></div></div><div className="quick-grid">{nav.slice(1).map(([id, label, Icon]) => <button className="quick-card" key={id} onClick={() => go(id)}><span><Icon size={23} /></span><b>{label}</b><ArrowUpRight size={17} /></button>)}</div>
      </section>
      <section className="section latest"><div className="section-head"><div><span className="eyebrow">{data.newsEyebrow}</span><h2>{data.newsTitle}</h2></div></div>
        {data.announcements?.length ? <div className="announcement-grid">{data.announcements.slice(0, 3).map((a, i) => <article className="announcement" key={i}><CalendarDays size={20} /><small>{a.date || ""}</small><h3>{a.title}</h3><p>{a.body}</p></article>)}</div> : empty("Belum ada pengumuman.")}
      </section>
    </>;
  }

  function publicPage() {
    if (page === "home") return publicHome();
    if (page === "gallery") return <section className="section page-section">{heading("DOKUMENTASI", data.galleryTitle, data.galleryDescription)}<div className="media-grid">{(data.gallery || []).map((item, i, items) => mediaCard(item, i, items))}</div>{!data.gallery?.length && empty()}</section>;
    if (["football", "volleyball", "halalbihalal"].includes(page)) {
      const title = page === "football" ? data.footballTitle : page === "volleyball" ? data.volleyballTitle : data.halalTitle;
      const section = data[page] || {};
      return <section className="section page-section">{heading("KEGIATAN KAMPUNG", title, section.description || "")}<div className="media-grid">{(section.items || []).map((item, i, items) => mediaCard(item, i, items))}</div>{!section.items?.length && empty()}</section>;
    }
    return <section className="section page-section">{heading("LOKASI", data.mapTitle, data.mapDescription)}<div className="map-frame">{data.mapEmbed ? <iframe title="Peta Kampung" src={data.mapEmbed} loading="lazy" /> : <div className="map-empty"><Map size={40} /><p>Alamat peta belum diatur oleh admin.</p></div>}</div>{data.mapLink && <a className="primary-btn map-link" href={data.mapLink} target="_blank" rel="noreferrer">Buka petunjuk arah <ExternalLink size={16} /></a>}<h3 className="facility-title">Fasilitas Kampung</h3><div className="facility-grid">{(data.facilities || []).map((f, i) => <div className="facility" key={i}><MapPin /><b>{f.name}</b><p>{f.description}</p></div>)}</div></section>;
  }

  function field(label, key, multiline = false) {
    return <label className="admin-field">{label}{multiline ? <textarea rows={3} value={data[key] ?? ""} onChange={e => update(key, e.target.value)} /> : <input value={data[key] ?? ""} onChange={e => update(key, e.target.value)} />}</label>;
  }
  const adminMenu = [
    ["identity", "Identitas & Tulisan", Settings],
    ["home", "Beranda", Home],
    ["announcements", "Pengumuman", Megaphone],
    ["football", "Sepak Bola", Trophy],
    ["volleyball", "Bola Voli", Volleyball],
    ["halalbihalal", "Halal Bihalal", Users],
    ["gallery", "Galeri Umum", Images],
      ["map", "Maps & Fasilitas", MapPin]
  ];

  function renderAdmin() {
    if (!token) return <section className="admin-login"><form className="login-card" onSubmit={login}>
      <div className="login-icon"><Shield size={28} /></div><span className="eyebrow">AREA TERBATAS</span><h2>Login Admin</h2>
      <p>Masuk untuk mengelola website Kampung Karang Mangu.</p><label>Password admin</label>
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan password" required />
      <button className="primary-btn full" type="submit">Masuk Dashboard <ChevronRight size={17} /></button>
      {loginError && <div className="error-msg">{loginError}</div>}<button type="button" className="text-btn" onClick={() => go("home")}>Kembali ke website</button>
    </form></section>;

    return <section className="section page-section admin-page">
      <div className="admin-head"><div><span className="eyebrow">PENGELOLAAN WEBSITE</span><h1>Dashboard Admin</h1><p>Ubah tulisan, gambar, dan konten website tanpa mengedit JSON.</p></div><button className="outline-btn" onClick={logout}><LogOut size={16} /> Logout</button></div>
      <div className="admin-note"><AlertCircle size={18} /><span>Perubahan belum tampil ke pengunjung sebelum tombol Simpan Perubahan berhasil menyimpan data ke GitHub.</span></div>
      <div className="admin-layout">
        <aside className="admin-sidebar"><b>MENU PENGELOLAAN</b>{adminMenu.map(([key, label, Icon]) => <button key={key} className={adminSection === key ? "selected" : ""} onClick={() => setAdminSection(key)}><span><Icon size={16} /> {label}</span></button>)}</aside>
        <div className="admin-workspace">
          <div className="admin-section-title"><div><span className="eyebrow">EDITOR WEBSITE</span><h2>{sectionLabel(adminSection)}</h2></div><button className="primary-btn" onClick={save} disabled={saving}><Save size={16} />{saving ? "Menyimpan..." : "Simpan Perubahan"}</button></div>

          {adminSection === "identity" && <div className="admin-form-card">
            <h3>Identitas website</h3>
            {field("Nama kampung / nama website", "villageName")}
            {field("Tulisan kecil di samping logo", "brandSubtitle")}
            {field("Slogan website", "tagline")}
            <div className="brand-upload-grid brand-url-grid">
              <div className="brand-url-field">
                <b>Logo website</b>
                <small className="admin-hint">Tempel URL langsung gambar logo. Contoh format: https://situs.com/logo.png</small>
                <input className="image-url-input" type="url" inputMode="url" placeholder="https://.../logo.png" value={data.logoImage || ""} onChange={e => update("logoImage", e.target.value.trim())} />
                {data.logoImage && <img className="brand-preview" src={data.logoImage} alt="Preview logo" onError={e => { e.currentTarget.style.display = "none"; }} onLoad={e => { e.currentTarget.style.display = "block"; }} />}
              </div>
              <div className="brand-url-field">
                <b>Sampul utama website</b>
                <small className="admin-hint">Tempel URL langsung gambar sampul. Disarankan gambar landscape / horizontal.</small>
                <input className="image-url-input" type="url" inputMode="url" placeholder="https://.../sampul.jpg" value={data.heroImage || ""} onChange={e => update("heroImage", e.target.value.trim())} />
                {data.heroImage && <img className="cover-preview" src={data.heroImage} alt="Preview sampul" onError={e => { e.currentTarget.style.display = "none"; }} onLoad={e => { e.currentTarget.style.display = "block"; }} />}
              </div>
            </div>
            <div className="image-url-guide">
              <b>📌 Cara mendapatkan URL gambar</b>
              <ol>
                <li>Buka <a href="https://postimages.org/" target="_blank" rel="noreferrer">Postimages.org</a> lalu pilih foto dari HP.</li>
                <li>Setelah upload, salin tautan <b>Direct Link</b> (bukan link halaman album).</li>
                <li>Tempel tautan ke kolom Logo atau Sampul di atas.</li>
                <li>Pastikan preview gambar muncul, lalu tekan <b>Simpan Perubahan</b>.</li>
              </ol>
              <small>Gunakan URL gambar publik yang diawali https:// dan dapat dibuka tanpa login. Jika preview tidak muncul, periksa kembali Direct Link.</small>
            </div>
          </div>}

          {adminSection === "home" && <div className="admin-form-card">
            <h3>Atur halaman beranda</h3>
            <label className="admin-field">Jumlah penduduk (ditampilkan di Informasi Kampung)<input type="number" min="0" value={data.population || ""} onChange={e => update("population", e.target.value)} placeholder="Isi jumlah penduduk" /></label><p className="admin-hint">Angka ini akan tampil pada bagian Informasi Kampung di halaman utama. Setelah mengubahnya, tekan Simpan Perubahan.</p>
            <h3>Foto slider sampul (maksimal 5 foto)</h3>
            <p className="admin-hint">Masukkan URL gambar langsung. Foto akan bergeser otomatis dan bisa diklik untuk diperbesar.</p>
            {[0,1,2,3,4].map(i => <div className="slider-admin-field" key={i}><label className="admin-field">Foto {i + 1} — URL gambar<input type="url" value={(data.heroImages || [])[i] || ""} placeholder="https://.../foto.jpg" onChange={e => update("heroImages", Array.from({length:5}, (_, n) => n === i ? e.target.value.trim() : ((data.heroImages || [])[n] || "")))} /></label><label className="upload-btn"><Upload size={15} />{uploading ? "Mengunggah..." : "Upload dari HP"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={e => uploadSliderImage(e, i)} /></label>{(data.heroImages || [])[i] && <img className="slider-admin-preview" src={data.heroImages[i]} alt={`Preview foto ${i + 1}`} />}</div>)}
            {field("Tulisan kecil di atas judul sampul", "heroEyebrow")}
            {field("Tulisan tombol sampul", "heroButton")}
            {field("Label sambutan", "welcomeEyebrow")}
            {field("Judul sambutan", "welcomeTitle")}
            {field("Isi sambutan", "welcome", true)}
            {field("Judul sejarah", "historyTitle")}
            {field("Isi sejarah", "history", true)}
            {field("Judul slogan pada kotak", "mottoTitle")}
            {field("Subjudul slogan", "mottoSubtitle")}
            {field("Label bagian informasi", "exploreEyebrow")}
            {field("Judul bagian informasi", "exploreTitle")}
            {field("Label kabar terbaru", "newsEyebrow")}
            {field("Judul pengumuman di beranda", "newsTitle")}
          </div>}

          {adminSection === "announcements" && <div className="admin-form-card">
            <h3>Tambah pengumuman</h3>
            <label className="admin-field">Judul<input value={announcement.title} onChange={e => setAnnouncement({ ...announcement, title: e.target.value })} /></label>
            <label className="admin-field">Tanggal<input type="date" value={announcement.date} onChange={e => setAnnouncement({ ...announcement, date: e.target.value })} /></label>
            <label className="admin-field">Isi pengumuman<textarea rows={4} value={announcement.body} onChange={e => setAnnouncement({ ...announcement, body: e.target.value })} /></label>
            <button className="outline-btn" onClick={addAnnouncement}><Plus size={16} /> Tambahkan pengumuman</button>
            <div className="admin-items-head"><h3>Daftar pengumuman ({itemsFor().length})</h3></div>
            {itemsFor().map((item, i) => <article className="admin-content-item" key={i}><div><b>{item.title}</b><small>{item.date}</small><p>{item.body}</p></div><button className="delete-btn" onClick={() => deleteItem(i)}><Trash2 size={17} /></button></article>)}
          </div>}

          {mediaSections.includes(adminSection) && <div className="admin-form-card">
            {adminSection !== "gallery" && <label className="admin-field">Deskripsi halaman<textarea rows={3} value={data[adminSection]?.description || ""} onChange={e => updateNested(adminSection, "description", e.target.value)} /></label>}
            {adminSection === "gallery" && <><label className="admin-field">Judul halaman galeri<input value={data.galleryTitle} onChange={e => update("galleryTitle", e.target.value)} /></label><label className="admin-field">Deskripsi halaman galeri<textarea rows={2} value={data.galleryDescription} onChange={e => update("galleryDescription", e.target.value)} /></label></>}
            <h3><Upload size={18} /> Tambah foto / video ke {sectionLabel(adminSection)}</h3>
            <label className="admin-field">Judul konten<input value={mediaTitle} onChange={e => setMediaTitle(e.target.value)} placeholder="Contoh: Final turnamen antar RT" /></label>
            <label className="admin-field">Tanggal<input type="date" value={mediaDate} onChange={e => setMediaDate(e.target.value)} /></label>
            <label className="admin-field">Keterangan<textarea rows={2} value={mediaDescription} onChange={e => setMediaDescription(e.target.value)} /></label>
            <label className="upload-btn"><Upload size={16} />{uploading ? "Mengunggah..." : "Pilih foto dari HP / komputer"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadMedia} disabled={uploading} /></label>
            <small className="admin-hint">JPG, PNG, WEBP, GIF · Maksimal 2,5 MB per foto.</small>
            <hr />
            <label className="admin-field">URL video YouTube<input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://youtu.be/..." /></label>
            <button className="outline-btn" onClick={addVideo}><Plus size={16} /> Tambahkan video</button>
            <div className="admin-items-head"><h3>Konten {sectionLabel(adminSection)} ({itemsFor().length})</h3></div>
            {itemsFor().map((item, i) => <article className="admin-content-item" key={i}>{item.type === "video" ? <div className="admin-video-thumb"><Images /></div> : <img src={item.url} alt={item.title || "Konten"} />}<div><b>{item.title || "Tanpa judul"}</b><small>{item.date || "-"} · {item.type === "video" ? "Video" : "Foto"}</small><p>{item.description || ""}</p></div><button className="delete-btn" onClick={() => deleteItem(i)}><Trash2 size={17} /></button></article>)}
          </div>}


          {adminSection === "map" && <div className="admin-form-card">
            <h3>Pengaturan peta dan fasilitas</h3>
            {field("Judul halaman peta", "mapTitle")}
            {field("Deskripsi halaman peta", "mapDescription", true)}
            {field("Alamat kampung", "address")}
            {field("URL embed peta", "mapEmbed")}
            {field("Link petunjuk arah", "mapLink")}
            <div className="admin-items-head"><h3>Daftar fasilitas</h3><button className="outline-btn" onClick={() => update("facilities", [...(data.facilities || []), { name: "", description: "" }])}><Plus size={15} /> Tambah fasilitas</button></div>
            {(data.facilities || []).map((f, i) => <div className="facility-editor" key={i}><label className="admin-field">Nama fasilitas<input value={f.name || ""} onChange={e => update("facilities", data.facilities.map((x, n) => n === i ? { ...x, name: e.target.value } : x))} /></label><label className="admin-field">Keterangan<textarea rows={2} value={f.description || ""} onChange={e => update("facilities", data.facilities.map((x, n) => n === i ? { ...x, description: e.target.value } : x))} /></label><button className="delete-btn" onClick={() => update("facilities", data.facilities.filter((_, n) => n !== i))}><Trash2 size={17} /></button></div>)}
          </div>}
        </div>
      </div>
    </section>;
  }

  return <div className="app">
    <header className="topbar">
      <a className="brand" href="#" onClick={e => { e.preventDefault(); go("home"); }}>
        <span className="brand-icon">{data.logoImage ? <img src={data.logoImage} alt="Logo" /> : <Landmark size={23} />}</span>
        <span><b>{data.villageName}</b><small>{data.brandSubtitle}</small></span>
      </a>
      <button className="mobile-toggle" onClick={() => setMobile(!mobile)}>{mobile ? <X /> : <Menu />}</button>
      <nav className={mobile ? "nav open" : "nav"}>
        {nav.map(([id, label, Icon]) => <button key={id} className={page === id ? "active" : ""} onClick={() => go(id)}><Icon size={16} />{label}</button>)}
        <button className="admin-nav" onClick={() => { setPage("admin"); setMobile(false); }}><Shield size={16} /> Admin</button>
      </nav>
    </header>
    <main>{loading ? <div className="loading"><div className="spinner" /><p>Memuat informasi kampung...</p></div> : page === "admin" ? renderAdmin() : publicPage()}</main>
    <footer className="footer"><div className="footer-main">
      <div className="footer-brand">{data.logoImage ? <img className="footer-logo" src={data.logoImage} alt="Logo" /> : <Landmark size={30} />}<h3>{data.villageName}</h3><p>{data.tagline}</p></div>
      <div><b>{data.footerNavTitle}</b>{nav.slice(0, 4).map(n => <button key={n[0]} onClick={() => go(n[0])}>{n[1]}</button>)}</div>
      <div><b>{data.footerInfoTitle}</b><p>{data.address || "Karang Mangu, Indonesia"}</p><button onClick={() => go("map")}>Lokasi kampung</button><button onClick={() => setPage("admin")}>Login admin</button></div>
    </div><div className="copyright">© {new Date().getFullYear()} {data.villageName}. {data.footerText}</div></footer>
    {lightbox && <div className="lightbox" onClick={() => setLightbox("")}><button className="lightbox-close" onClick={() => setLightbox("")}>×</button><img src={lightbox} alt="Foto sampul diperbesar" onClick={e => e.stopPropagation()} /></div>}
    {photoViewer && photoViewer.photos[photoViewer.index] && <div className="photo-viewer" role="dialog" aria-modal="true" aria-label="Galeri foto" onClick={() => setPhotoViewer(null)} onTouchStart={e => { touchStartX.current = e.touches[0].clientX; }} onTouchEnd={e => { if (touchStartX.current == null) return; const dx = e.changedTouches[0].clientX - touchStartX.current; if (Math.abs(dx) > 45) movePhoto(dx < 0 ? 1 : -1); touchStartX.current = null; }}>
      <button className="photo-viewer-close" onClick={() => setPhotoViewer(null)} aria-label="Tutup">×</button>
      {photoViewer.photos.length > 1 && <button className="photo-viewer-arrow left" onClick={e => { e.stopPropagation(); movePhoto(-1); }} aria-label="Foto sebelumnya">‹</button>}
      <div className="photo-viewer-content" onClick={e => e.stopPropagation()}><img src={photoViewer.photos[photoViewer.index].url} alt={photoViewer.photos[photoViewer.index].title || "Foto kampung"} /><div className="photo-viewer-caption"><b>{photoViewer.photos[photoViewer.index].title || "Dokumentasi kampung"}</b><span>{photoViewer.index + 1} / {photoViewer.photos.length}</span></div></div>
      {photoViewer.photos.length > 1 && <button className="photo-viewer-arrow right" onClick={e => { e.stopPropagation(); movePhoto(1); }} aria-label="Foto berikutnya">›</button>}
    </div>}
    {notice && <div className="toast">{notice}<button onClick={() => setNotice("")}><X size={15} /></button></div>}
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
