import fs from 'fs';
import path from 'path';
import { pipeline as pipelineCallback } from 'stream';
import { promisify } from 'util';
import { request, requestText } from './request';

const pipeline = promisify(pipelineCallback);

export type GithubRelease = { downloadUrl: string; filename: string; tag: string };

/* eslint-disable @typescript-eslint/naming-convention */
export type GithubReleaseResponse = {
  tag_name: string;
  assets: { name: string; browser_download_url: string }[];
  draft: boolean;
};
/* eslint-enable @typescript-eslint/naming-convention */

// Releases can ship a Flask (developer) build and signature files alongside the stable
// Chrome zip, and their names also contain "chrome" (e.g. metamask-chrome-13.50.0-flask.0.zip),
// so only a plain Chrome zip is accepted.
export const isChromeReleaseAsset = (name: string): boolean =>
  name.includes('chrome') && name.endsWith('.zip') && !name.includes('flask');

export function alternateVersionTag(tag: string): string | undefined {
  if (/^\d/.test(tag)) return `v${tag}`;
  if (/^v\d/.test(tag)) return tag.slice(1);
}

export async function getGithubRelease(releasesUrl: string, version: string): Promise<GithubRelease> {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  const headers: Record<string, string> = { 'user-agent': 'dappwright' };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  // MetaMask tags versions with a leading v, while Coinbase uses the bare version.
  const tags = version === 'latest' ? [null] : [version];
  const alternate = alternateVersionTag(version);
  if (alternate) tags.push(alternate);
  for (const tag of tags) {
    const url = new URL(releasesUrl);
    const perPage = 100;
    if (tag === null) url.searchParams.set('per_page', String(perPage));
    else url.pathname += `/tags/${encodeURIComponent(tag)}`;

    for (let page = 1; ; page++) {
      const { status, body } = await requestText(url, headers);
      if (tag !== null && status === 404) break;
      if (status !== 200) {
        throw new Error(`GitHub release lookup failed for ${url} (HTTP ${status}): ${body}`);
      }
      const data: GithubReleaseResponse | GithubReleaseResponse[] = JSON.parse(body);
      for (const release of Array.isArray(data) ? data : [data]) {
        if (release.draft || !release.tag_name || (tag !== null && release.tag_name !== tag)) continue;
        const asset = release.assets.find(({ name }) => isChromeReleaseAsset(name));
        if (asset) return { downloadUrl: asset.browser_download_url, filename: asset.name, tag: release.tag_name };
      }
      if (tag !== null || !Array.isArray(data) || data.length < perPage) break;
      url.searchParams.set('page', String(page + 1));
    }
  }
  throw new Error(`Version ${version} not found!`);
}

export const downloadGithubRelease = async (name: string, url: string, location: string): Promise<string> => {
  if (!fs.existsSync(location)) {
    fs.mkdirSync(location, { recursive: true });
  }

  const fileLocation = path.join(location, name);
  const stream = await request(url);

  // pipeline settles once the bytes have been flushed and the file is closed. Finishing any
  // earlier - on the response's 'end', which only means the last chunk left the socket - hands
  // back a file still short of its tail, and unzipping it fails with "Bad archive".
  await pipeline(stream, fs.createWriteStream(fileLocation));

  return fileLocation;
};
