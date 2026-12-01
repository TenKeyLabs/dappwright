import { EventEmitter } from 'events';
import { ClientRequest, IncomingMessage } from 'http';
import { get } from 'https';
import { Socket } from 'net';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getGithubRelease, isChromeReleaseAsset } from './github';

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
    lookup = getGithubRelease('https://api.github.com/repos/example/wallet/releases', 'latest');
  });

  function sendResponse(): IncomingMessage {
    const response = new IncomingMessage(new Socket());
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
    response.push('[{"tag_name":"v1","assets":[');
    response.push('{"name":"chrome.zip","browser_download_url":"https://example.com/chrome.zip"}]}]');
    response.push(null);
    await expect(lookup).resolves.toEqual({
      tag: 'v1',
      filename: 'chrome.zip',
      downloadUrl: 'https://example.com/chrome.zip',
    });
  });
});
