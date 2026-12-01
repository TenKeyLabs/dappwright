import { afterEach, describe, expect, it, vi } from 'vitest';
import { getGithubRelease, type GithubReleaseResponse, isChromeReleaseAsset } from './github';
import { requestText } from './request';

vi.mock('./request', () => ({ requestText: vi.fn() }));

describe('isChromeReleaseAsset', () => {
  it('accepts stable chrome zips', () => {
    expect(isChromeReleaseAsset('metamask-chrome-13.50.0.zip')).toBe(true);
    expect(isChromeReleaseAsset('coinbase-wallet-chrome-3.149.0.zip')).toBe(true);
  });

  it('rejects flask builds in both naming schemes', () => {
    expect(isChromeReleaseAsset('metamask-chrome-13.50.0-flask.0.zip')).toBe(false);
    expect(isChromeReleaseAsset('metamask-flask-chrome-13.17.0-flask.0.zip')).toBe(false);
  });

  it('rejects signatures and other browsers', () => {
    expect(isChromeReleaseAsset('metamask-chrome-13.50.0.zip.sigstore.json')).toBe(false);
    expect(isChromeReleaseAsset('metamask-firefox-13.50.0.zip')).toBe(false);
  });
});

describe('getGithubRelease', () => {
  const url = 'https://api.github.com/repos/owner/wallet/releases';
  const release = (tag: string, name = 'wallet-chrome.zip'): GithubReleaseResponse => ({
    // eslint-disable-next-line @typescript-eslint/naming-convention
    tag_name: tag,
    draft: false,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    assets: [{ name, browser_download_url: `https://example.com/${tag}/${name}` }],
  });

  const json = (data: unknown): Awaited<ReturnType<typeof requestText>> => ({
    status: 200,
    body: JSON.stringify(data),
  });
  afterEach(() => vi.mocked(requestText).mockReset());

  it('looks up an older pin directly, including the v-prefixed tag on a bare-tag miss', async () => {
    vi.mocked(requestText).mockImplementation(async (input) => {
      if (String(input) === `${url}/tags/v3.50.0`) return json(release('v3.50.0'));
      if (String(input) === `${url}/tags/3.50.0`) return { status: 404, body: '' };
      throw new Error('Unexpected release lookup');
    });

    await expect(getGithubRelease(url, '3.50.0')).resolves.toMatchObject({ tag: 'v3.50.0' });
    expect(requestText).toHaveBeenCalledTimes(2);
  });

  it.each(['v13.50.0', '3x50x0'])('rejects an inexact tag %s', async (tag) => {
    vi.mocked(requestText).mockResolvedValue(json(release(tag)));
    await expect(getGithubRelease(url, '3.50.0')).rejects.toThrow('Version 3.50.0 not found');
  });

  it('tries the other tag spelling when the first release has no Chrome build', async () => {
    vi.mocked(requestText)
      .mockResolvedValueOnce(json(release('3.50.0', 'wallet-firefox.zip')))
      .mockResolvedValueOnce(json(release('v3.50.0')));

    await expect(getGithubRelease(url, '3.50.0')).resolves.toMatchObject({ tag: 'v3.50.0' });
  });

  it('keeps the latest published release with a compatible asset', async () => {
    vi.mocked(requestText).mockResolvedValue(
      json([
        { ...release('4.0.0'), draft: true },
        release('3.2.0', 'wallet-firefox.zip'),
        release('3.1.0'),
        release('3.0.0'),
      ]),
    );
    await expect(getGithubRelease(url, 'latest')).resolves.toMatchObject({ tag: '3.1.0' });
  });
});
