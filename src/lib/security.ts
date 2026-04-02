import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";

const ACCESS_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export async function hashSecret(value: string) {
  return bcrypt.hash(value, 12);
}

export async function verifySecret(value: string, hash: string) {
  return bcrypt.compare(value, hash);
}

export function generateAccessCode(length = 8) {
  let result = "";

  for (let i = 0; i < length; i += 1) {
    const index = randomInt(0, ACCESS_CODE_ALPHABET.length);
    result += ACCESS_CODE_ALPHABET[index];
  }

  return result;
}
