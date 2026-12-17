import React, {useEffect, useMemo, useState} from "react";
import {createRoot} from "react-dom/client";
import {Home, Images, Trophy, Volleyball, Users, Wallet, MapPin, Menu, X, Shield, LogOut, Save, Upload, Plus, Trash2, ExternalLink, Map, CalendarDays, ArrowUpRight, Landmark, ChevronRight, AlertCircle} from "lucide-react";
import "./style.css";

const emptyData = {
  villageName:"Kampung Karang Mangu", tagline:"Bersama Membangun Kampung, Menjaga Kebersamaan.",
  welcome:"Selamat datang di website Kampung Karang Mangu.", history:"Tambahkan sejarah kampung melalui dashboard admin.",
  announcements:[], gallery:[], football:{description:"",items:[]}, volleyball:{description:"",items:[]},
  halalbihalal:{description:"",items:[]}, finance:{years:[],note:""}, facilities:[], mapEmbed:"",mapLink:""
};
const nav = [
  ["home","Beranda",Home],["gallery","Galeri",Images],["football","Sepak Bola",Trophy],
  ["volleyball","Bola Voli",Volleyball],["halalbihalal","Halal Bihalal",Users],
  ["finance","Keuangan",Wallet],["map","Maps Kampung",MapPin]
];
const fmt = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(n)||0);
function App(){
  const [data,setData]=useState(emptyData), [page,setPage]=useState("home"), [loading,setLoading]=useState(true);
  const [mobile,setMobile]=useState(false), [admin,setAdmin]=useState(false), [token,setToken]=useState(()=>localStorage.getItem("km_admin_token")||"");
  const [password,setPassword]=useState(""), [loginError,setLoginError]=useState(""), [notice,setNotice]=useState("");
  const [jsonText,setJsonText]=useState(""), [saving,setSaving]=useState(false), [uploading,setUploading]=useState(false);
  const [uploadUrl,setUploadUrl]=useState(""), [uploadName,setUploadName]=useState("");
  const [jsonError,setJsonError]=useState("");
  async function load(){
    setLoading(true);
    try { const r=await fetch("/api/content"); const d=await r.json(); if(!r.ok) throw new Error(d.error||"Gagal memuat data"); setData({...emptyData,...d}); setJsonText(JSON.stringify({...emptyData,...d},null,2)); }
    catch(e){setNotice(e.message+" Pastikan API dan file data/site.json sudah tersedia di GitHub.");}
    finally{setLoading(false);}
  }
  useEffect(()=>{load()},[]);
  useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(""),5000);return()=>clearTimeout(t)}},[notice]);
  async function login(e){
    e.preventDefault();setLoginError("");
    try{const r=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});const d=await r.json();if(!r.ok)throw new Error(d.error);localStorage.setItem("km_admin_token",d.token);setToken(d.token);setAdmin(true);setPassword("");setNotice("Login admin berhasil.");}
    catch(e){setLoginError(e.message)}
  }
  function logout(){localStorage.removeItem("km_admin_token");setToken("");setAdmin(false);setPage("home");setNotice("Berhasil logout.");}
  async function save(){
    let parsed;try{parsed=JSON.parse(jsonText);setJsonError("");}catch(e){setJsonError("JSON tidak valid: "+e.message);return;}
    setSaving(true);
    try{const r=await fetch("/api/admin/content",{method:"PUT",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({data:parsed})});const d=await r.json();if(!r.ok)throw new Error(d.error+(d.detail?" — "+d.detail:""));setData({...emptyData,...parsed});setNotice("Perubahan berhasil disimpan ke GitHub.");}
    catch(e){setNotice(e.message);if(e.message.includes("Sesi admin"))logout();}
    finally{setSaving(false);}
  }
  async function upload(e){
    const file=e.target.files?.[0];if(!file)return;
    if(file.size>2.5*1024*1024){setNotice("Ukuran foto maksimal 2,5 MB.");e.target.value="";return;}
    setUploading(true);
    try{const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
      const r=await fetch("/api/admin/upload",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({fileName:file.name.replace(/\.[^.]+$/,""),dataUrl})});
      const d=await r.json();if(!r.ok)throw new Error(d.error+(d.detail?" — "+d.detail:""));setUploadUrl(d.url);setNotice("Foto berhasil diunggah. Salin URL ke JSON galeri.");
    }catch(e){setNotice(e.message)}finally{setUploading(false);e.target.value="";}
  }
  const currentTitle=nav.find(n=>n[0]===page)?.[1]||"Beranda";
  const years=data.finance?.years||[];
  const [selectedYear,setSelectedYear]=useState("");
  const financeYear=years.find(y=>String(y.year)===String(selectedYear))||years[0];
  const totals=useMemo(()=>{const tx=financeYear?.transactions||[];return tx.reduce((a,t)=>{if(t.type==="income")a.in+=Number(t.amount)||0;else a.out+=Number(t.amount)||0;return a},{in:0,out:0})},[financeYear]);
  function go(p){setPage(p);setMobile(false);setAdmin(false);window.scrollTo({top:0,behavior:"smooth"})}
  function sectionItems(section){return data[section]?.items||[]}
  function mediaCard(item,i){return <article className="media-card" key={i}>{item.type==="video" ? <div className="video-box">{item.embed ? <iframe src={item.embed} title={item.title||"Video"} allowFullScreen/>:<a href={item.url} target="_blank" rel="noreferrer">Tonton video <ExternalLink size={16}/></a>}</div> : <img src={item.url} alt={item.title||"Dokumentasi kampung"} loading="lazy"/>}<div className="media-caption"><b>{item.title||"Dokumentasi kegiatan"}</b><small>{item.date||""}</small>{item.description&&<p>{item.description}</p>}</div></article>}
  function renderHome(){return <>
    <section className="hero"><div className="hero-copy"><span className="eyebrow"><Landmark size={15}/> WEBSITE RESMI KAMPUNG</span><h1>{data.villageName||"Kampung Karang Mangu"}</h1><p>{data.tagline}</p><a className="primary-btn" href="#tentang" onClick={()=>document.getElementById("tentang")?.scrollIntoView({behavior:"smooth"})}>Kenali Kampung <ChevronRight size={17}/></a></div><div className="hero-art">{data.heroImage?<img src={data.heroImage} alt="Kampung Karang Mangu"/>:<div className="hero-placeholder"><Landmark size={76}/><span>Karang Mangu</span></div>}</div></section>
    <section className="welcome section" id="tentang"><div><span className="eyebrow">SAMBUTAN</span><h2>Salam hangat dari Kampung Karang Mangu</h2><p>{data.welcome}</p><h3>Sejarah Kampung</h3><p>{data.history}</p></div><div className="welcome-mark"><Landmark size={60}/><strong>Guyub Rukun</strong><span>Untuk Karang Mangu</span></div></section>
    <section className="section"><div className="section-head"><div><span className="eyebrow">JELAJAHI</span><h2>Informasi Kampung</h2></div></div><div className="quick-grid">{nav.slice(1).map(([id,label,Icon])=><button className="quick-card" key={id} onClick={()=>go(id)}><span><Icon size={23}/></span><b>{label}</b><ArrowUpRight size={17}/></button>)}</div></section>
    <section className="section latest"><div className="section-head"><div><span className="eyebrow">KABAR TERBARU</span><h2>Pengumuman & Kegiatan</h2></div></div>{data.announcements?.length?<div className="announcement-grid">{data.announcements.slice(0,3).map((a,i)=><article className="announcement" key={i}><CalendarDays size={20}/><small>{a.date||"Informasi kampung"}</small><h3>{a.title}</h3><p>{a.body}</p></article>)}</div>:<p className="empty">Belum ada pengumuman.</p>}</section>
  </>}
  function renderGallery(){return <section className="section page-section"><PageHeading eyebrow="DOKUMENTASI" title="Galeri Kampung" desc="Foto dan video kegiatan masyarakat Kampung Karang Mangu."/><div className="media-grid">{(data.gallery||[]).map(mediaCard)}</div>{!data.gallery?.length&&<Empty/>}</section>}
  function renderActivity(key,title,eyebrow){const section=data[key]||{};return <section className="section page-section"><PageHeading eyebrow={eyebrow} title={title} desc={section.description||"Informasi dan dokumentasi kegiatan Kampung Karang Mangu."}/><div className="media-grid">{(section.items||[]).map(mediaCard)}</div>{!section.items?.length&&<Empty/>}</section>}
  function renderFinance(){return <section className="section page-section"><PageHeading eyebrow="TRANSPARANSI" title="Laporan Keuangan Tahunan" desc={data.finance?.note||"Ringkasan pemasukan dan pengeluaran kampung."}/>{years.length?<><div className="year-select"><label>Pilih tahun</label><select value={selectedYear||years[0]?.year} onChange={e=>setSelectedYear(e.target.value)}>{years.map(y=><option key={y.year} value={y.year}>{y.year}</option>)}</select></div><div className="finance-cards"><div><small>Total Pemasukan</small><strong>{fmt(totals.in)}</strong></div><div><small>Total Pengeluaran</small><strong>{fmt(totals.out)}</strong></div><div><small>Saldo Akhir</small><strong>{fmt(totals.in-totals.out)}</strong></div></div><div className="table-wrap"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Jenis</th><th>Jumlah</th></tr></thead><tbody>{(financeYear?.transactions||[]).map((t,i)=><tr key={i}><td>{t.date||"-"}</td><td>{t.description||"-"}</td><td><span className={t.type==="income"?"income":"expense"}>{t.type==="income"?"Pemasukan":"Pengeluaran"}</span></td><td>{fmt(t.amount)}</td></tr>)}</tbody></table>{!financeYear?.transactions?.length&&<Empty text="Belum ada transaksi untuk tahun ini."/ >}</div><button className="outline-btn" onClick={()=>window.print()}>Cetak laporan</button></>:<Empty text="Laporan keuangan belum tersedia."/>}</section>}
  function renderMap(){return <section className="section page-section"><PageHeading eyebrow="LOKASI" title="Peta Kampung Karang Mangu" desc="Temukan lokasi kampung dan fasilitas umum."/><div className="map-frame">{data.mapEmbed?<iframe title="Peta Kampung Karang Mangu" src={data.mapEmbed} loading="lazy"/>:<div className="map-empty"><Map size={40}/><p>Alamat peta belum diatur oleh admin.</p></div>}</div>{data.mapLink&&<a className="primary-btn map-link" href={data.mapLink} target="_blank" rel="noreferrer">Buka petunjuk arah <ExternalLink size={16}/></a>}<h3 className="facility-title">Fasilitas Kampung</h3><div className="facility-grid">{(data.facilities||[]).map((f,i)=><div className="facility" key={i}><MapPin/><b>{f.name}</b><p>{f.description}</p></div>)}</div></section>}
  function renderAdmin(){if(!token)return <section className="admin-login"><form className="login-card" onSubmit={login}><div className="login-icon"><Shield size={28}/></div><span className="eyebrow">AREA TERBATAS</span><h2>Login Admin</h2><p>Masuk untuk mengelola konten website Kampung Karang Mangu.</p><label>Password admin</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan password" required/><button className="primary-btn full" type="submit">Masuk Dashboard <ChevronRight size={17}/></button>{loginError&&<div className="error-msg">{loginError}</div>}<button type="button" className="text-btn" onClick={()=>go("home")}>Kembali ke website</button></form></section>;
    return <section className="section page-section admin-page"><div className="admin-head"><div><span className="eyebrow">PENGELOLAAN WEBSITE</span><h1>Dashboard Admin</h1><p>Kelola konten website. Perubahan disimpan sebagai commit ke GitHub.</p></div><button className="outline-btn" onClick={logout}><LogOut size={16}/> Logout</button></div><div className="admin-note"><AlertCircle size={18}/><span>Hati-hati saat mengedit JSON. Pertahankan tanda kurung dan format yang benar. Backup data sebelum perubahan besar.</span></div><div className="upload-panel"><div><Upload size={22}/><b>Upload foto ke GitHub</b><small>JPG, PNG, WEBP, GIF · Maksimal 2,5 MB per foto.</small></div><label className="upload-btn">{uploading?"Mengunggah...":"Pilih foto"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} disabled={uploading}/></label></div>{uploadUrl&&<div className="uploaded-url"><img src={uploadUrl} alt="Foto yang diunggah"/><div><b>URL foto berhasil dibuat</b><code>{uploadUrl}</code><button className="text-btn" onClick={()=>navigator.clipboard?.writeText(uploadUrl)}>Salin URL</button></div></div>}<div className="editor-head"><div><h3>Editor konten JSON</h3><p>Atur beranda, galeri, kegiatan, keuangan, dan peta melalui data JSON.</p></div><button className="primary-btn" onClick={save} disabled={saving}><Save size={16}/>{saving?"Menyimpan...":"Simpan ke GitHub"}</button></div><textarea className="json-editor" spellCheck="false" value={jsonText} onChange={e=>setJsonText(e.target.value)}/>{jsonError&&<p className="error-msg">{jsonError}</p>}<div className="editor-foot"><span>File tujuan: <code>data/site.json</code></span><button className="outline-btn" onClick={()=>setJsonText(JSON.stringify(data,null,2))}>Reset editor</button></div></section>}
  return <div className="app"><header className="topbar"><a className="brand" href="#" onClick={e=>{e.preventDefault();go("home")}}><span className="brand-icon"><Landmark size={23}/></span><span><b>KARANG MANGU</b><small>WEBSITE KAMPUNG</small></span></a><button className="mobile-toggle" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button><nav className={mobile?"nav open":"nav"}>{nav.map(([id,label,Icon])=><button key={id} className={page===id?"active":""} onClick={()=>go(id)}><Icon size={16}/>{label}</button>)}<button className="admin-nav" onClick={()=>{setPage("admin");setMobile(false);setAdmin(true)}}><Shield size={16}/> Admin</button></nav></header>
  <main>{loading?<div className="loading"><div className="spinner"/><p>Memuat informasi kampung...</p></div>:page==="admin"?renderAdmin():page==="home"?renderHome():page==="gallery"?renderGallery():page==="football"?renderActivity("football","Sepak Bola","OLAHRAGA"):page==="volleyball"?renderActivity("volleyball","Bola Voli","OLAHRAGA"):page==="halalbihalal"?renderActivity("halalbihalal","Halal Bihalal","KEBERSAMAAN"):page==="finance"?renderFinance():renderMap()}</main>
  <footer className="footer"><div className="footer-main"><div className="footer-brand"><Landmark size={30}/><h3>Kampung Karang Mangu</h3><p>{data.tagline}</p></div><div><b>Navigasi</b>{nav.slice(0,4).map(n=><button key={n[0]} onClick={()=>go(n[0])}>{n[1]}</button>)}</div><div><b>Informasi</b><p>{data.address||"Karang Mangu, Indonesia"}</p><button onClick={()=>go("map")}>Lokasi kampung</button><button onClick={()=>{setPage("admin");setAdmin(true)}}>Login admin</button></div></div><div className="copyright">© {new Date().getFullYear()} Kampung Karang Mangu. Dibuat untuk masyarakat.</div></footer>
  {notice&&<div className="toast">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}</div>
}
function PageHeading({eyebrow,title,desc}){return <div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{desc}</p></div>}
function Empty({text="Dokumentasi belum tersedia. Admin dapat menambahkan konten melalui dashboard."}){return <div className="empty"><Images size={32}/><p>{text}</p></div>}
createRoot(document.getElementById("root")).render(<App/>);
