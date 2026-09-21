import * as Crypto from 'expo-crypto';
import { Role } from '@/context/AuthContext';

/**
 * Autenticação por e-mail/senha (fase demo, sem backend).
 * As senhas NUNCA ficam em texto puro — guardamos apenas o hash SHA-256 (com sal).
 * Em produção isto é substituído por um backend real / Firebase Auth,
 * que faz o hashing no servidor e o fluxo de recuperação por e-mail.
 */
const SALT = 'tw::v1';

export type Credential = {
  email: string;
  name: string;
  initials: string;
  role: Role;
  hash: string;
};

export const SEED_CREDENTIALS: Credential[] = [
  {
    email: 'vinicius.souza@trackwise.app',
    name: 'Vinicius Souza',
    initials: 'VS',
    role: 'admin',
    // hash de uma senha definida pelo cliente (o texto puro não fica no projeto).
    hash: 'a9baff6eb9033069605ecc92209c39096633b9a3db3da632f95953c7c4030c0c',
  },
];

export async function hashPassword(pw: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, SALT + pw);
}

export async function verifyCredentials(email: string, password: string): Promise<Credential | null> {
  const cred = SEED_CREDENTIALS.find((c) => c.email.toLowerCase() === email.trim().toLowerCase());
  if (!cred) return null;
  const h = await hashPassword(password);
  return h === cred.hash ? cred : null;
}
