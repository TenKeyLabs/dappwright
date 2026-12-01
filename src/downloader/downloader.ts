import fs from 'fs';
import path from 'path';

import { OfficialOptions } from '../types';
import { WalletIdOptions } from '../wallets/wallets';
import { DOWNLOAD_CLAIM_SUFFIX, DOWNLOAD_CONFIG, DOWNLOAD_STATE_FILES } from './constants';
import { downloadDir, editExtensionPubKey, extractZip } from './file';
import { alternateVersionTag, downloadGithubRelease, getGithubRelease, type GithubRelease } from './github';
import { printVersion } from './version';

/**
 * Download state file paths for a given directory
 */
interface DownloadStatePaths {
  readonly rootDir: string;
  readonly claimDir: string;
  readonly downloadingFile: string;
  readonly successFile: string;
  readonly errorFile: string;
}

/**
 * Main download function - creates and coordinates wallet extension downloads
 *
 * @param walletId - The wallet identifier
 * @param releasesUrl - GitHub releases URL for the wallet
 * @param recommendedVersion - The recommended version to suggest
 * @returns Function that handles the download process
 */
const createWalletDownloader = (walletId: WalletIdOptions, releasesUrl: string, recommendedVersion: string) => {
  return async (options: OfficialOptions): Promise<string> => {
    const { version = recommendedVersion } = options;
    return downloadWalletExtension(walletId, version, releasesUrl, recommendedVersion);
  };
};

async function downloadWalletExtension(
  walletId: WalletIdOptions,
  tag: string,
  releasesUrl: string,
  recommendedVersion: string,
): Promise<string> {
  // Both wallets publish dotted versions, optionally prefixed with v or followed by a release suffix.
  if (typeof tag !== 'string' || !/^v?\d+(?:\.\d+)+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/.test(tag)) {
    throw new Error(`Expected a pinned ${walletId} version. Omit version to use ${recommendedVersion}.`);
  }

  // Both spellings must finish resolving under the same claim. Only the selected tag
  // owns an installation, and a fallback pin records which installation it uses.
  const claimRoot = downloadDir(walletId, tag.replace(/^v(?=\d)/, ''));
  const paths = createDownloadStatePaths(downloadDir(walletId, tag), claimRoot);
  const alternate = alternateVersionTag(tag);
  const alternatePaths = createDownloadStatePaths(downloadDir(walletId, alternate), claimRoot);
  const legacyDir = downloadDir(walletId, tag, true);
  const aliasFile = path.join(paths.rootDir, '.uses-alternate-tag');
  const cachedInstall = (): string | undefined => {
    if (isDownloadComplete(paths, tag)) return paths.rootDir;
    if (fs.existsSync(aliasFile) && isDownloadComplete(alternatePaths, alternate)) {
      return alternatePaths.rootDir;
    }
    if (isLegacyPinCached(legacyDir, tag)) return legacyDir;
  };

  return withClaim(walletId, paths, cachedInstall, async () => {
    printVersion(walletId, tag, recommendedVersion);
    deleteFileIfExists(alternatePaths.errorFile);
    const release = await getGithubRelease(releasesUrl, tag);
    const target = release.tag === alternate ? alternatePaths : paths;
    if (!isDownloadComplete(target, release.tag)) await performDownload(walletId, release, target);
    if (target !== paths) {
      ensureRootDirExists(paths.rootDir);
      fs.writeFileSync(aliasFile, '');
    }
    return target.rootDir;
  });
}

async function withClaim(
  walletId: WalletIdOptions,
  paths: DownloadStatePaths,
  readCached: () => string | undefined,
  produce: () => Promise<string>,
): Promise<string> {
  while (true) {
    const cached = readCached();
    if (cached !== undefined) return cached;
    if (claimDownload(paths)) {
      const heartbeat = startClaimHeartbeat(paths);
      try {
        return readCached() ?? (await produce());
      } catch (error) {
        handleDownloadError(paths, error);
        throw error;
      } finally {
        clearInterval(heartbeat);
        releaseClaim(paths);
      }
    }
    await waitForClaimHolder(walletId, paths, () => readCached() !== undefined);
  }
}

/**
 * Perform the actual download process
 */
async function performDownload(
  walletId: WalletIdOptions,
  release: GithubRelease,
  paths: DownloadStatePaths,
): Promise<void> {
  prepareRootDir(paths);
  markDownloadStarted(paths);

  try {
    // eslint-disable-next-line no-console
    console.info(`Downloading ${walletId} ${release.tag}...`);

    const zipPath = await downloadGithubRelease(release.filename, release.downloadUrl, paths.claimDir);

    await extractZip(zipPath, paths.rootDir);
    editExtensionPubKey(paths.rootDir);

    markDownloadSuccess(paths, release.tag);
  } finally {
    cleanupDownloadingFlag(paths);
  }
}

/**
 * Create download state paths for a given directory
 */
function createDownloadStatePaths(downloadPath: string, claimRoot: string): DownloadStatePaths {
  return {
    rootDir: downloadPath,
    // Sits beside the download rather than inside it, since preparing the root wipes it
    claimDir: `${claimRoot}${DOWNLOAD_CLAIM_SUFFIX}`,
    downloadingFile: path.join(downloadPath, DOWNLOAD_STATE_FILES.downloading),
    successFile: path.join(downloadPath, DOWNLOAD_STATE_FILES.success),
    errorFile: path.join(downloadPath, DOWNLOAD_STATE_FILES.error),
  };
}

/**
 * Attempt to take ownership of the download.
 *
 * `mkdir` fails when the directory already exists, which makes it an atomic compare-and-set across processes
 */
function claimDownload(paths: DownloadStatePaths): boolean {
  fs.mkdirSync(path.dirname(paths.claimDir), { recursive: true });

  try {
    fs.mkdirSync(paths.claimDir);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    return false;
  }

  // Clear the previous attempt's failure before any waiter can observe it
  deleteFileIfExists(paths.errorFile);
  return true;
}

/**
 * Release ownership of the download
 */
function releaseClaim(paths: DownloadStatePaths): void {
  fs.rmSync(paths.claimDir, { recursive: true, force: true });
}

/**
 * Check whether a claim is currently held
 */
function isClaimHeld(paths: DownloadStatePaths): boolean {
  return fs.existsSync(paths.claimDir);
}

/**
 * Check whether the claim holder has stopped reporting progress (eg. the process was killed)
 */
function isClaimStale(paths: DownloadStatePaths): boolean {
  try {
    return Date.now() - fs.statSync(paths.claimDir).mtimeMs > DOWNLOAD_CONFIG.staleClaimMs;
  } catch {
    // Released while we were looking at it
    return false;
  }
}

/**
 * Touch the claim directory periodically so waiters can tell a slow download from a dead one
 */
function startClaimHeartbeat(paths: DownloadStatePaths): NodeJS.Timeout {
  const heartbeat = setInterval(() => {
    try {
      const now = new Date();
      fs.utimesSync(paths.claimDir, now, now);
    } catch {
      // Claim directory is gone - nothing to keep alive
    }
  }, DOWNLOAD_CONFIG.heartbeatIntervalMs);

  // Don't hold the process open on the heartbeat alone
  heartbeat.unref?.();
  return heartbeat;
}

/**
 * Check if download completed successfully
 */
function isDownloadComplete(paths: DownloadStatePaths, tag: string): boolean {
  try {
    return fs.readFileSync(paths.successFile, 'utf8') === tag;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return false;
  }
}

function isLegacyPinCached(rootDir: string, tag: string): boolean {
  if (!fs.existsSync(path.join(rootDir, DOWNLOAD_STATE_FILES.success))) return false;
  try {
    // Older installs recorded only an empty marker and may have downloaded a suffix match.
    const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.json'), 'utf8'));
    return (manifest.version_name ?? manifest.version) === tag.replace(/^v(?=\d)/, '');
  } catch {
    return false;
  }
}

/**
 * Check if download failed
 */
function hasDownloadError(paths: DownloadStatePaths): boolean {
  return fs.existsSync(paths.errorFile);
}

/**
 * Get error message from failed download
 */
function getErrorMessage(paths: DownloadStatePaths): string | null {
  if (!hasDownloadError(paths)) {
    return null;
  }

  try {
    return fs.readFileSync(paths.errorFile, 'utf-8');
  } catch {
    return 'Unknown error occurred during download';
  }
}

/**
 * Ensure the root directory exists
 */
function ensureRootDirExists(rootDir: string): void {
  if (!fs.existsSync(rootDir)) {
    fs.mkdirSync(rootDir, { recursive: true });
  }
}

/**
 * Mark download as starting
 */
function markDownloadStarted(paths: DownloadStatePaths): void {
  ensureRootDirExists(paths.rootDir);
  fs.writeFileSync(paths.downloadingFile, '');
}

/**
 * Mark download as successful and cleanup temporary files
 */
function markDownloadSuccess(paths: DownloadStatePaths, tag: string): void {
  fs.writeFileSync(paths.successFile, tag);
  deleteFileIfExists(paths.errorFile);
}

/**
 * Mark download as failed with error message
 */
function markDownloadError(paths: DownloadStatePaths, errorMessage: string): void {
  ensureRootDirExists(paths.rootDir);
  fs.writeFileSync(paths.errorFile, errorMessage);
}

/**
 * Clean up the downloading flag file
 */
function cleanupDownloadingFlag(paths: DownloadStatePaths): void {
  deleteFileIfExists(paths.downloadingFile);
}

/**
 * Prepare root directory for download by cleaning and creating it
 */
function prepareRootDir(paths: DownloadStatePaths): void {
  if (fs.existsSync(paths.rootDir)) {
    fs.rmSync(paths.rootDir, { recursive: true, force: true });
  }
  fs.mkdirSync(paths.rootDir, { recursive: true });
}

/**
 * Utility function to safely delete a file if it exists
 */
function deleteFileIfExists(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

/**
 * Utility function for sleeping/waiting
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Wait for the worker holding the claim to finish downloading.
 *
 * Returns once the download succeeded, or once the claim is free again so the caller can take
 * it over - either because the holder released it without succeeding, or because it went stale.
 */
async function waitForClaimHolder(
  walletId: WalletIdOptions,
  paths: DownloadStatePaths,
  isReady: () => boolean,
): Promise<void> {
  const deadline = Date.now() + DOWNLOAD_CONFIG.maxWaitMs;

  while (true) {
    // eslint-disable-next-line no-console
    console.info(`Waiting for another worker to download ${walletId}...`);
    await sleep(DOWNLOAD_CONFIG.pollIntervalMs);

    if (isReady()) return;

    if (hasDownloadError(paths)) {
      const errorMessage = getErrorMessage(paths) || 'Unknown error';
      throw new Error(`Failed to download ${walletId}: ${errorMessage}`);
    }

    // Claim released without a result - fall back to the caller so it can claim the download
    if (!isClaimHeld(paths)) return;

    if (isClaimStale(paths)) {
      // eslint-disable-next-line no-console
      console.info(`Abandoned ${walletId} download detected, taking over...`);
      releaseClaim(paths);
      return;
    }

    if (Date.now() > deadline) {
      throw new Error(
        `Timed out after ${DOWNLOAD_CONFIG.maxWaitMs}ms waiting for another worker to download ${walletId}`,
      );
    }
  }
}

/**
 * Handle download errors by logging and marking the error state
 */
function handleDownloadError(paths: DownloadStatePaths, error: unknown): void {
  const errorMessage = error instanceof Error ? error.message : String(error);
  markDownloadError(paths, errorMessage);
}

export default createWalletDownloader;
