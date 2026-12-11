import { useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";

export default function QRScanner({ language = "bn", onBack }) {
  const bn = language === "bn";
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);

  const startScanner = async () => {
    try {
      setError("");
      setResult("");
      setScanning(true);

      const reader = new BrowserQRCodeReader();
      readerRef.current = reader;

      await reader.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (scanResult, scanError) => {
          if (scanResult) {
            setResult(scanResult.getText());
            setScanning(false);
            readerRef.current?.reset();
          }
        }
      );
    } catch (err) {
      setScanning(false);
      setError(
        bn
          ? "ক্যামেরা চালু করা যায়নি। ক্যামেরার অনুমতি দিন।"
          : "Could not start camera. Please allow camera access."
      );
    }
  };

  useEffect(() => {
    return () => {
      readerRef.current?.reset();
    };
  }, []);

  return (
    <main style={{ maxWidth: 700, margin: "auto", padding: 25 }}>
      <button onClick={onBack}>
        ← {bn ? "ফিরে যান" : "Back"}
      </button>

      <h1 style={{ marginTop: 25 }}>QR Scanner</h1>

      <p>
        {bn
          ? "ক্যামেরা দিয়ে QR Code স্ক্যান করুন।"
          : "Scan a QR code using your camera."}
      </p>

      <video
        ref={videoRef}
        style={{
          width: "100%",
          maxWidth: 450,
          borderRadius: 12,
          marginTop: 15
        }}
      />

      <br />

      {!scanning && !result && (
        <button onClick={startScanner}>
          {bn ? "স্ক্যান শুরু করুন" : "Start Scanning"}
        </button>
      )}

      {scanning && (
        <p>{bn ? "স্ক্যান করা হচ্ছে..." : "Scanning..."}</p>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 20 }}>
          <h3>{bn ? "স্ক্যানের ফলাফল" : "Scan Result"}</h3>

          <textarea
            value={result}
            readOnly
            rows={4}
            style={{ width: "100%", padding: 10 }}
          />

          <button
            onClick={() => {
              navigator.clipboard.writeText(result);
            }}
          >
            {bn ? "কপি করুন" : "Copy"}
          </button>

          <button
            onClick={() => {
              setResult("");
              startScanner();
            }}
            style={{ marginLeft: 10 }}
          >
            {bn ? "আবার স্ক্যান করুন" : "Scan Again"}
          </button>
        </div>
      )}

      <p style={{ fontSize: 13, color: "#777", marginTop: 20 }}>
        {bn
          ? "স্ক্যানের জন্য ক্যামেরার অনুমতি প্রয়োজন।"
          : "Camera permission is required for scanning."}
      </p>
    </main>
  );
              }
