import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MetaMaskWallet } from '../wallets/metamask/metamask';
import { DOWNLOAD_STATE_FILES } from './constants';
import { downloadDir } from './file';
import { getGithubRelease } from './github';

vi.mock('./github');

describe('wallet cache paths', () => {
  let tempDir: string;
  let walletDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dappwright-cache-'));
    vi.spyOn(os, 'tmpdir').mockReturnValue(tempDir);
    walletDir = path.join(tempDir, 'dappwright', 'metamask');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('preserves an outside sentinel when a version points to its directory', async () => {
    const outside = path.join(tempDir, 'outside');
    const sentinel = path.join(outside, 'sentinel');
    fs.mkdirSync(outside);
    fs.writeFileSync(sentinel, 'keep');

    for (const version of [outside, path.relative(walletDir, outside)]) {
      await expect(MetaMaskWallet.download({ wallet: 'metamask', version })).rejects.toThrow('Invalid wallet version');
    }

    expect(fs.readFileSync(sentinel, 'utf8')).toBe('keep');
    expect(fs.readdirSync(outside)).toEqual(['sentinel']);
    expect(fs.readdirSync(tempDir)).toEqual(['outside']);
    expect(getGithubRelease).not.toHaveBeenCalled();
  });

  it.each(['../outside', '.', '..', 'a/b', 'a\\b', 'C:\\outside', 'C:outside', '\0'])(
    'rejects invalid path component %j',
    (version) => {
      expect(() => downloadDir('metamask', version)).toThrow('Invalid wallet version');
    },
  );

  it.each([
    ['13.56.0', '13_56_0'],
    ['v13.56.0-rc.1+build.2', 'v13_56_0-rc_1+build_2'],
    ['latest', 'latest'],
  ])('reuses the existing cache directory for %s', async (version, folder) => {
    const cached = path.join(walletDir, folder);
    fs.mkdirSync(cached, { recursive: true });
    fs.writeFileSync(path.join(cached, DOWNLOAD_STATE_FILES.success), '');
    await expect(MetaMaskWallet.download({ wallet: 'metamask', version })).resolves.toBe(cached);
  });

  it.each(['', undefined])('uses the wallet directory for local build version %s', async (version) => {
    await expect(MetaMaskWallet.download({ wallet: 'metamask', version })).resolves.toBe(walletDir);
    expect(fs.readdirSync(tempDir)).toEqual([]);
  });
});
