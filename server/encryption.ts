/**
 * Encryption module for API Keys and Secrets
 * Uses AES-256-GCM for authenticated encryption
 * 
 * Keys are encrypted before storing in the database and decrypted only when needed for API calls.
 * Responses to the frontend always show masked values.
 */
import crypto from "crypto";
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16; // 128-bit IV
const TAG_LENGTH = 16; // 128-bit auth tag
const SALT_LENGTH = 32;

/**
 * Derive a 256-bit encryption key from JWT_SECRET using PBKDF2
 * This ensures we have a proper-length key even if JWT_SECRET is shorter/longer
 */
function getEncryptionKey(): Buffer {
  const secret = process.env.JWT_SECRET || "forest-smart-service-default-key";
  // Use a fixed salt derived from the secret itself for deterministic key derivation
  const salt = crypto.createHash("sha256").update("forest-encryption-salt:" + secret).digest();
  return crypto.pbkdf2Sync(secret, salt, 100000, 32, "sha512");
}

/**
 * Encrypt a plaintext string
 * Returns: base64 encoded string in format: iv:tag:ciphertext
 */
export function encrypt(plaintext: string): string {
  if (!plaintext || plaintext.trim() === "") return "";
  
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(plaintext, "utf8", "base64");
  encrypted += cipher.final("base64");
  
  const tag = cipher.getAuthTag();
  
  // Format: iv:tag:ciphertext (all base64)
  return `${iv.toString("base64")}:${tag.toString("base64")}:${encrypted}`;
}

/**
 * Decrypt an encrypted string
 * Input: base64 encoded string in format: iv:tag:ciphertext
 */
export function decrypt(encryptedText: string): string {
  if (!encryptedText || encryptedText.trim() === "") return "";
  
  // Check if the text is in encrypted format (contains colons for iv:tag:ciphertext)
  const parts = encryptedText.split(":");
  if (parts.length !== 3) {
    // Not encrypted (legacy plain text) - return as-is
    return encryptedText;
  }
  
  try {
    const key = getEncryptionKey();
    const iv = Buffer.from(parts[0], "base64");
    const tag = Buffer.from(parts[1], "base64");
    const ciphertext = parts[2];
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    
    let decrypted = decipher.update(ciphertext, "base64", "utf8");
    decrypted += decipher.final("utf8");
    
    return decrypted;
  } catch (error) {
    // If decryption fails, it might be legacy plain text
    console.warn("[Encryption] Decryption failed, returning as-is:", (error as Error).message);
    return encryptedText;
  }
}

/**
 * Check if a string is already encrypted (in our format)
 */
export function isEncrypted(text: string): boolean {
  if (!text) return false;
  const parts = text.split(":");
  if (parts.length !== 3) return false;
  try {
    // Check if parts are valid base64
    Buffer.from(parts[0], "base64");
    Buffer.from(parts[1], "base64");
    return true;
  } catch {
    return false;
  }
}

/**
 * Mask a secret value for display
 * Shows only the last N characters, replaces the rest with bullets
 * 
 * Examples:
 *   maskSecret("sk-abc123def456") → "••••••••••f456"
 *   maskSecret("short") → "••ort"
 *   maskSecret("ab") → "••"
 *   maskSecret("") → ""
 */
export function maskSecret(value: string, showLast: number = 4): string {
  if (!value || value.trim() === "") return "";
  
  // First decrypt if encrypted
  const plaintext = isEncrypted(value) ? decrypt(value) : value;
  
  if (plaintext.length <= showLast) {
    return "•".repeat(plaintext.length);
  }
  
  const maskedPart = "•".repeat(Math.min(plaintext.length - showLast, 20));
  const visiblePart = plaintext.slice(-showLast);
  return maskedPart + visiblePart;
}

/**
 * Encrypt a value only if it's not already encrypted
 */
export function ensureEncrypted(value: string): string {
  if (!value || value.trim() === "") return "";
  if (isEncrypted(value)) return value;
  return encrypt(value);
}

/**
 * Process an API integration record for safe frontend display
 * Encrypts secrets if not already encrypted, masks values for display
 */
export function maskIntegrationSecrets(integration: {
  apiKey?: string | null;
  apiSecret?: string | null;
  clientId?: string | null;
  clientSecret?: string | null;
  accessToken?: string | null;
  [key: string]: any;
}): typeof integration & {
  apiKeyMasked?: string;
  apiSecretMasked?: string;
  clientIdMasked?: string;
  clientSecretMasked?: string;
  accessTokenMasked?: string;
  hasApiKey?: boolean;
  hasApiSecret?: boolean;
  hasClientId?: boolean;
  hasClientSecret?: boolean;
  hasAccessToken?: boolean;
} {
  return {
    ...integration,
    // Replace actual values with masked versions
    apiKey: undefined,
    apiSecret: undefined,
    clientId: undefined,
    clientSecret: undefined,
    accessToken: undefined,
    // Masked display values
    apiKeyMasked: integration.apiKey ? maskSecret(integration.apiKey) : "",
    apiSecretMasked: integration.apiSecret ? maskSecret(integration.apiSecret) : "",
    clientIdMasked: integration.clientId ? maskSecret(integration.clientId) : "",
    clientSecretMasked: integration.clientSecret ? maskSecret(integration.clientSecret) : "",
    accessTokenMasked: integration.accessToken ? maskSecret(integration.accessToken) : "",
    // Boolean flags for whether values exist
    hasApiKey: !!integration.apiKey && integration.apiKey.trim() !== "",
    hasApiSecret: !!integration.apiSecret && integration.apiSecret.trim() !== "",
    hasClientId: !!integration.clientId && integration.clientId.trim() !== "",
    hasClientSecret: !!integration.clientSecret && integration.clientSecret.trim() !== "",
    hasAccessToken: !!integration.accessToken && integration.accessToken.trim() !== "",
  };
}
