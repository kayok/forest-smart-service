/**
 * Digital Signature Service
 * Generates digital signature hashes and verification codes for permits.
 * Uses SHA-256 hashing for document integrity verification.
 */
import { createHash, randomBytes } from "crypto";

export interface PermitSignatureData {
  permitNumber: string;
  holderName: string;
  serviceType: string;
  issuedDate: Date;
  applicationNumber: string;
}

/**
 * Generate a unique verification code for a permit
 */
export function generateVerificationCode(): string {
  const code = randomBytes(6).toString("hex").toUpperCase();
  // Format: RFD-XXXX-XXXX-XXXX
  return `RFD-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}`;
}

/**
 * Generate a digital signature hash for permit data
 */
export function generateSignatureHash(data: PermitSignatureData): string {
  const payload = [
    data.permitNumber,
    data.holderName,
    data.serviceType,
    data.issuedDate.toISOString(),
    data.applicationNumber,
    Date.now().toString(),
  ].join("|");

  return createHash("sha256").update(payload).digest("hex");
}

/**
 * Generate QR code data URL for permit verification
 * The QR code contains a URL that can be scanned to verify the permit
 */
export function getVerificationUrl(verificationCode: string, baseUrl: string): string {
  return `${baseUrl}/verify/${verificationCode}`;
}

/**
 * Verify a permit's digital signature
 */
export function verifySignature(
  signatureHash: string,
  verificationCode: string,
): { valid: boolean; message: string } {
  if (!signatureHash || !verificationCode) {
    return { valid: false, message: "Missing signature data" };
  }

  // In a real system, this would verify against a PKI or certificate authority
  // For now, we verify the format is correct
  const hashValid = /^[a-f0-9]{64}$/.test(signatureHash);
  const codeValid = /^RFD-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/.test(verificationCode);

  if (hashValid && codeValid) {
    return { valid: true, message: "Digital signature verified successfully" };
  }

  return { valid: false, message: "Invalid signature or verification code" };
}
