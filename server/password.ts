import { createHash, randomBytes, timingSafeEqual } from 'crypto';

// Simple password hashing using SHA-256 with salt
// For production, consider using bcrypt or argon2

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = createHash('sha256')
    .update(password + salt)
    .digest('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  
  const computedHash = createHash('sha256')
    .update(password + salt)
    .digest('hex');
  
  // Use timing-safe comparison to prevent timing attacks
  try {
    return timingSafeEqual(Buffer.from(hash), Buffer.from(computedHash));
  } catch {
    return false;
  }
}

// Validate password strength
export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 6) {
    return { valid: false, message: "Le mot de passe doit contenir au moins 6 caractères" };
  }
  if (password.length > 100) {
    return { valid: false, message: "Le mot de passe est trop long" };
  }
  return { valid: true };
}

// Validate username
export function validateUsername(username: string): { valid: boolean; message?: string } {
  if (username.length < 3) {
    return { valid: false, message: "Le nom d'utilisateur doit contenir au moins 3 caractères" };
  }
  if (username.length > 50) {
    return { valid: false, message: "Le nom d'utilisateur est trop long" };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { valid: false, message: "Le nom d'utilisateur ne peut contenir que des lettres, chiffres et underscores" };
  }
  return { valid: true };
}
