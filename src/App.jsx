import { useRef, useState } from "react";

import QRGenerator from "./tools/QRGenerator.jsx";
import QRScanner from "./tools/QRScanner.jsx";
import QuoteWithImage from "./tools/QuoteWithImage.jsx";
import CardMakerTools from "./tools/CardMakerTools.jsx";
import PDFTextCorrection from "./tools/PDFTextCorrection.jsx";
import {
  SecureQRGenerator,
  SecureQRScanner,
  QRDesignMaker,
  BarcodeGenerator,
  BarcodeScanner
} from "./tools/QRBarcodeTools.jsx";


// ================= IMAGE TOOLS =================

const imageToolNames = [
  ["Image Compressor", "ছবির সাইজ কমানো"],
  ["Image Resizer", "ছবির আকার পরিবর্তন"],
  ["Image Converter", "ছবির ফরম্যাট পরিবর্তন"],
  ["Watermark Maker", "ওয়াটারমার্ক তৈরি"],
  ["Image Blur Tool", "ছবি ব্লার করা"],
  ["Image Cropper", "ছবি কাটছাঁট"]
];

function ImageTools({ language = "bn", onBack, initialTool }) {
  const bn = language === "bn";
  const [tool, setTool] = useState(initialTool || "Image Compressor");
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState("");
  const [quality, setQuality] = useState(70);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(800);
  const [format, setFormat] = useState("image/jpeg");
  const [watermark, setWatermark] = useState("Smart Tools");
  const [blur, setBlur] = useState(5);
  const [cropWidth, setCropWidth] = useState(500);
  const [cropHeight, setCropHeight] = useState(500);
  const [message, setMessage] = useState("");

  const text = (en, bd) => bn ? bd : en;

  function chooseImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage(text("Select an image file.", "একটি ছবি নির্বাচন করুন।"));
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    if (result) URL.revokeObjectURL(result);

    setPreview(URL.createObjectURL(file));
    setResult("");
    setMessage("");
  }

  function processImage() {
    if (!preview) {
      setMessage(text("Please upload an image first.", "আগে একটি ছবি আপলোড করুন।"));
      return;
    }

    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      let w = img.naturalWidth;
      let h = img.naturalHeight;

      if (tool === "Image Resizer") {
        w = Math.max(1, Math.min(6000, Number(width) || 1));
        h = Math.max(1, Math.min(6000, Number(height) || 1));
      }

      if (tool === "Image Cropper") {
        w = Math.min(img.naturalWidth, Math.max(1, Number(cropWidth) || 1));
        h = Math.min(img.naturalHeight, Math.max(1, Number(cropHeight) || 1));
      }

      canvas.width = w;
      canvas.height = h;

      if (tool === "Image Blur Tool") {
        ctx.filter = `blur(${blur}px)`;
        ctx.drawImage(img, 0, 0, w, h);
        ctx.filter = "none";
      } else if (tool === "Image Cropper") {
        const sx = Math.max(0, (img.naturalWidth - w) / 2);
        const sy = Math.max(0, (img.naturalHeight - h) / 2);
        ctx.drawImage(img, sx, sy, w, h, 0, 0, w, h);
      } else {
        ctx.drawImage(img, 0, 0, w, h);
      }

      if (tool === "Watermark Maker") {
        const fontSize = Math.max(18, Math.round(w / 25));
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.textAlign = "right";
        ctx.shadowColor = "rgba(0,0,0,0.7)";
        ctx.shadowBlur = 3;
        ctx.fillText(watermark || "Smart Tools", w - 20, h - 25);
      }

      let mime = "image/png";
      let q;

      if (tool === "Image Compressor") {
        mime = "image/jpeg";
        q = Math.max(0.1, Math.min(1, quality / 100));
      }

      if (tool === "Image Converter") {
        mime = format;
      }

      canvas.toBlob(blob => {
        if (!blob) {
          setMessage(text("Image processing failed.", "ছবি প্রসেস করা যায়নি।"));
          return;
        }

        if (result) URL.revokeObjectURL(result);

        const output = URL.createObjectURL(blob);
        setResult(output);

        setMessage(
          text(
            `Completed! Output: ${(blob.size / 1024).toFixed(1)} KB`,
            `সম্পন্ন! নতুন সাইজ: ${(blob.size / 1024).toFixed(1)} KB`
          )
        );
      }, mime, q);
    };

    img.onerror = () => {
      setMessage(text("Unable to read image.", "ছবি পড়া যাচ্ছে না।"));
    };

    img.src = preview;
  }

  function downloadResult() {
    if (!result) return;

    const ext =
      tool === "Image Compressor" ? "jpg" :
      format === "image/jpeg" ? "jpg" :
      format === "image/webp" ? "webp" : "png";

    const a = document.createElement("a");
    a.href = result;
    a.download = `smart-tools-${tool.toLowerCase().replaceAll(" ", "-")}.${ext}`;
    a.click();
  }

  function changeTool(name) {
    setTool(name);
    setResult("");
    setMessage("");
  }

  return (
    <div style={imageStyles.container}>
      <div style={imageStyles.top}>
        <button style={imageStyles.back} onClick={onBack}>
          ← {text("Back", "ফিরে যান")}
        </button>
        <h2>🖼️ {text("Image Tools", "ইমেজ টুলস")}</h2>
      </div>

      <div style={imageStyles.tabs}>
        {imageToolNames.map(([en, bd]) => (
          <button
            key={en}
            onClick={() => changeTool(en)}
            style={{
              ...imageStyles.tab,
              ...(tool === en ? imageStyles.activeTab : {})
            }}
          >
            {text(en, bd)}
          </button>
        ))}
      </div>

      <div style={imageStyles.card}>
        <h3>{text(...imageToolNames.find(x => x[0] === tool))}</h3>

        <input
          type="file"
          accept="image/*"
          onChange={chooseImage}
          style={imageStyles.file}
        />

        {tool === "Image Compressor" && (
          <label style={imageStyles.label}>
            {text("Image Quality", "ছবির মান")}: {quality}%
            <input
              type="range"
              min="10"
              max="95"
              value={quality}
              onChange={e => setQuality(Number(e.target.value))}
            />
          </label>
        )}

        {tool === "Image Resizer" && (
          <div style={imageStyles.row}>
            <label style={imageStyles.label}>
              {text("Width (px)", "প্রস্থ (px)")}
              <input
                type="number"
                value={width}
                onChange={e => setWidth(e.target.value)}
                style={imageStyles.input}
              />
            </label>

            <label style={imageStyles.label}>
              {text("Height (px)", "উচ্চতা (px)")}
              <input
                type="number"
                value={height}
                onChange={e => setHeight(e.target.value)}
                style={imageStyles.input}
              />
            </label>
          </div>
        )}

        {tool === "Image Converter" && (
          <label style={imageStyles.label}>
            {text("Select Format", "ফরম্যাট নির্বাচন করুন")}
            <select
              value={format}
              onChange={e => setFormat(e.target.value)}
              style={imageStyles.input}
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPG</option>
              <option value="image/webp">WEBP</option>
            </select>
          </label>
        )}

        {tool === "Watermark Maker" && (
          <label style={imageStyles.label}>
            {text("Watermark Text", "ওয়াটারমার্ক লেখা")}
            <input
              value={watermark}
              onChange={e => setWatermark(e.target.value)}
              style={imageStyles.input}
            />
          </label>
        )}

        {tool === "Image Blur Tool" && (
          <label style={imageStyles.label}>
            {text("Blur Amount", "ব্লারের মাত্রা")}: {blur}
            <input
              type="range"
              min="1"
              max="20"
              value={blur}
              onChange={e => setBlur(Number(e.target.value))}
            />
          </label>
        )}

        {tool === "Image Cropper" && (
          <div style={imageStyles.row}>
            <label style={imageStyles.label}>
              {text("Crop Width", "কাটার প্রস্থ")}
              <input
                type="number"
                value={cropWidth}
                onChange={e => setCropWidth(e.target.value)}
                style={imageStyles.input}
              />
            </label>

            <label style={imageStyles.label}>
              {text("Crop Height", "কাটার উচ্চতা")}
              <input
                type="number"
                value={cropHeight}
                onChange={e => setCropHeight(e.target.value)}
                style={imageStyles.input}
              />
            </label>
          </div>
        )}

        {preview && (
          <div>
            <p>{text("Original Image", "মূল ছবি")}</p>
            <img src={preview} alt="Original" style={imageStyles.preview} />
          </div>
        )}

        <button style={imageStyles.primary} onClick={processImage}>
          {text("Process Image", "ছবি প্রসেস করুন")}
        </button>

        {message && <p style={imageStyles.message}>{message}</p>}

        {result && (
          <div>
            <p>{text("Processed Image", "প্রসেস করা ছবি")}</p>
            <img src={result} alt="Processed" style={imageStyles.preview} />
            <button style={imageStyles.download} onClick={downloadResult}>
              ⬇ {text("Download Image", "ছবি ডাউনলোড করুন")}
            </button>
          </div>
        )}
      </div>

      <p style={imageStyles.note}>
        🔒 {text(
          "Images are processed in your browser, not uploaded to a server.",
          "ছবি ব্রাউজারেই প্রসেস হয়, কোনো সার্ভারে আপলোড হয় না।"
        )}
      </p>
    </div>
  );
}

const imageStyles = {
  container: {
    maxWidth: 850,
    margin: "auto",
    padding: 16,
    color: "var(--text, #172b2b)"
  },
  top: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    flexWrap: "wrap",
    marginBottom: 18
  },
  back: {
    padding: "9px 14px",
    border: "1px solid #ddd",
    borderRadius: 9,
    background: "transparent",
    cursor: "pointer"
  },
  tabs: {
    display: "flex",
    gap: 8,
    overflowX: "auto",
    paddingBottom: 12
  },
  tab: {
    whiteSpace: "nowrap",
    padding: "10px 13px",
    border: "1px solid #ddd",
    borderRadius: 9,
    background: "#fff",
    cursor: "pointer"
  },
  activeTab: {
    background: "#0f766e",
    color: "#fff",
    borderColor: "#0f766e"
  },
  card: {
    background: "var(--card, #fff)",
    border: "1px solid #e5e7eb",
    borderRadius: 15,
    padding: 18,
    display: "flex",
    flexDirection: "column",
    gap: 15
  },
  file: {
    width: "100%",
    padding: 12,
    border: "1px dashed #0f766e",
    borderRadius: 10,
    boxSizing: "border-box"
  },
  label: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    fontWeight: 600
  },
  input: {
    width: "100%",
    padding: 11,
    border: "1px solid #ccc",
    borderRadius: 8,
    boxSizing: "border-box",
    background: "transparent",
    color: "inherit"
  },
  row: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: 12
  },
  preview: {
    display: "block",
    maxWidth: "100%",
    maxHeight: 350,
    objectFit: "contain",
    borderRadius: 10,
    margin: "10px auto"
  },
  primary: {
    padding: 13,
    background: "#0f766e",
    color: "#fff",
    border: 0,
    borderRadius: 9,
    fontWeight: 700,
    cursor: "pointer"
  },
  download: {
    padding: 13,
    background: "#166534",
    color: "#fff",
    border: 0,
    borderRadius: 9,
    fontWeight: 700,
    cursor: "pointer",
    width: "100%"
  },
  message: {
    padding: 10,
    background: "#ecfdf5",
    color: "#166534",
    borderRadius: 8
  },
  note: {
    fontSize: 13,
    opacity: 0.75,
    marginTop: 16
  }
};


// ================= OTHER TOOLS =================

const extraTools = {
  "Secure QR Generator": SecureQRGenerator,
  "Secure QR Scanner": SecureQRScanner,
  "QR Design Maker": QRDesignMaker,
  "Barcode Generator": BarcodeGenerator,
  "Barcode Scanner": BarcodeScanner,
"Visiting Card Maker": CardMakerTools,
  "PDF Text Editor": PDFTextCorrection,
"Photo Card Maker": CardMakerTools,
  "Quote with Image": QuoteWithImage,
  "Image Compressor": ImageTools,
  "Image Resizer": ImageTools,
  "Image Converter": ImageTools,
  "Watermark Maker": ImageTools,
  "Image Blur Tool": ImageTools,
  "Image Cropper": ImageTools
};

const usableTools = [
  "QR Generator",
  "QR Scanner",
  "Secure QR Generator",
  "Secure QR Scanner",
  "QR Design Maker",
  "Barcode Generator",
  "Barcode Scanner",
  "Image Compressor",
  "Quote with Image",
  "Visiting Card Maker",
  "PDF Text Editor",
"Photo Card Maker",
  "Image Resizer",
  "Image Converter",
  "Watermark Maker",
  "Image Blur Tool",
  "Image Cropper"
];


// ================= ALL 40 TOOLS =================

const tools = [
  ["QR Generator", "QR কোড তৈরি", "QR & Barcode", "🔳"],
  ["QR Scanner", "QR কোড স্ক্যান", "QR & Barcode", "📷"],
  ["Secure QR Generator", "পাসওয়ার্ডযুক্ত QR", "QR & Barcode", "🔐"],
  ["Secure QR Scanner", "সুরক্ষিত QR স্ক্যান", "QR & Barcode", "🛡️"],
  ["QR Design Maker", "QR ডিজাইন তৈরি", "QR & Barcode", "🎨"],
  ["Barcode Generator", "বারকোড তৈরি", "QR & Barcode", "▥"],
  ["Barcode Scanner", "বারকোড স্ক্যান", "QR & Barcode", "📦"],

  ["Image Compressor", "ছবির সাইজ কমানো", "Image Tools", "🗜️"],
  ["Image Resizer", "ছবির আকার পরিবর্তন", "Image Tools", "📐"],
  ["Image Cropper", "ছবি কাটছাঁট", "Image Tools", "✂️"],
  ["Image Converter", "ছবির ফরম্যাট পরিবর্তন", "Image Tools", "🖼️"],
  ["Image to PDF", "ছবি থেকে PDF", "Image Tools", "📄"],
  ["Background Remover", "ছবির ব্যাকগ্রাউন্ড সরানো", "Image Tools", "🌄"],
  ["Watermark Maker", "ওয়াটারমার্ক তৈরি", "Image Tools", "💧"],
  ["Image Blur Tool", "ছবি ব্লার করা", "Image Tools", "🌫️"],
  ["Visiting Card Maker", "ভিজিটিং কার্ড তৈরি", "Image Tools", "💳"],
  ["Photo Card Maker", "ফটো কার্ড তৈরি", "Image Tools", "🪪"],
  ["Passport Photo Maker", "পাসপোর্ট ছবি তৈরি", "Image Tools", "🧑"],
  ["Thumbnail Maker", "থাম্বনেইল তৈরি", "Image Tools", "🎬"],

  ["PDF Text Editor", "PDF-এর লেখা সম্পাদনা", "PDF Tools", "📝"],
  ["PDF Merge", "PDF একত্র করা", "PDF Tools", "📚"],
  ["PDF Split", "PDF ভাগ করা", "PDF Tools", "✂️"],
  ["PDF Compressor", "PDF সাইজ কমানো", "PDF Tools", "🗜️"],
  ["PDF Rotate", "PDF ঘোরানো", "PDF Tools", "🔄"],
  ["PDF Page Numbers", "PDF পৃষ্ঠা নম্বর", "PDF Tools", "🔢"],
  ["PDF to Image", "PDF থেকে ছবি", "PDF Tools", "🖼️"],
  ["ZIP Extractor", "ZIP ফাইল খোলা", "PDF Tools", "🗂️"],

  ["Video to MP3", "ভিডিও থেকে MP3", "Audio & Video", "🎵"],
  ["Audio Trimmer", "অডিও কাটছাঁট", "Audio & Video", "🎧"],
  ["Video Trimmer", "ভিডিও কাটছাঁট", "Audio & Video", "🎞️"],
  ["Video Compressor", "ভিডিও সাইজ কমানো", "Audio & Video", "📹"],
  ["Video to GIF", "ভিডিও থেকে GIF", "Audio & Video", "🎭"],

  ["Word Counter", "শব্দ গণনা", "Text & Developer", "🔤"],
  ["Case Converter", "বড়-ছোট হাতের অক্ষর", "Text & Developer", "🔠"],
  ["Text Diff", "লেখার পার্থক্য খোঁজা", "Text & Developer", "📑"],
  ["Password Generator", "পাসওয়ার্ড তৈরি", "Text & Developer", "🔑"],
  ["JSON Formatter", "JSON সাজানো", "Text & Developer", "💻"],

  ["Photo Collage Maker", "ছবির কোলাজ তৈরি", "Creative Tools", "🎨"],
  ["Signature Maker", "স্বাক্ষর তৈরি", "Creative Tools", "✍️"],
  ["Quote with Image", "ছবিসহ উক্তি তৈরি", "Creative Tools", "💬"]
];

const categories = [
  "All Tools",
  "QR & Barcode",
  "Image Tools",
  "PDF Tools",
  "Audio & Video",
  "Text & Developer",
  "Creative Tools"
];

const bnCategories = {
  "All Tools": "সব টুল",
  "QR & Barcode": "QR ও বারকোড",
  "Image Tools": "ইমেজ টুলস",
  "PDF Tools": "PDF টুলস",
  "Audio & Video": "অডিও ও ভিডিও",
  "Text & Developer": "টেক্সট ও ডেভেলপার",
  "Creative Tools": "ক্রিয়েটিভ টুলস"
};


// ================= MAIN APP =================

export default function App() {
  const [language, setLanguage] = useState("bn");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Tools");
  const [dark, setDark] = useState(false);
  const [activeTool, setActiveTool] = useState(null);

  const bn = language === "bn";

  const filtered = tools.filter(([en, bd, cat]) => {
    const matchesCategory = category === "All Tools" || category === cat;
    const matchesSearch =
      en.toLowerCase().includes(search.toLowerCase()) ||
      bd.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (activeTool === "QR Generator") {
    return (
      <div className={dark ? "app dark" : "app"}>
        <header className="header">
          <button onClick={() => setActiveTool(null)}>
            ← {bn ? "ফিরে যান" : "Back"}
          </button>
          <span>Smart Tools</span>
        </header>
        <QRGenerator language={language} onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  if (activeTool === "QR Scanner") {
    return (
      <div className={dark ? "app dark" : "app"}>
        <header className="header">
          <button onClick={() => setActiveTool(null)}>
            ← {bn ? "ফিরে যান" : "Back"}
          </button>
          <span>Smart Tools</span>
        </header>
        <QRScanner language={language} onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  const ExtraTool = extraTools[activeTool];

  if (ExtraTool) {
    return (
      <div className={dark ? "app dark" : "app"}>
        <header className="header">
          <button onClick={() => setActiveTool(null)}>
            ← {bn ? "ফিরে যান" : "Back"}
          </button>
          <span>Smart Tools</span>
        </header>

        <ExtraTool
          initialTool={activeTool}
          language={language}
          onBack={() => setActiveTool(null)}
        />
      </div>
    );
  }

  return (
    <div className={dark ? "app dark" : "app"}>
      <header className="header">
        <a className="logo" href="#">
          <span className="logo-icon">✦</span>
          <span>Smart Tools</span>
        </a>

        <div className="header-actions">
          <button onClick={() => setLanguage(bn ? "en" : "bn")}>
            {bn ? "English" : "বাংলা"}
          </button>

          <button onClick={() => setDark(!dark)}>
            {dark ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="badge">✦ Smart Tools Collection</div>

          <h1>
            {bn ? "আপনার প্রয়োজনীয় সব টুল" : "All the Tools You Need"}
            <span>.</span>
          </h1>

          <p>
            {bn
              ? "সহজ, আধুনিক ও স্মার্ট টুলস। দৈনন্দিন কাজ করুন আরও সহজে।"
              : "Simple, modern and smart tools for your everyday tasks."}
          </p>

          <div className="search-box">
            <span>🔍</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={
                bn
                  ? "আপনার প্রয়োজনীয় টুল খুঁজুন..."
                  : "Search for a tool..."
              }
            />
          </div>

          <div className="tool-count">
            ✦ {bn ? "৪০টি প্রয়োজনীয় টুল" : "40 Useful Tools"}
          </div>
        </section>

        <section className="tools-section">
          <div className="section-heading">
            <div>
              <h2>{bn ? "আমাদের টুলস" : "Explore Tools"}</h2>
              <p>
                {bn
                  ? `${filtered.length}টি টুল পাওয়া গেছে`
                  : `${filtered.length} tools found`}
              </p>
            </div>
          </div>

          <div className="categories">
            {categories.map(cat => (
              <button
                key={cat}
                className={category === cat ? "active" : ""}
                onClick={() => setCategory(cat)}
              >
                {bn ? bnCategories[cat] : cat}
              </button>
            ))}
          </div>

          <div className="tool-grid">
            {filtered.map(([en, bd, cat, icon]) => (
              <article className="tool-card" key={en}>
                <div className="tool-icon">{icon}</div>
                <div className="tool-category">
                  {bn ? bnCategories[cat] : cat}
                </div>

                <h3>{bn ? bd : en}</h3>
                <p>{bn ? en : bd}</p>

                <button
                  className="open-button"
                  disabled={!usableTools.includes(en)}
                  onClick={() => {
                    if (usableTools.includes(en)) setActiveTool(en);
                  }}
                >
                  {usableTools.includes(en)
                    ? (bn ? "টুল ব্যবহার করুন" : "Open Tool")
                    : (bn ? "শীঘ্রই আসছে" : "Coming Soon")}
                  <span>→</span>
                </button>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="empty">
              {bn ? "কোনো টুল পাওয়া যায়নি।" : "No tools found."}
            </div>
          )}
        </section>
      </main>

      <footer>
        <h3>✦ Smart Tools</h3>
        <p>
          {bn
            ? "সহজ, আধুনিক ও স্মার্ট টুলস।"
            : "Simple, modern and smart tools."}
        </p>
        <p>© 2026 Smart Tools. All rights reserved.</p>
      </footer>
    </div>
  );
}
