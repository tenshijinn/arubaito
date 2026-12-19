// ─────────────────────────────────────────────────────────────────────────────
// SOURCES — every board below was verified live on 2026-12-17.
// Add a company: find its careers page, note the ATS (Greenhouse / Lever / Ashby)
// and the slug in the URL, then run `npm run discover -- <slug>` to confirm.
//
// Fields
//   domain    website, used to fetch the logo (social/logos.py)
//   ats/slug  where the jobs come from
//   hq        ISO country used to pin "Remote" roles (null = drop to Remote bucket)
//   sector    defi (on-chain: protocols, chains, DAOs, self-custody) | cefi (exchanges, custodians,
//             regulated issuers, ramps) | tradfi (banks, brokers, trading firms, payments incumbents)
//   type      cex | defi | chain | dao | infra | wallet | stablecoin | security | marketplace | trading
//   cg        CoinGecko id  → price / market cap / 24h
//   llama     DefiLlama slug → TVL (DeFi) or tracked reserves (CEX = proof of reserves)
//   chain     key into quantum.js → post-quantum status
//   stables   DefiLlama stablecoin ids → circulating supply (backing for issuers)
//   chainRole 'own' (they run the chain) | 'builds-on' (depends on it)
// ─────────────────────────────────────────────────────────────────────────────

export const COMPANIES = [
  // Exchanges / brokers
  { name: 'Coinbase', sector: 'cefi', domain: 'coinbase.com', ats: 'greenhouse', slug: 'coinbase', hq: 'US', type: 'cex', llama: 'coinbase', chain: 'base', chainRole: 'own' },
  { name: 'Kraken', sector: 'cefi', domain: 'kraken.com', ats: 'ashby', slug: 'kraken.com', hq: 'US', type: 'cex', llama: 'kraken' },
  { name: 'Binance', sector: 'cefi', domain: 'binance.com', ats: 'greenhouse', slug: 'binance', hq: null, type: 'cex', cg: 'binancecoin', llama: 'binance-cex', chain: 'bnb', chainRole: 'own' },
  { name: 'OKX', sector: 'cefi', domain: 'okx.com', ats: 'greenhouse', slug: 'okx', hq: 'SG', type: 'cex', cg: 'okb', llama: 'okx' },
  { name: 'Bybit', sector: 'cefi', domain: 'bybit.com', ats: 'greenhouse', slug: 'bybit', hq: 'AE', type: 'cex', llama: 'bybit' },
  { name: 'Crypto.com', sector: 'cefi', domain: 'crypto.com', ats: 'lever', slug: 'crypto', hq: 'SG', type: 'cex', cg: 'crypto-com-chain', llama: 'crypto-com', chain: 'cronos', chainRole: 'own' },
  { name: 'Gemini', sector: 'cefi', domain: 'gemini.com', ats: 'greenhouse', slug: 'gemini', hq: 'US', type: 'cex', llama: 'gemini' },
  { name: 'Gate', sector: 'cefi', domain: 'gate.com', ats: 'lever', slug: 'gate', hq: null, type: 'cex', cg: 'gatechain-token', llama: 'gate' },
  { name: 'Bitpanda', sector: 'cefi', domain: 'bitpanda.com', ats: 'greenhouse', slug: 'bitpanda', hq: 'AT', type: 'cex' },
  { name: 'Blockchain.com', sector: 'cefi', domain: 'blockchain.com', ats: 'greenhouse', slug: 'blockchain', hq: 'GB', type: 'cex' },
  { name: 'MoonPay', sector: 'cefi', domain: 'moonpay.com', ats: 'lever', slug: 'moonpay', hq: 'US', type: 'infra' },

  // Chains / L2s
  { name: 'Ripple', sector: 'cefi', domain: 'ripple.com', ats: 'greenhouse', slug: 'ripple', hq: 'US', type: 'chain', cg: 'ripple', stables: [250], chain: 'xrpl', chainRole: 'own' },
  { name: 'Stellar Development Foundation', sector: 'defi', domain: 'stellar.org', ats: 'ashby', slug: 'stellar', hq: 'US', type: 'chain', cg: 'stellar', chain: 'stellar', chainRole: 'own' },
  { name: 'Aptos Labs', sector: 'defi', domain: 'aptoslabs.com', ats: 'greenhouse', slug: 'aptoslabs', hq: 'US', type: 'chain', cg: 'aptos', chain: 'aptos', chainRole: 'own' },
  { name: 'Mysten Labs (Sui)', sector: 'defi', domain: 'mystenlabs.com', ats: 'ashby', slug: 'mystenlabs', hq: 'US', type: 'chain', cg: 'sui', chain: 'sui', chainRole: 'own' },
  { name: 'Offchain Labs (Arbitrum)', sector: 'defi', domain: 'offchainlabs.com', ats: 'lever', slug: 'offchainlabs', hq: 'US', type: 'chain', cg: 'arbitrum', chain: 'arbitrum', chainRole: 'own' },
  { name: 'Arbitrum Foundation', sector: 'defi', domain: 'arbitrum.foundation', ats: 'lever', slug: 'arbitrumfoundation', hq: 'KY', type: 'dao', cg: 'arbitrum', chain: 'arbitrum', chainRole: 'own' },
  { name: 'OP Labs (Optimism)', sector: 'defi', domain: 'optimism.io', ats: 'ashby', slug: 'oplabs', hq: 'US', type: 'chain', cg: 'optimism', chain: 'optimism', chainRole: 'own' },
  { name: 'Starknet Foundation', sector: 'defi', domain: 'starknet.io', ats: 'ashby', slug: 'starknetfoundation', hq: null, type: 'dao', chain: 'starknet', chainRole: 'own' },
  { name: 'Polygon Labs', sector: 'defi', domain: 'polygon.technology', ats: 'ashby', slug: 'polygon-labs', hq: 'US', type: 'chain', cg: 'polygon-ecosystem-token', chain: 'polygon', chainRole: 'own' },
  { name: 'Ava Labs', sector: 'defi', domain: 'avalabs.org', ats: 'ashby', slug: 'ava-labs', hq: 'US', type: 'chain', cg: 'avalanche-2', chain: 'avalanche', chainRole: 'own' },
  { name: 'Morpho', sector: 'defi', domain: 'morpho.org', ats: 'ashby', slug: 'morpho', hq: 'FR', type: 'defi', cg: 'morpho', llama: 'morpho-blue', chain: 'ethereum', chainRole: 'builds-on' },
  { name: 'Consensys', sector: 'defi', domain: 'consensys.io', ats: 'greenhouse', slug: 'consensys', hq: 'US', type: 'infra', chain: 'ethereum', chainRole: 'builds-on' },

  // DeFi / protocols
  { name: 'Uniswap Labs', sector: 'defi', domain: 'uniswap.org', ats: 'ashby', slug: 'uniswap', hq: 'US', type: 'defi', cg: 'uniswap', llama: 'uniswap-v3', chain: 'ethereum', chainRole: 'builds-on' },
  { name: 'Ethena', sector: 'defi', domain: 'ethena.fi', ats: 'lever', slug: 'ethena', hq: null, type: 'stablecoin', cg: 'ethena', stables: [146], chain: 'ethereum', chainRole: 'builds-on' },
  { name: 'Jito', sector: 'defi', domain: 'jito.network', ats: 'lever', slug: 'jito', hq: 'US', type: 'defi', cg: 'jito-governance-token', llama: 'jito-liquid-staking', chain: 'solana', chainRole: 'builds-on' },
  { name: 'LayerZero Labs', sector: 'defi', domain: 'layerzero.network', ats: 'ashby', slug: 'layerzerolabs', hq: 'CA', type: 'infra', cg: 'layerzero', llama: 'layerzero-v2' },
  { name: 'Paxos', sector: 'cefi', domain: 'paxos.com', ats: 'ashby', slug: 'paxos', hq: 'US', type: 'stablecoin', stables: [286, 120, 11], chain: 'ethereum', chainRole: 'builds-on' },

  // Wallets / consumer
  { name: 'Phantom', sector: 'defi', domain: 'phantom.com', ats: 'ashby', slug: 'phantom', hq: 'US', type: 'wallet', llama: 'phantom-sol', chain: 'solana', chainRole: 'builds-on' },
  { name: 'Ledger', sector: 'defi', domain: 'ledger.com', ats: 'ashby', slug: 'ledger', hq: 'FR', type: 'wallet' },
  { name: 'Magic Eden', sector: 'defi', domain: 'magiceden.io', ats: 'ashby', slug: 'magiceden', hq: 'US', type: 'marketplace', cg: 'magic-eden', chain: 'solana', chainRole: 'builds-on' },
  { name: 'OpenSea', sector: 'defi', domain: 'opensea.io', ats: 'ashby', slug: 'opensea', hq: 'US', type: 'marketplace', chain: 'ethereum', chainRole: 'builds-on' },

  // Infra / custody / data / security
  { name: 'Helius', sector: 'defi', domain: 'helius.dev', ats: 'ashby', slug: 'helius', hq: 'US', type: 'infra', llama: 'helius-staked-sol', chain: 'solana', chainRole: 'builds-on' },
  { name: 'Alchemy', sector: 'defi', domain: 'alchemy.com', ats: 'ashby', slug: 'alchemy', hq: 'US', type: 'infra' },
  { name: 'QuickNode', sector: 'defi', domain: 'quicknode.com', ats: 'ashby', slug: 'quicknode', hq: 'US', type: 'infra' },
  { name: 'Blockdaemon', sector: 'defi', domain: 'blockdaemon.com', ats: 'ashby', slug: 'blockdaemon', hq: 'US', type: 'infra' },
  { name: 'Dune', sector: 'defi', domain: 'dune.com', ats: 'ashby', slug: 'dune', hq: 'NO', type: 'infra' },
  { name: 'BitGo', sector: 'cefi', domain: 'bitgo.com', ats: 'greenhouse', slug: 'bitgo', hq: 'US', type: 'infra' },
  { name: 'Anchorage Digital', sector: 'cefi', domain: 'anchorage.com', ats: 'lever', slug: 'anchorage', hq: 'US', type: 'infra' },
  { name: 'Fireblocks', sector: 'cefi', domain: 'fireblocks.com', ats: 'greenhouse', slug: 'fireblocks', hq: 'US', type: 'infra' },
  { name: 'Elliptic', sector: 'cefi', domain: 'elliptic.co', ats: 'ashby', slug: 'elliptic', hq: 'GB', type: 'security' },
  { name: 'Merkle Science', sector: 'cefi', domain: 'merklescience.com', ats: 'lever', slug: 'merklescience', hq: 'SG', type: 'security' },
  { name: 'Jump Crypto', sector: 'tradfi', domain: 'jumpcrypto.com', ats: 'greenhouse', slug: 'jumpcrypto', hq: 'US', type: 'trading' },
];

// Job boards. `filter: true` = generic board, keep only crypto roles.
export const FEEDS = [
  { id: 'cryptocurrencyjobs', kind: 'rss', url: 'https://cryptocurrencyjobs.co/index.xml', label: 'cryptocurrencyjobs.co' },
  { id: 'cryptojobslist', kind: 'rss', url: 'https://api.cryptojobslist.com/jobs.rss', label: 'cryptojobslist.com' },
  // Solana bounties / contributor work (featured listings; no location → "anywhere")
  { id: 'superteam', kind: 'superteam', url: 'https://superteam.fun/api/listings', label: 'Superteam Earn' },
  { id: 'remoteok', kind: 'remoteok', url: 'https://remoteok.com/api?tag=crypto', label: 'Remote OK' },
  { id: 'remotive-crypto', kind: 'remotive', url: 'https://remotive.com/api/remote-jobs?search=crypto', label: 'Remotive', filter: true },
  { id: 'jobicy', kind: 'jobicy', url: 'https://jobicy.com/api/v2/remote-jobs?count=100', label: 'Jobicy', filter: true },
  { id: 'wwr', kind: 'rss', url: 'https://weworkremotely.com/remote-jobs.rss', label: 'We Work Remotely', filter: true },
  // Needs a free key from https://web3.career/web3-jobs-api — set WEB3_CAREER_TOKEN
  { id: 'web3career', kind: 'web3career', url: 'https://web3.career/api/v1', label: 'web3.career', needs: 'WEB3_CAREER_TOKEN' },
  { id: 'web3career-dao', kind: 'web3career', url: 'https://web3.career/api/v1', tag: 'dao', label: 'web3.career (DAO)', needs: 'WEB3_CAREER_TOKEN' },
];

// Strong crypto signals for filtering generic boards (deliberately strict).
export const CRYPTO_RE = /\b(crypto|daos?|cryptocurrenc\w*|blockchain|web3|web 3|defi|solidity|ethereum|bitcoin|solana|on-?chain|stablecoins?|smart contracts?|zk-?(proofs?|snark|stark)?|zero[- ]knowledge|rollups?|layer[- ]?2|evm|dapps?|nfts?|tokeni[sz]ation|digital assets?|dao)\b/i;

// Generic-board junk (signal sellers, "trading mentor" schemes).
export const BLOCK_RE = /\b(forex|market (mentor|specialist)|trading (mentor|coach)|coaching|profit[- ]share|full training provided?|signals? group)\b/i;

// Sector for companies that come from job boards (not in COMPANIES). First match wins.
export const TRADFI_RE = /\b(bank|banking|capital markets|securities|asset management|investments?|wealth|brokerage|fidelity|jp ?morgan|goldman|citi(group)?|hsbc|barclays|ubs|deutsche|bnp|santander|blackrock|franklin templeton|nasdaq|cme group|visa|mastercard|paypal|stripe|monzo|revolut|wise|schwab|morgan stanley|state street|bny|northern trust|standard chartered|societe generale|insurance|trading firm|hedge fund)\b/i;
export const DEFI_RE = /\b(defi|decentrali[sz]ed finance|protocol|on-?chain|dao|smart contracts?|liquidity pools?|amm|dex|self-custod\w*|l1|l2|layer[- ]?[12]|rollup)\b/gi;
export const CEFI_RE = /\b(exchange|custody|custodian|brokerage|otc desk|trading platform|fiat on-?ramp|kyc|licen[sc]ed|regulated)\b/gi;

// Hand labels for well-known job-board companies (lower-case name → sector). Extend as needed.
export const SECTOR_OVERRIDES = {
  'privy': 'defi', 'bvnk': 'cefi', 'ondo finance': 'defi', 'solana foundation': 'defi', 'wintermute': 'cefi', 'mantle': 'defi',
  'securitize': 'cefi', 'superstate': 'defi', 'payward': 'cefi', 'changenow': 'cefi', 'transak': 'cefi', 'strike': 'cefi',
  'sardine': 'cefi', 'modern treasury': 'tradfi', 'zama': 'defi', 'anagram': 'defi', 'cleanspark': 'cefi', 'sorare': 'defi',
  'rwa.xyz': 'defi', 'localcoin': 'cefi', 'gyld finance': 'defi', 'synodus': null, 'ritual': 'defi', 'redstone': 'defi',
  'plasma': 'defi', 'rain': 'cefi', 'certik': 'defi', 'chainlink labs': 'defi', 'circle': 'cefi', 'tether': 'cefi',
};
