// Post-quantum readiness per chain. Curated by hand — there is no API for this.
// Snapshot: 2026-12-17. Source: guardian.security "Quantum Resistant Crypto List"
// (cross-checked against systutorials, tokenpost, financialmarkets.com, Dec 2026).
// Re-check monthly: this space moved fast in Dec 2026.
//
// status:
//   'pq'       Post-quantum signatures usable on mainnet (built-in or opt-in)
//   'roadmap'  Dated plan, testnet, proposal or research — "in between"
//   'none'     Quantum-vulnerable, no public plan found

export const QUANTUM_AS_OF = '2026-12-17';
export const QUANTUM_SOURCE = 'https://guardian.security/blog/quantum-resistant-crypto-list/';

export const QUANTUM = {
  bitcoin:   { chain: 'Bitcoin',    sig: 'ECDSA / Schnorr',   status: 'roadmap', stage: 'Proposal',   note: 'BIP-360/361 in draft; PQ signature drafts targeted end-Jan 2027. No activation date.' },
  ethereum:  { chain: 'Ethereum',   sig: 'ECDSA / BLS',       status: 'roadmap', stage: 'Dated plan', note: 'EF target Dec 2029, reassessment Jan 2027; hash-based verifier added to EIP-8141.' },
  solana:    { chain: 'Solana',     sig: 'Ed25519',           status: 'roadmap', stage: 'Dated plan', note: 'Opt-in PQ recovery keys targeted 31 Mar 2027; PQ consensus end-2027. Winternitz vault available.' },
  bnb:       { chain: 'BNB Chain',  sig: 'ECDSA / BLS',       status: 'roadmap', stage: 'Dated plan', note: 'ML-DSA-44 + SLH-DSA precompiles on testnet ~Jan 2027. No mainnet date.' },
  xrpl:      { chain: 'XRP Ledger', sig: 'ECDSA / Ed25519',   status: 'roadmap', stage: 'Testnet',    note: 'ML-DSA-44 on AlphaNet; called a top priority for 2027.' },
  sui:       { chain: 'Sui',        sig: 'Ed25519 + others',  status: 'roadmap', stage: 'Testnet',    note: 'ML-DSA-65 accounts on testnet since 26 Nov; mainnet change merged, not yet active.' },
  aptos:     { chain: 'Aptos',      sig: 'Ed25519 + others',  status: 'roadmap', stage: 'Testnet',    note: 'SLH-DSA accounts (AIP-137) accepted; devnet only.' },
  stellar:   { chain: 'Stellar',    sig: 'Ed25519 / ML-DSA',  status: 'pq',      stage: 'Live option', note: 'ML-DSA in contract accounts since 23 Nov; regular accounts targeted Q1 2027.' },
  arbitrum:  { chain: 'Arbitrum',   sig: 'ECDSA',             status: 'roadmap', stage: 'Research',   note: 'Full migration being planned; fraud proofs already hash-based. Inherits Ethereum roadmap.' },
  optimism:  { chain: 'OP Mainnet', sig: 'ECDSA',             status: 'roadmap', stage: 'Dated plan', note: 'Plan to deprecate ECDSA wallet txs by Jan 2036, pending governance.' },
  base:      { chain: 'Base',       sig: 'ECDSA',             status: 'roadmap', stage: 'Dated plan', note: 'Targets PQ signatures + account migration in Q1 2027.' },
  cronos:    { chain: 'Cronos',     sig: 'ECDSA',             status: 'none',    stage: 'No public plan', note: 'No PQ work found publicly.' },
  algorand:  { chain: 'Algorand',   sig: 'Ed25519 / Falcon',  status: 'pq',      stage: 'Live option', note: 'Native Falcon-1024 accounts on mainnet since Aug 2026.' },
  near:      { chain: 'NEAR',       sig: 'Ed25519 / ML-DSA',  status: 'pq',      stage: 'Live option', note: 'ML-DSA-65 keys on mainnet since Jul 2026; PQ consensus targeted end-2027.' },
  starknet:  { chain: 'Starknet',   sig: 'STARK-curve ECDSA', status: 'roadmap', stage: 'Dated plan', note: 'Full PQ security targeted 2027; proofs are hash-based.' },
  qrl:       { chain: 'QRL',        sig: 'XMSS',              status: 'pq',      stage: 'Built in',   note: 'Hash-based XMSS since 2018.' },
  hedera:    { chain: 'Hedera',     sig: 'Ed25519 / ECDSA',   status: 'roadmap', stage: 'Dated plan', note: 'PQ key type targeted 2027 (Falcon preferred).' },
  avalanche: { chain: 'Avalanche',  sig: 'ECDSA / BLS',       status: 'roadmap', stage: 'Research',   note: 'PQ wallet precompiles on C-Chain planned; no proposal yet.' },
  polygon:   { chain: 'Polygon',    sig: 'ECDSA',             status: 'roadmap', stage: 'Proposal',   note: 'ML-DSA-65 precompile on devnet; Amoy testnet next.' },
  cardano:   { chain: 'Cardano',    sig: 'Ed25519',           status: 'roadmap', stage: 'Proposal',   note: 'Draft CIPs for ML-DSA / SLH-DSA; no dates.' },
  ton:       { chain: 'TON',        sig: 'Ed25519',           status: 'roadmap', stage: 'Dated plan', note: 'PQ key pre-registration announced Dec 2026.' },
  tron:      { chain: 'Tron',       sig: 'ECDSA',             status: 'roadmap', stage: 'Testnet',    note: 'Falcon-512 on Nile testnet (draft TIP-899).' },
};
