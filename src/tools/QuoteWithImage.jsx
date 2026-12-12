import { useRef, useState } from "react";

export default function QuoteWithImage({ language = "bn", onBack }) {
  const bn = language === "bn";
  const canvasRef = useRef(null);
  const [quote, setQuote] = useState("স্বপ্ন দেখুন, চেষ্টা করুন, সফল হোন।");
  const [author, setAuthor] = useState("");
  const [photo, setPhoto] = useState("");
  const [bg, setBg] = useState("#0f766e");
  const [color, setColor] = useState("#ffffff");
  const [message, setMessage] = useState("");

  function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage(bn ? "সঠিক ছবি নির্বাচন করুন।" : "Choose an image.");
      return;
    }
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(file));
  }

  function createCard() {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = 1080;
    canvas.height = 1080;

    const finish = () => {
      ctx.fillStyle = "rgba(0,0,0,.45)";
      ctx.fillRect(0, 0, 1080, 1080);
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 58px sans-serif";

      const words = quote.trim().split(/\s+/);
      const lines = [];
      let line = "";

      words.forEach(word => {
        const test = line ? line + " " + word : word;
        if (ctx.measureText(test).width > 850 && line) {
          lines.push(line);
          line = word;
        } else line = test;
      });
      if (line) lines.push(line);

      const gap = 78;
      const start = 540 - ((lines.length - 1) * gap) / 2 - 35;
      lines.forEach((item, i) =>
        ctx.fillText(item, 540, start + i * gap, 900)
      );

      if (author.trim()) {
        ctx.font = "30px sans-serif";
        ctx.fillText("— " + author, 540, start + lines.length * gap + 55, 900);
      }

      setMessage(bn ? "কার্ড তৈরি হয়েছে!" : "Card created!");
    };

    if (photo) {
      const img = new Image();
      img.onload = () => {
        const scale = Math.max(1080 / img.width, 1080 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (1080 - w) / 2, (1080 - h) / 2, w, h);
        finish();
      };
      img.onerror = () => setMessage(bn ? "ছবি লোড হয়নি।" : "Image failed to load.");
      img.src = photo;
    } else {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1080);
      finish();
    }
  }

  function download() {
    const canvas = canvasRef.current;
    if (!canvas.width) {
      setMessage(bn ? "আগে কার্ড তৈরি করুন।" : "Create the card first.");
      return;
    }
    const a = document.createElement("a");
    a.download = "smart-tools-quote.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  }

  const input = {
    width: "100%", padding: 12, boxSizing: "border-box",
    border: "1px solid #ccc", borderRadius: 9,
    background: "var(--card,#fff)", color: "inherit"
  };

  const btn = {
    padding: 13, border: 0, borderRadius: 9,
    background: "#0f766e", color: "white",
    fontWeight: 700, width: "100%", cursor: "pointer"
  };

  return (
    <main style={{ maxWidth: 700, margin: "auto", padding: 16 }}>
      <button onClick={onBack}>← {bn ? "ফিরে যান" : "Back"}</button>
      <h2>💬 Quote with Image</h2>

      <p>{bn ? "আপনার উক্তি লিখুন" : "Write your quote"}</p>
      <textarea
        value={quote}
        onChange={e => setQuote(e.target.value)}
        maxLength={300}
        rows={4}
        style={input}
      />

      <p>{bn ? "লেখকের নাম (ঐচ্ছিক)" : "Author (optional)"}</p>
      <input value={author} onChange={e => setAuthor(e.target.value)}
        style={input} />

      <p>{bn ? "ছবি আপলোড (ঐচ্ছিক)" : "Upload image (optional)"}</p>
      <input type="file" accept="image/*" onChange={upload} style={input} />

      <p>{bn ? "ব্যাকগ্রাউন্ড রং" : "Background color"}</p>
      <input type="color" value={bg} onChange={e => setBg(e.target.value)} />

      <p>{bn ? "লেখার রং" : "Text color"}</p>
      <input type="color" value={color} onChange={e => setColor(e.target.value)} />

      <button onClick={createCard} style={{ ...btn, marginTop: 16 }}>
        {bn ? "কার্ড তৈরি করুন" : "Create Card"}
      </button>

      {message && <p>{message}</p>}

      <canvas ref={canvasRef} style={{
        width: "100%", maxWidth: 540, display: "block",
        margin: "18px auto", borderRadius: 12
      }} />

      <button onClick={download} style={{ ...btn, background: "#166534" }}>
        ⬇ {bn ? "PNG ডাউনলোড" : "Download PNG"}
      </button>
    </main>
  );
}
