import { hash as bcryptHash, compare as bcryptCompare } from "bcryptjs";

/**
 * Password hashing helpers. Uses bcrypt with a cost factor of 12.
 */
export async function hashPassword(plain: string): Promise<string> {
  return bcryptHash(plain, 12);
}

export async function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcryptCompare(plain, hash);
}
