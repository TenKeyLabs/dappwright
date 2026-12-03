import { ChildProcess, fork } from 'node:child_process';
import { once } from 'node:events';
import { HttpProvider, Web3 } from 'web3';
import config from './hardhat.config.js';

const CHAIN_NODE_TIMEOUT_MS = 60000;

export interface ChainNode {
  web3: Web3;
  signal: AbortSignal;
  stop(): Promise<void>;
}

async function stopChainNode(child: ChildProcess): Promise<void> {
  if (child.pid && child.exitCode === null && child.signalCode === null) {
    const exited = once(child, 'exit');
    child.kill();
    await exited;
  }
}

export async function launchChainNode(port: number): Promise<ChainNode> {
  const child = fork(new URL('./chainNode.mjs', import.meta.url), [String(port)], {
    cwd: import.meta.dirname,
    execArgv: [],
  });
  const lifetime = new AbortController();
  child.once('error', (error) => lifetime.abort(error));
  child.once('exit', (code, signal) => {
    const error = new Error(`hardhat node exited with ${signal ?? `code ${code}`}`);
    lifetime.abort(error);
    if (!child.killed) console.error(error.message);
  });

  const signal = AbortSignal.any([lifetime.signal, AbortSignal.timeout(CHAIN_NODE_TIMEOUT_MS)]);
  try {
    // The child sends its bound address only after Hardhat's listen() succeeds.
    const [rpcUrl] = await once(child, 'message', { signal });
    const response = await fetch(rpcUrl, {
      method: 'POST',
      // eslint-disable-next-line @typescript-eslint/naming-convention
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_chainId', params: [] }),
      redirect: 'error',
      signal,
    });
    if (!response.ok) throw new Error(`hardhat eth_chainId returned HTTP ${response.status}`);
    const reply = await response.json();
    const expected = `0x${config.networks.chain.chainId.toString(16)}`;
    if (reply?.jsonrpc !== '2.0' || reply.id !== 1 || 'error' in reply || reply.result !== expected) {
      throw new Error(`expected hardhat eth_chainId to return ${expected}`);
    }
    signal.throwIfAborted();
    // Cancel deployment RPCs as soon as the process that owns this endpoint exits.
    const provider = new HttpProvider(rpcUrl, { providerOptions: { signal: lifetime.signal, redirect: 'error' } });
    return { web3: new Web3(provider), signal: lifetime.signal, stop: () => stopChainNode(child) };
  } catch (error) {
    const reason = signal.aborted ? signal.reason : error;
    await stopChainNode(child);
    throw reason;
  }
}
