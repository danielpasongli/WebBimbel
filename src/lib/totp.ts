import * as OTPAuth from "otpauth";
import { BRAND } from "./utils";

export function newTotpSecret() {
  return new OTPAuth.Secret({ size: 20 }).base32;
}

export function totpUri(secret: string, email: string) {
  return new OTPAuth.TOTP({ issuer: BRAND.short, label: email, secret: OTPAuth.Secret.fromBase32(secret), digits: 6, period: 30 }).toString();
}

export function verifyTotp(secret: string, code: string) {
  const totp = new OTPAuth.TOTP({ secret: OTPAuth.Secret.fromBase32(secret), digits: 6, period: 30 });
  return totp.validate({ token: code.replace(/\s/g, ""), window: 1 }) !== null;
}
