import { createHardhatRuntimeEnvironment } from 'hardhat/hre';
import config from './hardhat.config.js';

// Release the RPC port if the harness is stopped by Playwright.
process.once('disconnect', () => process.exit());

const hre = await createHardhatRuntimeEnvironment(config, {}, import.meta.dirname);
// A wildcard bind can coexist with a listener on 127.0.0.1 on macOS.
const server = await hre.network.createServer('chain', '127.0.0.1', Number(process.argv[2]));
const { address, port } = await server.listen();
process.send(`http://${address}:${port}`);
