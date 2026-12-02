import { createHardhatRuntimeEnvironment } from 'hardhat/hre';
import config from './hardhat.config.js';

export async function withBalanceNetworks(cryptoSymbol, use) {
  const hre = await createHardhatRuntimeEnvironment(config, {}, import.meta.dirname);
  const servers = [];
  const networks = [];
  try {
    for (const { chainId, chainName, isTestnet, name, symbol, accountsBalance } of [
      {
        chainId: 314151,
        chainName: 'Dappwright Crypto',
        isTestnet: false,
        name: '1 DWT',
        symbol: cryptoSymbol,
        accountsBalance: '1250000000000000000',
      },
      {
        chainId: 314152,
        chainName: 'Dappwright Testnet',
        isTestnet: true,
        name: 'Test Coin',
        symbol: 'DWT',
        accountsBalance: '99000000000000000000',
      },
    ]) {
      const server = await hre.network.createServer(
        { network: 'chain', override: { chainId, accounts: { ...config.networks.chain.accounts, accountsBalance } } },
        '127.0.0.1',
      );
      const { port } = await server.listen();
      servers.push(server);
      networks.push({
        chainId: String(chainId),
        chainName,
        isTestnet,
        rpcUrls: [`http://127.0.0.1:${port}`],
        nativeCurrency: { name, symbol, decimals: 18 },
        blockExplorerUrls: [],
        iconUrls: [],
      });
    }
    await use(networks);
  } finally {
    await Promise.all(servers.map((server) => server.close()));
  }
}
