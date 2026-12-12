import { useRef, useState } from "react";

const styles = {
  page: { maxWidth: 760, margin: "auto", padding: 16 },
  card: {
    background: "var(--card, #fff)",
    border: "1px solid #ddd",
    borderRadius: 14,
    padding: 16,
    display: "grid",
    gap: 12
  },
  input: {
    width: "100%",
    padding: 11,
    border: "1px solid #ccc",
    borderRadius: 8,
    boxSizing: "border-box"
  },
  button: {
    padding: 12,
    background: "#0f766e",
    color: "white",
    border: 0,
    borderRadius: 8,
    fontWeight: "bold"
  },
  label: { display: "grid", gap: 6 }
};

export default function CardMakerTools({
  language = "bn",
  initialTool = "Photo Card Maker",
  onBack
}) {
  const bn = language === "bn";
  const photoMode = initialTool === "Photo Card Maker";
  const canvasRef = useRef(null);

  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("শুভেচ্ছা রইল");
  const [color, setColor] = useState("#0f766e");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState("");

  const t = (en, bd) => bn ? bd : en;

  function uploadImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setStatus(t("Select an image.", "একটি ছবি নির্বাচন করুন।"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  }

  function createCard() {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = photoMode ? 1200 : 1050;
    canvas.height = photoMode ? 1200 : 600;

    const w = canvas.width;
    const h = canvas.height;

    function finishPhoto() {
      ctx.textAlign = "center";
      ctx.fillStyle = "#172b2b";
      ctx.font = "bold 58px Arial";
      ctx.fillText(name || "Your Name", w / 2, 900);

      ctx.font = "34px Arial";
      ctx.fillText(message, w / 2, 980);

      ctx.fillStyle = color;
      ctx.fillRect(100, 1040, w - 200, 12);

      setStatus(t("Preview ready!", "প্রিভিউ তৈরি হয়েছে!"));
    }

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, photoMode ? 250 : 600);

    if (photoMode) {
      if (image) {
        const img = new Image();

        img.onload = () => {
          const size = 500;
          const scale = Math.max(
            size / img.width,
            size / img.height
          );

          const iw = img.width * scale;
          const ih = img.height * scale;

          ctx.save();
          ctx.beginPath();
          ctx.arc(w / 2, 570, size / 2, 0, Math.PI * 2);
          ctx.clip();

          ctx.drawImage(
            img,
            (w - iw) / 2,
            570 - ih / 2,
            iw,
            ih
          );

          ctx.restore();
          finishPhoto();
        };

        img.src = image;
      } else {
        finishPhoto();
      }

      return;
    }

    ctx.fillStyle = "#fff";
    ctx.textAlign = "left";
    ctx.font = "bold 48px Arial";
    ctx.fillText(name || "Your Name", 65, 150);

    ctx.font = "30px Arial";
    ctx.fillText(title || "Your Designation", 65, 205);

    ctx.fillStyle = color;
    ctx.fillRect(65, 270, 920, 5);

    ctx.fillStyle = "#172b2b";
    ctx.font = "bold 32px Arial";
    ctx.fillText(company || "Company / Business", 65, 340);

    ctx.font = "26px Arial";

    let y = 405;

    [phone, email, website].filter(Boolean).forEach(value => {
      ctx.fillText(value, 65, y);
      y += 48;
    });

    setStatus(t("Preview ready!", "প্রিভিউ তৈরি হয়েছে!"));
  }

  function downloadCard() {
    const canvas = canvasRef.current;

    if (!canvas.width) {
      setStatus(t("Create preview first.", "আগে প্রিভিউ তৈরি করুন।"));
      return;
    }

    const link = document.createElement("a");
    link.download = photoMode
      ? "photo-card.png"
      : "visiting-card.png";

    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div style={styles.page}>
      <button style={styles.button} onClick={onBack}>
        ← {t("Back", "ফিরে যান")}
      </button>

      <h2>
        {photoMode ? "🪪 Photo Card Maker" : "💳 Visiting Card Maker"}
      </h2>

      <div style={styles.card}>
        {photoMode && (
          <label style={styles.label}>
            {t("Upload Photo", "ছবি আপলোড")}
            <input
              style={styles.input}
              type="file"
              accept="image/*"
              onChange={uploadImage}
            />
          </label>
        )}

        <label style={styles.label}>
          {t("Name", "নাম")}
          <input
            style={styles.input}
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </label>

        {photoMode ? (
          <label style={styles.label}>
            {t("Message", "বার্তা")}
            <input
              style={styles.input}
              value={message}
              onChange={e => setMessage(e.target.value)}
            />
          </label>
        ) : (
          <>
            <label style={styles.label}>
              {t("Job Title", "পদবি")}
              <input
                style={styles.input}
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </label>

            <label style={styles.label}>
              {t("Company", "প্রতিষ্ঠান")}
              <input
                style={styles.input}
                value={company}
                onChange={e => setCompany(e.target.value)}
              />
            </label>

            <label style={styles.label}>
              {t("Phone", "ফোন")}
              <input
                style={styles.input}
                value={phone}
                onChange={e => setPhone(e.target.value)}
              />
            </label>

            <label style={styles.label}>
              {t("Email", "ইমেইল")}
              <input
                style={styles.input}
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </label>

            <label style={styles.label}>
              {t("Website", "ওয়েবসাইট")}
              <input
                style={styles.input}
                value={website}
                onChange={e => setWebsite(e.target.value)}
              />
            </label>
          </>
        )}

        <label style={styles.label}>
          {t("Card Color", "কার্ডের রং")}
          <input
            type="color"
            value={color}
            onChange={e => setColor(e.target.value)}
          />
        </label>

        <button style={styles.button} onClick={createCard}>
          {t("Create Preview", "প্রিভিউ তৈরি করুন")}
        </button>

        {status && <p>{status}</p>}

        <canvas
          ref={canvasRef}
          style={{
            width: "100%",
            height: "auto",
            border: "1px solid #ddd"
          }}
        />

        <button
          style={{ ...styles.button, background: "#166534" }}
          onClick={downloadCard}
        >
          ↓ {t("Download PNG", "PNG ডাউনলোড")}
        </button>
      </div>

      <p>
        🔒 {t(
          "Your data stays in your browser.",
          "আপনার তথ্য ব্রাউজারেই থাকে।"
        )}
      </p>
    </div>
  );
}
