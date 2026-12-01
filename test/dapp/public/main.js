async function start() {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const showMotionPreference = () => {
    document.querySelector('#motion-preference').textContent = motionPreference.matches ? 'Reduce' : 'No preference';
  };
  showMotionPreference();
  motionPreference.addEventListener('change', showMotionPreference);

  const provider = new ethers.BrowserProvider(window.ethereum, 'any');
  let accounts;

  const accountOutput = document.querySelector('#account');
  const chainIdOutput = document.querySelector('#chain-id');
  const showAccounts = (addresses) => {
    accounts = addresses;
    accountOutput.textContent = addresses[0] ?? 'Not connected';
  };
  const showChainId = (chainId) => {
    chainIdOutput.textContent = BigInt(chainId).toString();
  };
  window.ethereum.on('accountsChanged', showAccounts);
  window.ethereum.on('chainChanged', showChainId);
  const [initialAccounts, initialChainId] = await Promise.all([
    ethereum.request({ method: 'eth_accounts' }),
    ethereum.request({ method: 'eth_chainId' }),
  ]);
  // An event during the initial reads already has the newer value.
  if (!accounts) showAccounts(initialAccounts);
  if (!chainIdOutput.textContent) showChainId(initialChainId);

  const connectButton = document.querySelector('.connect-button');
  connectButton.addEventListener('click', async function () {
    try {
      showAccounts(await ethereum.request({ method: 'eth_requestAccounts' }));
    } catch {
      const connectRejected = document.createElement('div');
      connectRejected.id = 'connect-rejected';
      connectRejected.textContent = 'connect rejected';
      document.body.appendChild(connectRejected);
      return;
    }

    const connected = document.createElement('div');
    connected.id = 'connected';
    connected.textContent = 'connected';
    document.body.appendChild(connected);
  });

  const personalSign = async function (message, signedMessageId = 'signedIn', signedMessage = 'signed in') {
    try {
      showAccounts(await ethereum.request({ method: 'eth_requestAccounts' }));
      const from = accounts[0];
      await ethereum.request({
        method: 'personal_sign',
        params: [message, from],
      });
      const signedIn = document.createElement('div');
      signedIn.id = signedMessageId;
      signedIn.textContent = signedMessage;
      document.body.appendChild(signedIn);
    } catch (err) {
      console.error(err);
    }
  };

  const getSiweMessage = async function ({ origin, account, uri, version, chainId, issuedAt, expirationTime }) {
    return (
      `${origin} wants you to sign in with your Ethereum account:\n` +
      `${account}\n` +
      '\n' +
      '\n' +
      `URI: ${uri}\n` +
      `Version: ${version}\n` +
      `Chain ID: ${chainId}\n` +
      'Nonce: 0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000\n' +
      `Issued At: ${issuedAt}\n` +
      `Expiration Time: ${expirationTime}`
    );
  };

  const signinButton = document.querySelector('.signin-button');
  signinButton.addEventListener('click', async function () {
    const domain = window.location.host;
    const from = accounts[0];
    const message = `${domain} wants you to sign in with your Ethereum account:\n${from}\n\nI accept the MetaMask Terms of Service: https://community.metamask.io/tos\n\nURI: https://${domain}\nVersion: 1\nChain ID: 1\nNonce: 32891757\nIssued At: 2021-09-30T16:25:24.000Z`;
    personalSign(message);
  });

  const signSiweMessage = document.querySelector('.sign-siwe-message');
  signSiweMessage.addEventListener('click', async function () {
    const message = await getSiweMessage({
      origin: window.location.host,
      uri: window.location.href,
      account: accounts[0],
      version: 1,
      chainId: 1,
      nonce: 1,
      issuedAt: new Date().toISOString(),
      expirationTime: new Date().toISOString(),
    });

    personalSign(message, 'siweSigned', 'signed SIWE message');
  });

  const switchToLiveTestNetworkButton = document.querySelector('.switch-network-live-test-button');
  switchToLiveTestNetworkButton.addEventListener('click', async function () {
    const chainId = '0xaa36a7';

    await ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId }],
    });
  });

  const switchToLocalTestNetworkButton = document.querySelector('.switch-network-local-test-button');
  switchToLocalTestNetworkButton.addEventListener('click', async function () {
    const chainId = '0x7A69';

    await ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId }],
    });
  });

  const increaseCounter = async () => {
    const signer = await provider.getSigner(accounts[0]);
    const counterContract = new ethers.Contract(ContractInfo.address, ContractInfo.abi, signer);
    await counterContract.increase();
  };

  const increaseButton = document.querySelector('.increase-button');
  increaseButton.addEventListener('click', async function () {
    await increaseCounter();
    const increase = document.createElement('div');
    increase.id = 'increased';
    increase.textContent = 'increased';
    document.body.appendChild(increase);
  });

  const increaseFeesButton = document.querySelector('.increase-fees-button');
  increaseFeesButton.addEventListener('click', async function () {
    await increaseCounter();
    const increaseFees = document.createElement('div');
    increaseFees.id = 'increasedFees';
    increaseFees.textContent = 'increasedFees';
    document.body.appendChild(increaseFees);
  });

  const signButton = document.querySelector('.sign-button');
  signButton.addEventListener('click', async function () {
    const accounts = await provider.send('eth_requestAccounts', []);
    const signer = await provider.getSigner(accounts[0]);
    await signer.signMessage('TEST');
    const signed = document.createElement('div');
    signed.id = 'signed';
    signed.textContent = 'signed';
    document.body.appendChild(signed);
  });

  const transferButton = document.querySelector('.transfer-button');
  transferButton.addEventListener('click', async function () {
    const accounts = await provider.send('eth_requestAccounts', []);
    try {
      await ethereum.request({
        method: 'eth_sendTransaction',
        params: [{ to: accounts[0], from: accounts[0], value: '10000000000000000' }],
      });
    } catch {
      const transferRejected = document.createElement('div');
      transferRejected.id = 'transfer-rejected';
      transferRejected.textContent = 'transfer rejected';
      document.body.appendChild(transferRejected);
      return;
    }
    const transfer = document.createElement('div');
    transfer.id = 'transferred';
    transfer.textContent = 'transferred';
    document.body.appendChild(transfer);
  });

  const ready = document.createElement('div');
  ready.id = 'ready';
  ready.textContent = 'ready';
  document.body.appendChild(ready);
}

start();
