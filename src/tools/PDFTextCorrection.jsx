import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

export default function PDFTextCorrection({ language = "bn", onBack }) {
  const bn = language === "bn";

  const [file, setFile] = useState(null);
  const [fontFile, setFontFile] = useState(null);
  const [page, setPage] = useState(1);
  const [x, setX] = useState(50);
  const [y, setY] = useState(100);
  const [boxWidth, setBoxWidth] = useState(250);
  const [boxHeight, setBoxHeight] = useState(35);
  const [newText, setNewText] = useState("");
  const [fontSize, setFontSize] = useState(16);
  const [color, setColor] = useState("#000000");
  const [corrections, setCorrections] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const label = (en, bd) => bn ? bd : en;

  async function choosePDF(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.type !== "application/pdf") {
      setMessage(label("Please select a PDF file.", "একটি PDF ফাইল নির্বাচন করুন।"));
      return;
    }

    try {
      const bytes = await selected.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);

      setFile({
        name: selected.name,
        bytes: new Uint8Array(bytes)
      });

      setPageCount(pdf.getPageCount());
      setPage(1);
      setCorrections([]);
      setMessage(
        `${label("PDF loaded. Pages:", "PDF লোড হয়েছে। পৃষ্ঠা সংখ্যা:")} ${pdf.getPageCount()}`
      );
    } catch {
      setMessage(label("Unable to open this PDF.", "PDF ফাইলটি খোলা যাচ্ছে না।"));
    }
  }

  function addCorrection() {
    if (!file) {
      setMessage(label("Upload a PDF first.", "আগে PDF আপলোড করুন।"));
      return;
    }

    if (!newText.trim()) {
      setMessage(label("Enter the corrected text.", "সংশোধিত লেখা লিখুন।"));
      return;
    }

    if (page < 1 || page > pageCount) {
      setMessage(label("Invalid page number.", "পৃষ্ঠা নম্বর সঠিক নয়।"));
      return;
    }

    setCorrections(old => [
      ...old,
      {
        id: Date.now(),
        page: Number(page),
        x: Number(x),
        y: Number(y),
        width: Number(boxWidth),
        height: Number(boxHeight),
        text: newText,
        size: Number(fontSize),
        color
      }
    ]);

    setNewText("");
    setMessage(label("Correction added.", "সংশোধন যোগ হয়েছে।"));
  }

  async function downloadPDF() {
    if (!file || corrections.length === 0) {
      setMessage(label("Upload PDF and add a correction first.", "আগে PDF আপলোড করে সংশোধন যোগ করুন।"));
      return;
    }

    try {
      setBusy(true);
      setMessage(label("Preparing PDF...", "PDF তৈরি হচ্ছে..."));

      const pdf = await PDFDocument.load(file.bytes);
      const pages = pdf.getPages();

      let font;

      if (fontFile) {
        pdf.registerFontkit(fontkit);
        const fontBytes = await fontFile.arrayBuffer();
        font = await pdf.embedFont(fontBytes);
      } else {
        font = await pdf.embedFont(StandardFonts.Helvetica);
      }

      for (const item of corrections) {
        const target = pages[item.page - 1];

        if (!target) continue;

        const { height } = target.getSize();

        const pdfY = height - item.y - item.height;

        // পুরোনো লেখার ওপর সাদা অংশ
        target.drawRectangle({
          x: item.x,
          y: pdfY,
          width: item.width,
          height: item.height,
          color: rgb(1, 1, 1),
          borderWidth: 0
        });

        // নতুন লেখা
        const hex = item.color.replace("#", "");
        const r = parseInt(hex.slice(0, 2), 16) / 255;
        const g = parseInt(hex.slice(2, 4), 16) / 255;
        const b = parseInt(hex.slice(4, 6), 16) / 255;

        target.drawText(item.text, {
          x: item.x + 4,
          y: pdfY + Math.max(3, (item.height - item.size) / 2),
          size: item.size,
          font,
          color: rgb(r, g, b),
          maxWidth: Math.max(10, item.width - 8)
        });
      }

      const output = await pdf.save();
      const blob = new Blob([output], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "smart-tools-corrected.pdf";
      a.click();

      URL.revokeObjectURL(url);

      setMessage(label("PDF downloaded successfully!", "সংশোধিত PDF ডাউনলোড হয়েছে!"));
    } catch (error) {
      console.error(error);
      setMessage(
        label(
          "PDF processing failed. Check the font file and PDF.",
          "PDF তৈরি হয়নি। ফন্ট ফাইল ও PDF পরীক্ষা করুন।"
        )
      );
    } finally {
      setBusy(false);
    }
  }

  const input = {
    width: "100%",
    boxSizing: "border-box",
    padding: 11,
    border: "1px solid #ccc",
    borderRadius: 8,
    background: "var(--card, #fff)",
    color: "inherit"
  };

  const button = {
    padding: 12,
    border: 0,
    borderRadius: 8,
    background: "#0f766e",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
    width: "100%"
  };

  return (
    <main style={{
      maxWidth: 720,
      margin: "auto",
      padding: 16,
      color: "var(--text, #172b2b)"
    }}>
      <button onClick={onBack} style={{ ...button, width: "auto" }}>
        ← {label("Back", "ফিরে যান")}
      </button>

      <h2>📝 {label("PDF Text Correction", "PDF-এর ভুল সংশোধন")}</h2>

      <p>
        {label(
          "Cover the incorrect text and place corrected text over it.",
          "ভুল লেখার ওপর সাদা অংশ বসিয়ে সঠিক লেখা যোগ করুন।"
        )}
      </p>

      <label>{label("Upload PDF", "PDF আপলোড করুন")}</label>
      <input
        type="file"
        accept="application/pdf"
        onChange={choosePDF}
        style={input}
      />

      {file && (
        <p>
          📄 {file.name} — {pageCount} {label("pages", "পৃষ্ঠা")}
        </p>
      )}

      <hr />

      <h3>{label("Correction Settings", "সংশোধনের সেটিংস")}</h3>

      <label>{label("Page Number", "পৃষ্ঠা নম্বর")}</label>
      <input
        type="number"
        min="1"
        max={pageCount}
        value={page}
        onChange={e => setPage(Number(e.target.value))}
        style={input}
      />

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 12,
        marginTop: 12
      }}>
        <label>
          X — {label("Left", "বাম দিক")}
          <input type="number" value={x}
            onChange={e => setX(e.target.value)} style={input} />
        </label>

        <label>
          Y — {label("Top", "উপর থেকে")}
          <input type="number" value={y}
            onChange={e => setY(e.target.value)} style={input} />
        </label>

        <label>
          {label("Box Width", "বক্সের প্রস্থ")}
          <input type="number" value={boxWidth}
            onChange={e => setBoxWidth(e.target.value)} style={input} />
        </label>

        <label>
          {label("Box Height", "বক্সের উচ্চতা")}
          <input type="number" value={boxHeight}
            onChange={e => setBoxHeight(e.target.value)} style={input} />
        </label>
      </div>

      <label style={{ display: "block", marginTop: 14 }}>
        {label("Corrected Text", "সঠিক লেখা")}
      </label>

      <textarea
        value={newText}
        onChange={e => setNewText(e.target.value)}
        rows={3}
        style={input}
        placeholder={label("Write corrected text...", "সংশোধিত লেখা লিখুন...")}
      />

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 12,
        marginTop: 12
      }}>
        <label>
          {label("Font Size", "লেখার সাইজ")}
          <input type="number" min="6" max="100"
            value={fontSize}
            onChange={e => setFontSize(e.target.value)}
            style={input}
          />
        </label>

        <label>
          {label("Text Color", "লেখার রং")}
          <input type="color" value={color}
            onChange={e => setColor(e.target.value)}
            style={{ ...input, height: 43 }}
          />
        </label>
      </div>

      <label style={{ display: "block", marginTop: 14 }}>
        {label("Upload Unicode TTF Font (for Bangla)", "বাংলা লেখার জন্য Unicode TTF ফন্ট")}
      </label>

      <input
        type="file"
        accept=".ttf,.otf"
        onChange={e => setFontFile(e.target.files?.[0] || null)}
        style={input}
      />

      <button onClick={addCorrection} style={{ ...button, marginTop: 16 }}>
        + {label("Add Correction", "সংশোধন যোগ করুন")}
      </button>

      <h3>{label("Corrections Added", "যোগ করা সংশোধন")}: {corrections.length}</h3>

      {corrections.map((item, index) => (
        <div key={item.id} style={{
          padding: 12,
          marginBottom: 8,
          border: "1px solid #ddd",
          borderRadius: 8
        }}>
          <b>{index + 1}. {label("Page", "পৃষ্ঠা")} {item.page}</b>
          <p>{item.text}</p>
          <button
            onClick={() => setCorrections(old => old.filter(x => x.id !== item.id))}
          >
            {label("Remove", "বাদ দিন")}
          </button>
        </div>
      ))}

      <button
        onClick={downloadPDF}
        disabled={busy}
        style={{
          ...button,
          marginTop: 16,
          background: "#166534",
          opacity: busy ? 0.6 : 1
        }}
      >
        ⬇ {busy
          ? label("Processing...", "তৈরি হচ্ছে...")
          : label("Download Corrected PDF", "সংশোধিত PDF ডাউনলোড")}
      </button>

      {message && <p role="status">{message}</p>}

      <p style={{ fontSize: 13, opacity: 0.7 }}>
        🔒 {label(
          "PDF is processed locally in your browser.",
          "PDF আপনার ব্রাউজারেই প্রসেস হয়। সার্ভারে আপলোড হয় না।"
        )}
      </p>
    </main>
  );
                   }
