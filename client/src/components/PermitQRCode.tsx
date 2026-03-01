import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface PermitQRCodeProps {
  verificationCode: string;
  size?: number;
  className?: string;
}

/**
 * Generate a QR Code that links to the public verification page.
 * Uses window.location.origin to build the URL dynamically.
 */
export function PermitQRCode({ verificationCode, size = 120, className }: PermitQRCodeProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!verificationCode) return;
    const verifyUrl = `${window.location.origin}/verify-document/${verificationCode}`;
    QRCode.toDataURL(verifyUrl, {
      width: size * 2, // 2x for retina
      margin: 1,
      color: { dark: "#1a5632", light: "#ffffff" },
      errorCorrectionLevel: "H",
    }).then(setDataUrl).catch(console.error);
  }, [verificationCode, size]);

  if (!dataUrl) return null;

  return (
    <div className={className} style={{ textAlign: "center" }}>
      <img
        src={dataUrl}
        alt={`QR Code: ${verificationCode}`}
        width={size}
        height={size}
        style={{ imageRendering: "pixelated" }}
      />
      <div style={{ fontSize: "8px", color: "#6b7280", marginTop: "4px" }}>
        สแกนเพื่อตรวจสอบ
      </div>
    </div>
  );
}

/**
 * Generate QR code data URL for use in HTML string templates (export/print).
 * Returns a promise with the data URL.
 */
export async function generateQRCodeDataUrl(verificationCode: string, baseUrl: string, size = 200): Promise<string> {
  const verifyUrl = `${baseUrl}/verify-document/${verificationCode}`;
  return QRCode.toDataURL(verifyUrl, {
    width: size,
    margin: 1,
    color: { dark: "#1a5632", light: "#ffffff" },
    errorCorrectionLevel: "H",
  });
}
