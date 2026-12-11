import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

export default function QRGenerator({ language = "bn", onBack }) {
  const bn = language === "bn";
  const [value, setValue] = useState("");

  const downloadQR = () => {
    const svg = document.querySelector("#qr-preview svg");
    if (!svg) return;

    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], {
      type: "image/svg+xml;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "smart-tools-qr.svg";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <main style={{
      maxWidth: 700,
      margin: "auto",
      padding: 25
    }}>
      <button onClick={onBack}>← {bn ? "ফিরে যান" : "Back"}</button>

      <h1 style={{ marginTop: 25 }}>QR Generator</h1>

      <p>
        {bn
          ? "লিংক অথবা লেখা দিয়ে QR Code তৈরি করুন।"
          : "Create a QR code from text or a link."}
      </p>

      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={bn ? "এখানে লেখা বা লিংক দিন..." : "Enter text or link..."}
        rows="4"
        style={{
          width: "100%",
          padding: 15,
          marginTop: 20,
          borderRadius: 10,
          border: "1px solid #ccc"
        }}
      />

      {value.trim() && (
        <div style={{ textAlign: "center", marginTop: 25 }}>
          <div id="qr-preview" style={{
            display: "inline-block",
            background: "white",
            padding: 15
          }}>
            <QRCodeSVG
              value={value.trim()}
              size={220}
              level="M"
              includeMargin
            />
          </div>

          <br />

          <button
            onClick={downloadQR}
            style={{
              marginTop: 20,
              padding: "12px 22px",
              background: "#6658e8",
              color: "white",
              border: 0,
              borderRadius: 9
            }}
          >
            {bn ? "QR ডাউনলোড করুন" : "Download QR"}
          </button>
        </div>
      )}

      <p style={{ marginTop: 25, color: "#777", fontSize: 13 }}>
        {bn
          ? "আপনার লেখা কোনো সার্ভারে পাঠানো হয় না।"
          : "Your text is not sent to any server."}
      </p>
    </main>
  );
  }
