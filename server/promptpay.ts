/**
 * PromptPay QR Code Payload Generator
 * Generates EMVCo QR Code payload for Thai PromptPay payments
 * Based on BOT (Bank of Thailand) PromptPay specification
 */

function formatTLV(tag: string, value: string): string {
  const length = value.length.toString().padStart(2, "0");
  return `${tag}${length}${value}`;
}

function formatAmount(amount: number): string {
  return amount.toFixed(2);
}

function crc16(data: string): string {
  let crc = 0xFFFF;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Generate PromptPay QR Code payload string
 * @param taxId - 13-digit tax ID (for organizations) or phone number
 * @param amount - Payment amount in THB
 * @returns EMVCo-compliant QR payload string
 */
export function generatePromptPayPayload(taxId: string, amount: number): string {
  // Payload Format Indicator
  const tag00 = formatTLV("00", "01");
  // Point of Initiation (12 = dynamic QR with amount)
  const tag01 = formatTLV("01", amount > 0 ? "12" : "11");

  // Merchant Account Information (tag 29 for PromptPay)
  const aid = formatTLV("00", "A000000677010112"); // PromptPay AID
  let accountRef: string;
  if (taxId.length === 13) {
    // Tax ID format
    accountRef = formatTLV("02", taxId);
  } else if (taxId.length === 10) {
    // Phone number format (add 66 prefix, remove leading 0)
    accountRef = formatTLV("01", "0066" + taxId.substring(1));
  } else {
    accountRef = formatTLV("02", taxId);
  }
  const tag29 = formatTLV("29", aid + accountRef);

  // Country Code
  const tag58 = formatTLV("58", "TH");
  // Transaction Currency (764 = THB)
  const tag53 = formatTLV("53", "764");
  // Transaction Amount
  const tag54 = amount > 0 ? formatTLV("54", formatAmount(amount)) : "";

  // Assemble payload without CRC
  const payload = tag00 + tag01 + tag29 + tag53 + tag54 + tag58;
  // Add CRC placeholder
  const payloadWithCrcTag = payload + "6304";
  // Calculate CRC
  const checksum = crc16(payloadWithCrcTag);

  return payloadWithCrcTag + checksum;
}
