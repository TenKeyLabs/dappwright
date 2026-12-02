import { EventEmitter } from 'events';
import { ClientRequest, IncomingMessage } from 'http';
import { get } from 'https';
import { Socket } from 'net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getGithubRelease, type GithubReleaseResponse, isChromeReleaseAsset } from './github';
import * as requests from './request';

vi.mock('https', () => ({ get: vi.fn() }));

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
  let request: EventEmitter;
  let lookup: ReturnType<typeof getGithubRelease>;

  beforeEach(() => {
    request = new EventEmitter();
    vi.mocked(get).mockReturnValueOnce(request as ClientRequest);
    lookup = getGithubRelease('https://api.github.com/repos/example/wallet/releases', 'v1.2.0');
  });

  function sendResponse(): IncomingMessage {
    const response = new IncomingMessage(new Socket());
    response.statusCode = 200;
    const [, , onResponse] = vi.mocked(get).mock.lastCall;
    onResponse(response);
    return response;
  }

  it('rejects with the request error when the connection fails', async () => {
    const error = new Error('socket hang up');
    request.emit('error', error);
    await expect(lookup).rejects.toBe(error);
  });

  it('rejects with the response error when reading fails', async () => {
    const response = sendResponse();
    const error = new Error('connection reset');
    response.destroy(error);
    await expect(lookup).rejects.toBe(error);
  });

  it('rejects when the response closes before the body is complete', async () => {
    const response = sendResponse();
    response.push('[');
    response.destroy();
    await expect(lookup).rejects.toMatchObject({ code: 'ERR_STREAM_PREMATURE_CLOSE' });
  });

  it('rejects with a syntax error when the completed body is invalid JSON', async () => {
    const response = sendResponse();
    response.push('<html>Bad Gateway</html>');
    response.push(null);
    await expect(lookup).rejects.toBeInstanceOf(SyntaxError);
  });

  it('resolves the Chrome asset from a complete release response', async () => {
    const response = sendResponse();
    response.push('{"tag_name":"v1.2.0","assets":[');
    response.push('{"name":"chrome.zip","browser_download_url":"https://example.com/chrome.zip"}]}');
    response.push(null);
    await expect(lookup).resolves.toEqual({
      tag: 'v1.2.0',
      filename: 'chrome.zip',
      downloadUrl: 'https://example.com/chrome.zip',
    });
  });
});

describe('exact tag selection', () => {
  const url = 'https://api.github.com/repos/owner/wallet/releases';
  const release = (tag: string, name = 'wallet-chrome.zip'): GithubReleaseResponse => ({
    // eslint-disable-next-line @typescript-eslint/naming-convention
    tag_name: tag,
    draft: false,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    assets: [{ name, browser_download_url: `https://example.com/${tag}/${name}` }],
  });

  const json = (data: unknown): Awaited<ReturnType<typeof requests.requestText>> => ({
    status: 200,
    body: JSON.stringify(data),
  });
  beforeEach(() => {
    vi.spyOn(requests, 'requestText');
  });
  afterEach(() => vi.mocked(requests.requestText).mockRestore());

  it('looks up an older pin directly, including the v-prefixed tag on a bare-tag miss', async () => {
    vi.mocked(requests.requestText).mockImplementation(async (input) => {
      if (String(input) === `${url}/tags/v3.50.0`) return json(release('v3.50.0'));
      if (String(input) === `${url}/tags/3.50.0`) return { status: 404, body: '' };
      throw new Error('Unexpected release lookup');
    });

    await expect(getGithubRelease(url, '3.50.0')).resolves.toMatchObject({ tag: 'v3.50.0' });
    expect(requests.requestText).toHaveBeenCalledTimes(2);
  });

  it.each(['v13.50.0', '3x50x0'])('rejects an inexact tag %s', async (tag) => {
    vi.mocked(requests.requestText).mockResolvedValue(json(release(tag)));
    await expect(getGithubRelease(url, '3.50.0')).rejects.toThrow('Version 3.50.0 not found');
  });

  it('tries the other tag spelling when the first release has no Chrome build', async () => {
    vi.mocked(requests.requestText)
      .mockResolvedValueOnce(json(release('3.50.0', 'wallet-firefox.zip')))
      .mockResolvedValueOnce(json(release('v3.50.0')));

    await expect(getGithubRelease(url, '3.50.0')).resolves.toMatchObject({ tag: 'v3.50.0' });
  });

  it('skips a draft even when its tag matches the pin', async () => {
    vi.mocked(requests.requestText).mockResolvedValue(json({ ...release('3.50.0'), draft: true }));
    await expect(getGithubRelease(url, '3.50.0')).rejects.toThrow('Version 3.50.0 not found');
  });

  it('resolves latest to the first published release with a compatible Chrome zip', async () => {
    vi.mocked(requests.requestText).mockResolvedValue(
      json([
        { ...release('4.0.0'), draft: true },
        release('3.2.0', 'wallet-firefox.zip'),
        release('3.1.0'),
        release('3.0.0'),
      ]),
    );
    await expect(getGithubRelease(url, 'latest')).resolves.toMatchObject({ tag: '3.1.0' });
    expect(requests.requestText).toHaveBeenCalledTimes(1);
    expect(vi.mocked(requests.requestText).mock.calls[0][0].toString()).toBe(`${url}?per_page=100`);
  });

  it('continues to the next page when the newest compatible Chrome ZIP is older', async () => {
    vi.mocked(requests.requestText).mockImplementation(async (input) => {
      if (String(input) === `${url}?per_page=100`) return json(Array(100).fill(release('4.0.0', 'firefox.zip')));
      if (String(input) === `${url}?per_page=100&page=2`) return json([release('3.50.0')]);
      throw new Error('Unexpected release lookup');
    });
    await expect(getGithubRelease(url, 'latest')).resolves.toMatchObject({ tag: '3.50.0' });
    expect(requests.requestText).toHaveBeenCalledTimes(2);
  });
});
