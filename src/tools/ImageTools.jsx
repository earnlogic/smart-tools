import { useRef, useState } from "react";

const toolNames = [
  ["Image Compressor", "ছবির সাইজ কমানো"],
  ["Image Resizer", "ছবির আকার পরিবর্তন"],
  ["Image Converter", "ছবির ফরম্যাট পরিবর্তন"],
  ["Watermark Maker", "ওয়াটারমার্ক তৈরি"],
  ["Image Blur Tool", "ছবি ব্লার করা"],
  ["Image Cropper", "ছবি কাটছাঁট"]
];

export default function ImageTools({ language = "bn", onBack }) {
  const bn = language === "bn";
  const fileRef = useRef(null);
  const [tool, setTool] = useState("Image Compressor");
  const [image, setImage] = useState(null);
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
      setMessage(text("Please select an image file.", "একটি ছবি নির্বাচন করুন।"));
      return;
    }

    const url = URL.createObjectURL(file);
    setImage(file);
    setPreview(url);
    setResult("");
    setMessage("");
  }

  function processImage() {
    if (!image || !preview) {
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
        w = Math.max(1, Number(width) || 1);
        h = Math.max(1, Number(height) || 1);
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
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.textAlign = "right";
        ctx.shadowColor = "rgba(0,0,0,0.6)";
        ctx.shadowBlur = 3;
        ctx.fillText(watermark || "Smart Tools", w - 20, h - 25);
      }

      let mime = "image/png";
      let q = undefined;

      if (tool === "Image Compressor") {
        mime = "image/jpeg";
        q = Math.max(0.1, Math.min(1, quality / 100));
      } else if (tool === "Image Converter") {
        mime = format;
      } else if (tool === "Image Resizer" || tool === "Watermark Maker") {
        mime = "image/png";
      } else if (tool === "Image Blur Tool" || tool === "Image Cropper") {
        mime = "image/png";
      }

      canvas.toBlob((blob) => {
        if (!blob) {
          setMessage(text("Could not process this image.", "ছবিটি প্রসেস করা যায়নি।"));
          return;
        }

        const output = URL.createObjectURL(blob);
        setResult(output);
        setMessage(
          text(
            `Done! Output size: ${(blob.size / 1024).toFixed(1)} KB`,
            `সম্পন্ন! নতুন ছবির সাইজ: ${(blob.size / 1024).toFixed(1)} KB`
          )
        );
      }, mime, q);
    };

    img.onerror = () => {
      setMessage(text("Unable to read this image.", "ছবিটি পড়া যাচ্ছে না।"));
    };

    img.src = preview;
  }

  function downloadResult() {
    if (!result) return;

    const a = document.createElement("a");
    a.href = result;
    a.download = `smart-tools-${tool.toLowerCase().replaceAll(" ", "-")}.${format === "image/jpeg" ? "jpg" : format === "image/webp" ? "webp" : "png"}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function changeTool(name) {
    setTool(name);
    setResult("");
    setMessage("");
  }

  return (
    <div style={styles.container}>
      <div style={styles.top}>
        <button style={styles.back} onClick={onBack}>
          ← {text("Back", "ফিরে যান")}
        </button>
        <h2>🖼️ {text("Image Tools", "ইমেজ টুলস")}</h2>
      </div>

      <div style={styles.tabs}>
        {toolNames.map(([en, bd]) => (
          <button
            key={en}
            onClick={() => changeTool(en)}
            style={{
              ...styles.tab,
              ...(tool === en ? styles.activeTab : {})
            }}
          >
            {text(en, bd)}
          </button>
        ))}
      </div>

      <div style={styles.card}>
        <h3>{text(...toolNames.find(x => x[0] === tool))}</h3>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={chooseImage}
          style={styles.file}
        />

        {tool === "Image Compressor" && (
          <label style={styles.label}>
            {text("Image Quality", "ছবির মান")}
            <strong>{quality}%</strong>
            <input
              type="range"
              min="10"
              max="95"
              value={quality}
              onChange={e => setQuality(Number(e.target.value))}
              style={styles.range}
            />
          </label>
        )}

        {tool === "Image Resizer" && (
          <div style={styles.row}>
            <label style={styles.label}>
              {text("Width (px)", "প্রস্থ (px)")}
              <input type="number" value={width} onChange={e => setWidth(e.target.value)} style={styles.input} />
            </label>
            <label style={styles.label}>
              {text("Height (px)", "উচ্চতা (px)")}
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} style={styles.input} />
            </label>
          </div>
        )}

        {tool === "Image Converter" && (
          <label style={styles.label}>
            {text("Select Format", "ফরম্যাট নির্বাচন করুন")}
            <select value={format} onChange={e => setFormat(e.target.value)} style={styles.input}>
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPG</option>
              <option value="image/webp">WEBP</option>
            </select>
          </label>
        )}

        {tool === "Watermark Maker" && (
          <label style={styles.label}>
            {text("Watermark Text", "ওয়াটারমার্ক লেখা")}
            <input value={watermark} onChange={e => setWatermark(e.target.value)} style={styles.input} />
          </label>
        )}

        {tool === "Image Blur Tool" && (
          <label style={styles.label}>
            {text("Blur Amount", "ব্লারের মাত্রা")}: {blur}
            <input type="range" min="1" max="20" value={blur} onChange={e => setBlur(Number(e.target.value))} style={styles.range} />
          </label>
        )}

        {tool === "Image Cropper" && (
          <div style={styles.row}>
            <label style={styles.label}>
              {text("Crop Width", "কাটার প্রস্থ")}
              <input type="number" value={cropWidth} onChange={e => setCropWidth(e.target.value)} style={styles.input} />
            </label>
            <label style={styles.label}>
              {text("Crop Height", "কাটার উচ্চতা")}
              <input type="number" value={cropHeight} onChange={e => setCropHeight(e.target.value)} style={styles.input} />
            </label>
          </div>
        )}

        {preview && (
          <div style={styles.previewBox}>
            <p>{text("Original Image", "মূল ছবি")}</p>
            <img src={preview} alt="Original" style={styles.preview} />
          </div>
        )}

        <button style={styles.primary} onClick={processImage}>
          {text("Process Image", "ছবি প্রসেস করুন")}
        </button>

        {message && <p style={styles.message}>{message}</p>}

        {result && (
          <div style={styles.previewBox}>
            <p>{text("Processed Image", "প্রসেস করা ছবি")}</p>
            <img src={result} alt="Processed" style={styles.preview} />
            <button style={styles.download} onClick={downloadResult}>
              ⬇ {text("Download Image", "ছবি ডাউনলোড করুন")}
            </button>
          </div>
        )}
      </div>

      <p style={styles.note}>
        🔒 {text("Your image is processed in your browser. It is not uploaded to a server.", "আপনার ছবি ব্রাউজারেই প্রসেস হয়। কোনো সার্ভারে আপলোড করা হয় না।")}
      </p>
    </div>
  );
}

const styles = {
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
    paddingBottom: 12,
    marginBottom: 12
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
  range: {
    width: "100%",
    accentColor: "#0f766e"
  },
  row: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: 12
  },
  previewBox: {
    borderTop: "1px solid #eee",
    paddingTop: 14,
    display: "flex",
    flexDirection: "column",
    gap: 10
  },
  preview: {
    display: "block",
    maxWidth: "100%",
    maxHeight: 350,
    objectFit: "contain",
    borderRadius: 10,
    margin: "auto"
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
    cursor: "pointer"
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
