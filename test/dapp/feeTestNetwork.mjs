import { fileURLToPath } from 'node:url';
import { createHardhatRuntimeEnvironment } from 'hardhat/hre';
import config from './hardhat.config.js';

export async function startFeeTestNetwork(override) {
  const hre = await createHardhatRuntimeEnvironment(config, {}, fileURLToPath(new URL('.', import.meta.url)));
  const server = await hre.network.createServer({ network: 'chain', override }, '127.0.0.1', 0);
  const { port } = await server.listen();
  return { rpc: `http://127.0.0.1:${port}`, close: () => server.close() };
}
