import fs from 'fs';
import * as http from 'http';
import * as path from 'path';
import { fileURLToPath } from 'url';

import handler from 'serve-handler';
import { Contract } from 'web3-eth-contract';
import { compileContracts } from './contract/index.js';
import { type ChainNode, launchChainNode } from './launchChainNode.js';

// Hardhat 3 only runs in ESM projects, so this package has no __dirname
const dappDir = path.dirname(fileURLToPath(import.meta.url));

const counterContract: { address: string } | null = null;

let httpServer: http.Server<typeof http.IncomingMessage, typeof http.ServerResponse>;
let chainNode: ChainNode;

export function getCounterContract(): { address: string } | null {
  return counterContract;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function start(): Promise<Contract<any>> {
  await startChainNode();
  try {
    await startTestServer();
    const contract = await deployContract();
    chainNode.signal.throwIfAborted();
    return contract;
  } catch (error) {
    await stop();
    throw error;
  }
}

export async function stop(): Promise<void> {
  if (httpServer) await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  await chainNode?.stop();
}

export async function startChainNode(): Promise<void> {
  console.log('Starting hardhat node...');
  chainNode = await launchChainNode(8545);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function deployContract(): Promise<Contract<any>> {
  console.log('Deploying test contract...');
  const { web3 } = chainNode;
  const compiledContracts = compileContracts();
  const counterContractInfo = compiledContracts['Counter.sol']['Counter'];
  const counterContractDef = new web3.eth.Contract(counterContractInfo.abi);

  // deploy contract
  const accounts = await web3.eth.getAccounts();
  const counterContract = await counterContractDef
    .deploy({ data: counterContractInfo.evm.bytecode.object })
    .send({ from: accounts[0], gas: String(4000000) });
  console.log('Contract deployed at', counterContract.options.address);

  // export contract spec
  const dataJsPath = path.join(dappDir, 'public', 'Counter.js');
  const data = `const ContractInfo = ${JSON.stringify(
    { ...counterContractInfo, ...counterContract.options },
    null,
    2,
  )}`;
  await new Promise((resolve) => {
    fs.writeFile(dataJsPath, data, resolve);
  });
  console.log('path:', dataJsPath);

  return counterContract;
}

async function startTestServer(): Promise<void> {
  console.log('Starting test server...');
  httpServer = http.createServer((request, response) => {
    return handler(request, response, {
      public: path.join(dappDir, 'public'),
      cleanUrls: true,
    });
  });

  await new Promise<void>((resolve) => {
    httpServer.listen(8080, 'localhost', () => {
      console.log('Server running at http://localhost:8080');
      resolve();
    });
  });
}
