import QuickCrypto from 'react-native-quick-crypto';

const PASSWORD_SALT = 'cooknote_local_v1_salt';

/**
 * Hashe un mot de passe en SHA-256 via react-native-quick-crypto (JSI C++).
 * Le mot de passe en clair n'est jamais persisté dans MMKV.
 */
export function hashPassword(password: string): string {
  return QuickCrypto.createHash('sha256')
    .update(`${PASSWORD_SALT}:${password}`)
    .digest('hex');
}

export function verifyPassword(password: string, storedHash: string): boolean {
  return hashPassword(password) === storedHash;
}
