import QRScanner from "./tools/QRScanner.jsx";
import { useState } from "react";
import QRGenerator from "./tools/QRGenerator.jsx";
import {
  SecureQRGenerator,
  SecureQRScanner,
  QRDesignMaker,
  BarcodeGenerator,
  BarcodeScanner
} from "./tools/QRBarcodeTools.jsx";
const extraTools = {
  "Secure QR Generator": SecureQRGenerator,
  "Secure QR Scanner": SecureQRScanner,
  "QR Design Maker": QRDesignMaker,
  "Barcode Generator": BarcodeGenerator,
  "Barcode Scanner": BarcodeScanner
};

const usableTools = [
  "QR Generator",
  "QR Scanner",
  "Secure QR Generator",
  "Secure QR Scanner",
  "QR Design Maker",
  "Barcode Generator",
  "Barcode Scanner"
];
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

export default function App() {
  const [language, setLanguage] = useState("bn");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Tools");
  const [dark, setDark] = useState(false);
const [activeTool, setActiveTool] = useState(null);
  const bn = language === "bn";

  const filtered = tools.filter(([en, bd, cat]) => {
    const matchesCategory =
      category === "All Tools" || category === cat;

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
      <QRGenerator
        language={language}
        onBack={() => setActiveTool(null)}
      />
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

      <QRScanner
        language={language}
        onBack={() => setActiveTool(null)}
      />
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
          language={language}
          onBack={() => setActiveTool(null)}
        />
      </div>
    );
  }if (activeTool === "QR Generator") {
  return (
    <div className={dark ? "app dark" : "app"}>
      <header className="header">
        <button onClick={() => setActiveTool(null)}>
          ← {bn ? "ফিরে যান" : "Back"}
        </button>
        <span>Smart Tools</span>
      </header>
      <QRGenerator
        language={language}
        onBack={() => setActiveTool(null)}
      />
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

      <QRScanner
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

      <main>="hero">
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder={bn ? "আপনার প্রয়োজনীয় টুল খুঁজুন..." : "Search for a tool..."}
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
  return (
    <div className={dark
        <section className ? "app dark" : "app"}>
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder={bn ? "আপনার প্রয়োজনীয় টুল খুঁজুন..." : "Search for a tool..."}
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
            {categories.map((cat) => (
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
const extraTools = {
  "Secure QR Generator": SecureQRGenerator,
  "Secure QR Scanner": SecureQRScanner,
  "QR Design Maker": QRDesignMaker,
  "Barcode Generator": BarcodeGenerator,
  "Barcode Scanner": BarcodeScanner
};

const usableTools = [
  "QR Generator",
  "QR Scanner",
  "Secure QR Generator",
  "Secure QR Scanner",
  "QR Design Maker",
  "Barcode Generator",
  "Barcode Scanner"
];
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
        <p>{bn ? "সহজ, আধুনিক ও স্মার্ট টুলস।" : "Simple, modern and smart tools."}</p>
        <p>© 2026 Smart Tools. All rights reserved.</p>
      </footer>
    </div>
  );
  }
