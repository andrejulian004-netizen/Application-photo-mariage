import { useState, useEffect, useRef, useCallback } from "react";
import QRCode from "https://cdn.skypack.dev/qrcode";

const STORAGE_KEY = "wedding-photos";
const LIKES_KEY = "wedding-likes";

const GOLD = "#C9A84C";
const CREAM = "#FDF6EC";
const DARK = "#1A1208";
const BLUSH = "#F2D9C8";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@300;400&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: ${DARK};
    min-height: 100vh;
    font-family: 'Jost', sans-serif;
    color: ${CREAM};
    overflow-x: hidden;
  }

  .header {
    text-align: center;
    padding: 60px 20px 40px;
    position: relative;
  }

  .header::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, transparent, ${GOLD}, transparent);
  }

  .header-tag {
    font-family: 'Jost', sans-serif;
    font-weight: 300;
    font-size: 11px;
    letter-spacing: 6px;
    text-transform: uppercase;
    color: ${GOLD};
    margin-bottom: 16px;
  }

  .header-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: clamp(42px, 8vw, 80px);
    font-weight: 300;
    font-style: italic;
    line-height: 1;
    color: ${CREAM};
    margin-bottom: 8px;
  }

  .header-subtitle {
    font-family: 'Cormorant Garamond', serif;
    font-size: 18px;
    font-weight: 300;
    color: rgba(253,246,236,0.5);
    letter-spacing: 2px;
  }

  .divider {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin: 24px auto;
    width: 200px;
  }

  .divider::before, .divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${GOLD};
    opacity: 0.4;
  }

  .divider-diamond {
    width: 6px;
    height: 6px;
    background: ${GOLD};
    transform: rotate(45deg);
    opacity: 0.6;
  }

  .upload-zone {
    margin: 0 auto 48px;
    max-width: 480px;
    padding: 0 20px;
  }

  .upload-btn {
    width: 100%;
    padding: 20px;
    border: 1px solid rgba(201,168,76,0.3);
    background: rgba(201,168,76,0.05);
    color: ${GOLD};
    font-family: 'Jost', sans-serif;
    font-size: 12px;
    letter-spacing: 4px;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  .upload-btn:hover {
    background: rgba(201,168,76,0.12);
    border-color: rgba(201,168,76,0.6);
  }

  .upload-btn svg { opacity: 0.8; }

  .gallery-count {
    text-align: center;
    font-size: 11px;
    letter-spacing: 3px;
    color: rgba(253,246,236,0.3);
    text-transform: uppercase;
    margin-bottom: 32px;
  }

  .masonry {
    columns: 3;
    column-gap: 12px;
    padding: 0 16px;
    max-width: 1200px;
    margin: 0 auto 80px;
  }

  @media (max-width: 700px) { .masonry { columns: 2; } }
  @media (max-width: 420px) { .masonry { columns: 1; } }

  .photo-card {
    break-inside: avoid;
    margin-bottom: 12px;
    position: relative;
    overflow: hidden;
    cursor: pointer;
  }

  .photo-card img {
    display: block;
    width: 100%;
    transition: transform 0.6s ease;
  }

  .photo-card:hover img { transform: scale(1.03); }

  .photo-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(26,18,8,0.8) 0%, transparent 50%);
    opacity: 0;
    transition: opacity 0.3s ease;
    display: flex;
    align-items: flex-end;
    padding: 16px;
    gap: 12px;
  }

  .photo-card:hover .photo-overlay { opacity: 1; }

  .action-btn {
    background: rgba(253,246,236,0.1);
    border: 1px solid rgba(253,246,236,0.2);
    color: ${CREAM};
    padding: 8px 14px;
    cursor: pointer;
    font-family: 'Jost', sans-serif;
    font-size: 11px;
    letter-spacing: 2px;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s;
    white-space: nowrap;
  }

  .action-btn:hover { background: rgba(201,168,76,0.3); border-color: ${GOLD}; }
  .action-btn.liked { color: ${GOLD}; border-color: ${GOLD}; }

  .lightbox {
    position: fixed;
    inset: 0;
    background: rgba(10,7,3,0.95);
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    animation: fadeIn 0.3s ease;
  }

  @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }

  .lightbox img {
    max-width: 90vw;
    max-height: 85vh;
    object-fit: contain;
  }

  .lightbox-close {
    position: absolute;
    top: 24px; right: 24px;
    background: none;
    border: 1px solid rgba(253,246,236,0.2);
    color: ${CREAM};
    width: 40px; height: 40px;
    cursor: pointer;
    font-size: 18px;
    display: flex; align-items: center; justify-content: center;
  }

  .empty-state {
    text-align: center;
    padding: 80px 20px;
    font-family: 'Cormorant Garamond', serif;
    font-style: italic;
    font-size: 22px;
    color: rgba(253,246,236,0.2);
  }

  .toast {
    position: fixed;
    bottom: 32px;
    left: 50%;
    transform: translateX(-50%) translateY(20px);
    background: ${GOLD};
    color: ${DARK};
    padding: 12px 24px;
    font-size: 12px;
    letter-spacing: 2px;
    text-transform: uppercase;
    animation: toastIn 0.3s ease forwards, toastOut 0.3s ease 2s forwards;
    z-index: 200;
    white-space: nowrap;
  }

  @keyframes toastIn { to { transform: translateX(-50%) translateY(0); opacity: 1; } }
  @keyframes toastOut { to { transform: translateX(-50%) translateY(20px); opacity: 0; } }

  .qr-btn {
    display: block;
    margin: 0 auto 20px;
    background: none;
    border: 1px solid rgba(201,168,76,0.25);
    color: rgba(253,246,236,0.45);
    font-family: 'Jost', sans-serif;
    font-size: 11px;
    letter-spacing: 3px;
    text-transform: uppercase;
    padding: 10px 20px;
    cursor: pointer;
    transition: all 0.3s;
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 auto 48px;
  }
  .qr-btn:hover { color: ${GOLD}; border-color: rgba(201,168,76,0.6); }

  .qr-modal {
    position: fixed;
    inset: 0;
    background: rgba(10,7,3,0.96);
    z-index: 150;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: fadeIn 0.3s ease;
    padding: 20px;
  }

  .qr-box {
    background: ${DARK};
    border: 1px solid rgba(201,168,76,0.2);
    padding: 48px 40px;
    max-width: 440px;
    width: 100%;
    text-align: center;
    position: relative;
  }

  .qr-box h2 {
    font-family: 'Cormorant Garamond', serif;
    font-style: italic;
    font-size: 28px;
    font-weight: 300;
    margin-bottom: 8px;
  }

  .qr-box p {
    font-size: 12px;
    letter-spacing: 1px;
    color: rgba(253,246,236,0.4);
    margin-bottom: 28px;
  }

  .qr-input-row {
    display: flex;
    gap: 8px;
    margin-bottom: 28px;
  }

  .qr-input {
    flex: 1;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(201,168,76,0.2);
    color: ${CREAM};
    font-family: 'Jost', sans-serif;
    font-size: 13px;
    padding: 10px 14px;
    outline: none;
  }
  .qr-input:focus { border-color: rgba(201,168,76,0.5); }
  .qr-input::placeholder { color: rgba(253,246,236,0.2); }

  .qr-gen-btn {
    background: ${GOLD};
    color: ${DARK};
    border: none;
    font-family: 'Jost', sans-serif;
    font-size: 11px;
    letter-spacing: 2px;
    text-transform: uppercase;
    padding: 10px 16px;
    cursor: pointer;
    white-space: nowrap;
    transition: opacity 0.2s;
  }
  .qr-gen-btn:hover { opacity: 0.85; }

  .qr-canvas-wrap {
    display: flex;
    justify-content: center;
    margin-bottom: 20px;
  }

  .qr-canvas-wrap canvas {
    border: 8px solid ${CREAM};
    display: block;
  }

  .qr-download-btn {
    background: none;
    border: 1px solid rgba(201,168,76,0.3);
    color: ${GOLD};
    font-family: 'Jost', sans-serif;
    font-size: 11px;
    letter-spacing: 3px;
    text-transform: uppercase;
    padding: 10px 24px;
    cursor: pointer;
    margin-bottom: 8px;
    transition: all 0.2s;
  }
  .qr-download-btn:hover { background: rgba(201,168,76,0.1); }

  .qr-hint {
    font-size: 11px;
    color: rgba(253,246,236,0.25);
    letter-spacing: 1px;
  }

  .qr-close {
    position: absolute;
    top: 16px; right: 16px;
    background: none;
    border: 1px solid rgba(253,246,236,0.15);
    color: rgba(253,246,236,0.4);
    width: 32px; height: 32px;
    cursor: pointer;
    font-size: 14px;
    display: flex; align-items: center; justify-content: center;
  }
`;

export default function WeddingGallery() {
  const [photos, setPhotos] = useState([]);
  const [likes, setLikes] = useState({});
  const [lightbox, setLightbox] = useState(null);
  const [toast, setToast] = useState(null);
  const [toastKey, setToastKey] = useState(0);
  const [showQR, setShowQR] = useState(false);
  const [qrUrl, setQrUrl] = useState(typeof window !== "undefined" ? window.location.href : "");
  const qrCanvasRef = useRef();
  const fileRef = useRef();

  const generateQR = useCallback(async (url) => {
    if (!qrCanvasRef.current || !url) return;
    try {
      await QRCode.toCanvas(qrCanvasRef.current, url, {
        width: 240,
        margin: 1,
        color: { dark: "#1A1208", light: "#FDF6EC" }
      });
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    if (showQR) setTimeout(() => generateQR(qrUrl), 50);
  }, [showQR, qrUrl, generateQR]);

  const downloadQR = () => {
    const a = document.createElement("a");
    a.download = "qr-mariage.png";
    a.href = qrCanvasRef.current.toDataURL();
    a.click();
  };

  useEffect(() => {
    const load = async () => {
      try {
        const p = await window.storage.get(STORAGE_KEY);
        if (p) setPhotos(JSON.parse(p.value));
      } catch {}
      try {
        const l = await window.storage.get(LIKES_KEY);
        if (l) setLikes(JSON.parse(l.value));
      } catch {}
    };
    load();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setToastKey(k => k + 1);
    setTimeout(() => setToast(null), 2800);
  };

  const handleFiles = useCallback(async (files) => {
    const newPhotos = [...photos];
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      const reader = new FileReader();
      await new Promise(res => {
        reader.onload = e => {
          newPhotos.push({ id: Date.now() + Math.random(), src: e.target.result, name: file.name, date: new Date().toISOString() });
          res();
        };
        reader.readAsDataURL(file);
      });
    }
    setPhotos(newPhotos);
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(newPhotos)); } catch {}
    showToast(`${files.length} photo${files.length > 1 ? "s" : ""} ajoutée${files.length > 1 ? "s" : ""}`);
  }, [photos]);

  const toggleLike = async (id) => {
    const newLikes = { ...likes, [id]: (likes[id] || 0) + (likes[id] ? -1 : 1) };
    if (newLikes[id] < 0) newLikes[id] = 0;
    // Toggle: if already liked mark as 0, else 1
    const toggled = { ...likes, [id]: likes[id] ? 0 : 1 };
    setLikes(toggled);
    try { await window.storage.set(LIKES_KEY, JSON.stringify(toggled)); } catch {}
  };

  const download = (photo) => {
    const a = document.createElement("a");
    a.href = photo.src;
    a.download = photo.name || "photo-mariage.jpg";
    a.click();
  };

  return (
    <>
      <style>{style}</style>
      <div className="header">
        <p className="header-tag">Galerie des invités</p>
        <h1 className="header-title">Notre Mariage</h1>
        <p className="header-subtitle">Partagez vos plus beaux souvenirs</p>
        <div className="divider"><div className="divider-diamond" /></div>
      </div>

      <div className="upload-zone">
        <button className="upload-btn" onClick={() => fileRef.current.click()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
          </svg>
          Ajouter vos photos
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/*"
          style={{ display: "none" }}
          onChange={e => handleFiles(Array.from(e.target.files))}
        />
      </div>

      <button className="qr-btn" onClick={() => setShowQR(true)}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
          <rect x="5" y="5" width="3" height="3" fill="currentColor" stroke="none"/><rect x="16" y="5" width="3" height="3" fill="currentColor" stroke="none"/><rect x="5" y="16" width="3" height="3" fill="currentColor" stroke="none"/>
          <path d="M14 14h3v3h-3zM17 17h3v3h-3zM14 20h3"/>
        </svg>
        Générer le QR Code
      </button>

      {photos.length > 0 && (
        <p className="gallery-count">{photos.length} souvenir{photos.length > 1 ? "s" : ""} partagé{photos.length > 1 ? "s" : ""}</p>
      )}

      {photos.length === 0 ? (
        <div className="empty-state">Soyez le premier à partager un souvenir…</div>
      ) : (
        <div className="masonry">
          {photos.map(photo => (
            <div key={photo.id} className="photo-card">
              <img src={photo.src} alt="" loading="lazy" onClick={() => setLightbox(photo)} />
              <div className="photo-overlay">
                <button className={`action-btn ${likes[photo.id] ? "liked" : ""}`} onClick={() => toggleLike(photo.id)}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill={likes[photo.id] ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
                  </svg>
                  {likes[photo.id] ? "Aimé" : "J'aime"}
                </button>
                <button className="action-btn" onClick={() => download(photo)}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
                  </svg>
                  Sauver
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={lightbox.src} alt="" onClick={e => e.stopPropagation()} />
          <button className="lightbox-close" onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}

      {toast && <div key={toastKey} className="toast">{toast}</div>}

      {showQR && (
        <div className="qr-modal" onClick={() => setShowQR(false)}>
          <div className="qr-box" onClick={e => e.stopPropagation()}>
            <button className="qr-close" onClick={() => setShowQR(false)}>✕</button>
            <h2>QR Code</h2>
            <p>Entrez l'URL de votre galerie déployée</p>
            <div className="qr-input-row">
              <input
                className="qr-input"
                value={qrUrl}
                onChange={e => setQrUrl(e.target.value)}
                placeholder="https://votre-galerie.com"
              />
              <button className="qr-gen-btn" onClick={() => generateQR(qrUrl)}>
                Générer
              </button>
            </div>
            <div className="qr-canvas-wrap">
              <canvas ref={qrCanvasRef} />
            </div>
            <button className="qr-download-btn" onClick={downloadQR}>
              Télécharger le QR Code
            </button>
            <p className="qr-hint">Imprimez-le sur vos tables pour inviter vos convives !</p>
          </div>
        </div>
      )}
    </>
  );
}
