import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  BrowserQRCodeReader,
  BrowserMultiFormatReader
} from "@zxing/browser";
import JsBarcode from "jsbarcode";

const box = {
  padding: 16,
  maxWidth: 480,
  margin: "auto",
  fontFamily: "Arial, sans-serif"
};

const inputStyle = {
  width: "100%",
  padding: 12,
  margin: "8px 0 14px",
  border: "1px solid #ccc",
  borderRadius: 8,
  boxSizing: "border-box"
};

const buttonStyle = {
  padding: "11px 16px",
  border: 0,
  borderRadius: 8,
  background: "#0f766e",
  color: "white",
  cursor: "pointer",
  margin: "5px 5px 5px 0"
};

function base64(bytes) {
  return btoa(String.fromCharCode(...bytes));
}

function fromBase64(value) {
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}

async function encryptText(text, password) {
  if (!crypto.subtle) {
    throw new Error("নিরাপদ HTTPS সংযোগ প্রয়োজন।");
  }

  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 120000,
      hash: "SHA-256"
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(text)
  );

  return "STSEC1:" + JSON.stringify({
    v: 1,
    s: base64(salt),
    i: base64(iv),
    d: base64(new Uint8Array(encrypted))
  });
}

async function decryptText(payload, password) {
  if (!crypto.subtle) {
    throw new Error("নিরাপদ HTTPS সংযোগ প্রয়োজন।");
  }

  const data = JSON.parse(payload.replace("STSEC1:", ""));

  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: fromBase64(data.s),
      iterations: 120000,
      hash: "SHA-256"
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(data.i) },
    key,
    fromBase64(data.d)
  );

  return new TextDecoder().decode(decrypted);
}

function DownloadSVG({ selector, filename }) {
  const download = () => {
    const svg = document.querySelector(selector);
    if (!svg) return;

    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], {
      type: "image/svg+xml;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <button style={buttonStyle} onClick={download}>
      Download SVG
    </button>
  );
}

/* 1. Secure QR Generator */

export function SecureQRGenerator({ language = "bn" }) {
  const [text, setText] = useState("");
  const [password, setPassword] = useState("");
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");

  const generate = async () => {
    setError("");
    setQr("");

    if (!text.trim() || password.length < 4) {
      setError("লেখা দিন এবং কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড দিন।");
      return;
    }

    try {
      const result = await encryptText(text, password);

      if (result.length > 1800) {
        setError("লেখাটি অনেক বড়। ছোট লেখা ব্যবহার করুন।");
        return;
      }

      setQr(result);
    } catch {
      setError("QR তৈরি করা যায়নি। আবার চেষ্টা করুন।");
    }
  };

  return (
    <div style={box}>
      <h2>🔐 Secure QR Generator</h2>
      <p>পাসওয়ার্ড দিয়ে সুরক্ষিত QR তৈরি করুন।</p>

      <textarea
        style={inputStyle}
        rows="4"
        placeholder="আপনার লেখা লিখুন"
        value={text}
        onChange={e => setText(e.target.value)}
      />

      <input
        style={inputStyle}
        type="password"
        placeholder="Password (কমপক্ষে ৪ অক্ষর)"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      <button style={buttonStyle} onClick={generate}>
        Generate Secure QR
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {qr && (
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <div id="secure-qr-preview">
            <QRCodeSVG value={qr} size={230} level="M" />
          </div>
          <p>পাসওয়ার্ডটি QR গ্রহণকারীকে আলাদাভাবে জানাতে হবে।</p>
          <DownloadSVG
            selector="#secure-qr-preview svg"
            filename="secure-qr.svg"
          />
        </div>
      )}
    </div>
  );
}

/* Scanner Component */

function Scanner({ secure = false, qrOnly = false }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);

  const [result, setResult] = useState("");
  const [password, setPassword] = useState("");
  const [decoded, setDecoded] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);

  const startScan = async () => {
    setResult("");
    setDecoded("");
    setError("");
    setScanning(true);

    try {
      const reader = qrOnly
        ? new BrowserQRCodeReader()
        : new BrowserMultiFormatReader();

      const controls = await reader.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (scanResult) => {
          if (scanResult) {
            setResult(scanResult.getText());
            controlsRef.current?.stop();
            setScanning(false);
          }
        }
      );

      controlsRef.current = controls;
    } catch {
      setError("ক্যামেরা চালু করা যায়নি। Camera permission দিন।");
      setScanning(false);
    }
  };

  useEffect(() => {
    return () => controlsRef.current?.stop();
  }, []);

  const decrypt = async () => {
    try {
      const value = await decryptText(result, password);
      setDecoded(value);
      setError("");
    } catch {
      setError("পাসওয়ার্ড ভুল অথবা QR কোডটি সঠিক নয়।");
    }
  };

  const copy = async value => {
    try {
      await navigator.clipboard.writeText(value);
      alert("কপি হয়েছে!");
    } catch {
      alert("কপি করা যায়নি।");
    }
  };

  return (
    <div style={box}>
      <h2>{secure ? "🛡️ Secure QR Scanner" : "📦 Barcode Scanner"}</h2>

      <video
        ref={videoRef}
        style={{
          width: "100%",
          borderRadius: 10,
          background: "#111",
          marginTop: 12
        }}
        muted
        playsInline
      />

      <button
        style={buttonStyle}
        onClick={startScan}
        disabled={scanning}
      >
        {scanning ? "Scanning..." : "Start Scanner"}
      </button>

      {scanning && (
        <button
          style={{ ...buttonStyle, background: "#555" }}
          onClick={() => {
            controlsRef.current?.stop();
            setScanning(false);
          }}
        >
          Stop
        </button>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <div>
          <h3>Scan Result</h3>

          {secure && result.startsWith("STSEC1:") ? (
            <>
              <p>এই QR কোডটি পাসওয়ার্ড দিয়ে সুরক্ষিত।</p>

              <input
                style={inputStyle}
                type="password"
                placeholder="QR Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

              <button style={buttonStyle} onClick={decrypt}>
                Unlock QR
              </button>

              {decoded && (
                <>
                  <p>{decoded}</p>
                  <button
                    style={buttonStyle}
                    onClick={() => copy(decoded)}
                  >
                    Copy Text
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <p style={{ wordBreak: "break-all" }}>{result}</p>
              <button
                style={buttonStyle}
                onClick={() => copy(result)}
              >
                Copy Result
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* 2. Secure QR Scanner */

export function SecureQRScanner() {
  return <Scanner secure qrOnly />;
}

/* 3. QR Design Maker */

export function QRDesignMaker() {
  const [text, setText] = useState("https://example.com");
  const [foreground, setForeground] = useState("#000000");
  const [background, setBackground] = useState("#ffffff");
  const [size, setSize] = useState(230);

  return (
    <div style={box}>
      <h2>🎨 QR Design Maker</h2>
      <p>নিজের পছন্দমতো QR ডিজাইন করুন।</p>

      <input
        style={inputStyle}
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Text or Website URL"
      />

      <label>QR Color</label>
      <input
        style={inputStyle}
        type="color"
        value={foreground}
        onChange={e => setForeground(e.target.value)}
      />

      <label>Background Color</label>
      <input
        style={inputStyle}
        type="color"
        value={background}
        onChange={e => setBackground(e.target.value)}
      />

      <label>QR Size: {size}px</label>
      <input
        style={inputStyle}
        type="range"
        min="150"
        max="350"
        value={size}
        onChange={e => setSize(Number(e.target.value))}
      />

      <div
        id="design-qr-preview"
        style={{
          textAlign: "center",
          background: "#f3f4f6",
          padding: 20,
          borderRadius: 10
        }}
      >
        {text.trim() && (
          <QRCodeSVG
            value={text}
            size={size}
            fgColor={foreground}
            bgColor={background}
            level="H"
          />
        )}
      </div>

      <DownloadSVG
        selector="#design-qr-preview svg"
        filename="designed-qr.svg"
      />
    </div>
  );
}

/* 4. Barcode Generator */

export function BarcodeGenerator() {
  const svgRef = useRef(null);
  const [text, setText] = useState("123456789");
  const [format, setFormat] = useState("CODE128");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!text.trim() || !svgRef.current) return;

    try {
      JsBarcode(svgRef.current, text, {
        format,
        width: 2,
        height: 90,
        displayValue: true,
        margin: 12
      });

      setError("");
    } catch {
      svgRef.current.innerHTML = "";
      setError("এই লেখার জন্য নির্বাচিত Barcode Format সঠিক নয়।");
    }
  }, [text, format]);

  return (
    <div style={box}>
      <h2>▥ Barcode Generator</h2>

      <input
        style={inputStyle}
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Enter text or numbers"
      />

      <select
        style={inputStyle}
        value={format}
        onChange={e => setFormat(e.target.value)}
      >
        <option value="CODE128">CODE 128</option>
        <option value="CODE39">CODE 39</option>
        <option value="EAN13">EAN 13</option>
        <option value="UPC">UPC</option>
      </select>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div
        id="barcode-preview"
        style={{
          background: "white",
          padding: 15,
          overflowX: "auto",
          textAlign: "center"
        }}
      >
        <svg ref={svgRef} />
      </div>

      <DownloadSVG
        selector="#barcode-preview svg"
        filename="barcode.svg"
      />
    </div>
  );
}

/* 5. Barcode Scanner */

export function BarcodeScanner() {
  return <Scanner />;
}
