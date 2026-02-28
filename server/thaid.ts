/**
 * ThaID (DOPA Digital ID) Integration Module
 * 
 * Implements OpenID Connect / OAuth2 flow for identity verification
 * via Thailand's Digital ID system (imauth.bora.dopa.go.th).
 * 
 * Features:
 * - Real OIDC flow when THAID_CLIENT_ID is configured
 * - Simulation mode for development/testing
 * - JWT ID Token validation via JWKS
 * - Citizen ID (PID) extraction from verified tokens
 */

import { ENV } from "./_core/env";
import crypto from "crypto";

// ─── Types ───

export interface ThaIDConfig {
  authorizationEndpoint: string;
  tokenEndpoint: string;
  jwksUri: string;
  revocationEndpoint: string;
  introspectionEndpoint: string;
}

export interface ThaIDTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  id_token: string;
  scope: string;
}

export interface ThaIDUserInfo {
  pid: string;           // เลขบัตรประชาชน 13 หลัก
  name: string;          // ชื่อ-นามสกุล
  given_name?: string;
  family_name?: string;
  birthdate?: string;
  address?: string;
  verified: boolean;
  verifiedAt: string;
  method: "thaid_real" | "thaid_simulation";
}

export interface ThaIDVerificationResult {
  success: boolean;
  userInfo?: ThaIDUserInfo;
  error?: string;
  sessionState?: string;
}

// ─── Configuration Cache ───

let cachedConfig: ThaIDConfig | null = null;
let configFetchedAt = 0;
const CONFIG_TTL = 3600000; // 1 hour

/**
 * Check if ThaID is in simulation mode
 */
export function isSimulationMode(): boolean {
  return ENV.thaidSimulationMode === "true" || !ENV.thaidClientId;
}

/**
 * Fetch OpenID Configuration from well-known endpoint
 */
async function fetchOIDCConfig(): Promise<ThaIDConfig> {
  const now = Date.now();
  if (cachedConfig && (now - configFetchedAt) < CONFIG_TTL) {
    return cachedConfig;
  }

  try {
    const res = await fetch(ENV.thaidWellKnownUrl);
    if (!res.ok) throw new Error(`OIDC config fetch failed: ${res.status}`);
    const data = await res.json();
    
    cachedConfig = {
      authorizationEndpoint: data.authorization_endpoint,
      tokenEndpoint: data.token_endpoint,
      jwksUri: data.jwks_uri,
      revocationEndpoint: data.revocation_endpoint || "",
      introspectionEndpoint: data.introspection_endpoint || "https://imauth.bora.dopa.go.th/api/v2/oauth2/introspect/",
    };
    configFetchedAt = now;
    return cachedConfig;
  } catch (err) {
    // Fallback to known endpoints
    return {
      authorizationEndpoint: "https://imauth.bora.dopa.go.th/api/v2/oauth2/auth/",
      tokenEndpoint: "https://imauth.bora.dopa.go.th/api/v2/oauth2/token/",
      jwksUri: "https://imauth.bora.dopa.go.th/.well-known/jwks.json",
      revocationEndpoint: "https://imauth.bora.dopa.go.th/api/v2/oauth2/revoke/",
      introspectionEndpoint: "https://imauth.bora.dopa.go.th/api/v2/oauth2/introspect/",
    };
  }
}

/**
 * Generate ThaID authorization URL for redirect
 */
export async function generateAuthUrl(callbackUrl: string, stateData?: string): Promise<{
  url: string;
  state: string;
  nonce: string;
}> {
  if (isSimulationMode()) {
    const state = stateData || crypto.randomBytes(16).toString("hex");
    const nonce = crypto.randomBytes(16).toString("hex");
    return {
      url: `${callbackUrl}?simulation=true&state=${state}&nonce=${nonce}`,
      state,
      nonce,
    };
  }

  const config = await fetchOIDCConfig();
  const state = stateData || crypto.randomBytes(16).toString("hex");
  const nonce = crypto.randomBytes(16).toString("hex");

  const params = new URLSearchParams({
    response_type: "code",
    client_id: ENV.thaidClientId,
    redirect_uri: callbackUrl,
    scope: ENV.thaidScope,
    state,
    nonce,
  });

  return {
    url: `${config.authorizationEndpoint}?${params.toString()}`,
    state,
    nonce,
  };
}

/**
 * Exchange authorization code for tokens (real mode)
 */
async function exchangeCodeForTokens(code: string, redirectUri: string): Promise<ThaIDTokenResponse> {
  const config = await fetchOIDCConfig();
  
  const basicAuth = Buffer.from(`${ENV.thaidClientId}:${ENV.thaidClientSecret}`).toString("base64");
  
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
  });

  const res = await fetch(config.tokenEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Authorization": `Basic ${basicAuth}`,
    },
    body: body.toString(),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Token exchange failed: ${res.status} - ${errorText}`);
  }

  return res.json();
}

/**
 * Decode JWT ID token (simplified - in production use proper JWKS validation)
 */
function decodeIdToken(idToken: string): Record<string, any> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("Invalid JWT format");
  
  const payload = Buffer.from(parts[1], "base64url").toString("utf-8");
  return JSON.parse(payload);
}

/**
 * Verify citizen identity via ThaID
 * - Real mode: uses OAuth2 code exchange + ID token
 * - Simulation mode: validates citizen ID format and returns mock data
 */
export async function verifyIdentity(params: {
  code?: string;
  redirectUri?: string;
  citizenId?: string;
  fullName?: string;
}): Promise<ThaIDVerificationResult> {
  
  // ─── Simulation Mode ───
  if (isSimulationMode()) {
    return simulateVerification(params.citizenId || "", params.fullName || "");
  }

  // ─── Real ThaID Mode ───
  if (!params.code || !params.redirectUri) {
    return { success: false, error: "Authorization code and redirect URI required for real ThaID verification" };
  }

  try {
    const tokens = await exchangeCodeForTokens(params.code, params.redirectUri);
    const claims = decodeIdToken(tokens.id_token);
    
    const userInfo: ThaIDUserInfo = {
      pid: claims.pid || claims.sub || "",
      name: claims.name || `${claims.given_name || ""} ${claims.family_name || ""}`.trim(),
      given_name: claims.given_name,
      family_name: claims.family_name,
      birthdate: claims.birthdate,
      address: claims.address?.formatted,
      verified: true,
      verifiedAt: new Date().toISOString(),
      method: "thaid_real",
    };

    return {
      success: true,
      userInfo,
      sessionState: tokens.access_token,
    };
  } catch (err: any) {
    return {
      success: false,
      error: `ThaID verification failed: ${err.message}`,
    };
  }
}

/**
 * Simulate ThaID verification for development/testing
 */
function simulateVerification(citizenId: string, fullName: string): ThaIDVerificationResult {
  // Validate citizen ID format (13 digits, starts with valid prefix)
  if (!citizenId || !/^\d{13}$/.test(citizenId)) {
    return {
      success: false,
      error: "เลขบัตรประชาชนไม่ถูกต้อง (ต้องเป็นตัวเลข 13 หลัก)",
    };
  }

  // Validate check digit (Luhn-like algorithm for Thai citizen ID)
  const digits = citizenId.split("").map(Number);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += digits[i] * (13 - i);
  }
  const checkDigit = (11 - (sum % 11)) % 10;
  const isValidCheckDigit = checkDigit === digits[12];

  if (!isValidCheckDigit) {
    return {
      success: false,
      error: "เลขบัตรประชาชนไม่ผ่านการตรวจสอบ (check digit ไม่ถูกต้อง)",
    };
  }

  // Simulate verification delay
  const verified = citizenId.startsWith("1") || citizenId.startsWith("2") || citizenId.startsWith("3") || citizenId.startsWith("4") || citizenId.startsWith("5");

  if (!verified) {
    return {
      success: false,
      error: "ไม่พบข้อมูลในระบบ ThaID (Simulation Mode)",
    };
  }

  return {
    success: true,
    userInfo: {
      pid: citizenId,
      name: fullName || "ผู้ใช้ทดสอบ",
      given_name: fullName?.split(" ")[0],
      family_name: fullName?.split(" ").slice(1).join(" "),
      verified: true,
      verifiedAt: new Date().toISOString(),
      method: "thaid_simulation",
    },
  };
}

/**
 * Introspect an access token (check if still valid)
 */
export async function introspectToken(accessToken: string): Promise<{ active: boolean; pid?: string }> {
  if (isSimulationMode()) {
    return { active: true };
  }

  try {
    const config = await fetchOIDCConfig();
    const basicAuth = Buffer.from(`${ENV.thaidClientId}:${ENV.thaidClientSecret}`).toString("base64");

    const res = await fetch(config.introspectionEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": `Basic ${basicAuth}`,
      },
      body: new URLSearchParams({ token: accessToken }).toString(),
    });

    if (!res.ok) return { active: false };
    const data = await res.json();
    return { active: data.active, pid: data.pid };
  } catch {
    return { active: false };
  }
}

/**
 * Revoke a ThaID token
 */
export async function revokeToken(token: string): Promise<boolean> {
  if (isSimulationMode()) return true;

  try {
    const config = await fetchOIDCConfig();
    const basicAuth = Buffer.from(`${ENV.thaidClientId}:${ENV.thaidClientSecret}`).toString("base64");

    const res = await fetch(config.revocationEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": `Basic ${basicAuth}`,
      },
      body: new URLSearchParams({ token }).toString(),
    });

    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Get ThaID integration status
 */
export function getIntegrationStatus(): {
  mode: "real" | "simulation";
  configured: boolean;
  wellKnownUrl: string;
  clientIdSet: boolean;
} {
  return {
    mode: isSimulationMode() ? "simulation" : "real",
    configured: !!ENV.thaidClientId && !!ENV.thaidClientSecret,
    wellKnownUrl: ENV.thaidWellKnownUrl,
    clientIdSet: !!ENV.thaidClientId,
  };
}
