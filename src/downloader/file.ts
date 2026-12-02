import { createHash } from 'crypto';
import fs from 'fs';
import StreamZip from 'node-stream-zip';
import os from 'os';
import path from 'path';
import { WalletIdOptions } from '../wallets/wallets';
import { EXTENSION_PUB_KEY } from './constants';

export const downloadDir = (walletId: WalletIdOptions, version = '', legacy = false): string => {
  const walletDir = path.resolve(os.tmpdir(), 'dappwright', walletId);
  if (version === '') return walletDir;
  if (typeof version !== 'string' || !/^[a-z0-9][a-z0-9._+-]*$/i.test(version)) {
    throw new Error('Invalid wallet version: expected a release tag without path components');
  }
  // Read existing version-like directories using their original spelling. Only numeric
  // tags use that layout for new installs to avoid underscore and filesystem case collisions.
  const readable = legacy || /^v?\d+(?:\.\d+)*$/.test(version);
  const key = readable ? version.replace(/\./g, '_') : `tag-${createHash('sha256').update(version).digest('hex')}`;
  return legacy ? path.join(walletDir, key) : path.join(walletDir, '.releases', key);
};

export const extractZip = async (zipData: string, destination: string): Promise<void> => {
  const zip = new StreamZip.async({ file: zipData });
  try {
    fs.mkdirSync(destination, { recursive: true });
    await zip.extract(null, destination);
  } finally {
    await zip.close();
  }
};

// Set the chrome extension public key
export const editExtensionPubKey = (extensionPath: string): void => {
  const manifestPath = path.resolve(extensionPath, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  manifest.key = EXTENSION_PUB_KEY;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest));
};
