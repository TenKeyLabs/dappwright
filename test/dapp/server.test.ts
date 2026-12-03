import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer, type AddressInfo } from 'node:net';
import { test } from 'node:test';
import { launchChainNode } from './launchChainNode.js';

test('an occupied RPC port rejects startup before probing the unrelated listener', { timeout: 15000 }, async (t) => {
  const occupied = createServer();
  occupied.listen(0, '127.0.0.1');
  await once(occupied, 'listening');
  t.after(() => occupied.close());
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('probed an occupied port'));

  const port = (occupied.address() as AddressInfo).port;
  await assert.rejects(
    launchChainNode(port).then((chain) => chain.stop()),
    /hardhat node exited/,
  );
  assert.equal(fetch.mock.callCount(), 0);
});

for (const [description, body] of [
  ['plain text', 'OK'],
  ['another chain ID', JSON.stringify({ jsonrpc: '2.0', id: 1, result: '0x1' })],
  ['another request ID', JSON.stringify({ jsonrpc: '2.0', id: 2, result: '0x7a69' })],
]) {
  test(`startup rejects ${description} in the eth_chainId reply`, async (t) => {
    const fetch = t.mock.method(globalThis, 'fetch', () => new Response(body));
    await assert.rejects(launchChainNode(0).then((chain) => chain.stop()));
    assert.equal(fetch.mock.callCount(), 1);
  });
}

test('the deployment provider follows the lifetime of the verified Hardhat node', async (t) => {
  const chain = await launchChainNode(0);
  t.after(chain.stop);
  assert.equal(await chain.web3.eth.getChainId(), 31337n);
  await chain.stop();
  assert.equal(chain.signal.aborted, true);
  await assert.rejects(chain.web3.eth.getChainId(), { name: 'AbortError' });
});
