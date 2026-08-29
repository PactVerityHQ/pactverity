import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "PVTY Allocation, Vesting and Treasury Register",
  description: "Verify PactVerity's implemented PVTY allocation, founder vesting contract, 2-of-3 treasury vaults, Raydium pool and LP custody on Solana.",
  path: "/token-allocation",
});

const explorerAddress = (address: string) => `https://explorer.solana.com/address/${address}`;
const explorerTx = (signature: string) => `https://explorer.solana.com/tx/${signature}`;

const allocations = [
  ["Founder", "12.5%", "6,250,000", "Funded Streamflow vesting contract; 12-month cliff followed by 36 monthly releases; no launch unlock."],
  ["Development and security", "22.5%", "11,250,000", "Held in a dedicated 2-of-3 Squads treasury."],
  ["Ecosystem and builders", "25%", "12,500,000", "Held in a dedicated 2-of-3 Squads treasury for documented grants and integrations."],
  ["Community incentives", "15%", "7,500,000", "Held in a dedicated 2-of-3 Squads treasury; no paid holders or artificial activity."],
  ["Liquidity", "10%", "5,000,000", "Transferred to a dedicated 2-of-3 Squads vault and used to create the Raydium CPMM pool."],
  ["Operations and reserve", "15%", "7,500,000", "7,488,125 PVTY remains in the 2-of-3 treasury; 11,875 PVTY was the recorded Streamflow token fee for founder vesting."],
] as const;

const treasuries = [
  {
    label: "Development and security",
    balance: "11,250,000 PVTY",
    vault: "2HUdPqQKp5nHaZktodeN4pZoXkHnUgV496onQA2MniHD",
    multisig: "HoYG4aZahY7CbE6qwQdcZEJHGGFStWgUp7Cgcq1CKV7m",
    tokenAccount: "3Maa7TCuLZmL2JYyXi1KUcjsK5HfvraNvb6YezRbt54z",
    transfer: "FP4pYGQBpnFo1ydqbmYha9ydY1C6vBSj8wv1jQas4rXTeB5FHxm6dx8yTH4znVdes1yNiJX5ftxp6E6iXYojnDk",
  },
  {
    label: "Ecosystem and builders",
    balance: "12,500,000 PVTY",
    vault: "A7CqL3pB8NogjGavXmTfo7oKKBQ496xcr6nhojHxzz23",
    multisig: "EVcuJYkGvJzaTePcLH4MkQJ2uoApBSVgMZdxuV5E8yrK",
    tokenAccount: "DEcMzUdZa5qzmbjsh8QeCgFLQw86N1fd4RcNmFgGPmBm",
    transfer: "4cQHh6Qc7RR9ZzTMZpor8TX9YHbsQJzSucwipi23uoBkzWjbnLPjUWRybULwmNKMiovBUMxPQBeJfnkCEVper4Wm",
  },
  {
    label: "Community incentives",
    balance: "7,500,000 PVTY",
    vault: "DZr6CtHUEagXcFAo5enJQUyqjYFQYd5qVvJpWop3ytDa",
    multisig: "66eooiCeGAzXSEkaAtSz7eS7XhumQ1GD24rBZPuNSMiu",
    tokenAccount: "FL3856xj4AWRuVQPpdq6hi9vLM5FxE4pb9dHF5zi8n4p",
    transfer: "5Kq1qVejsc866ETytzRhrahrtE4VnZpuguzY31zhh2aJkr94fWiXGzgU7xUQfw1qTrDykivkd1vcZCa3Fnjo9sFz",
  },
  {
    label: "Liquidity",
    balance: "LP position held; PVTY treasury balance 0 after pool creation",
    vault: "DM2vEUj9U12oYKMsBSdpQ3sFzetgDetatj9w2ydaJuP",
    multisig: "9dybWpAdDHVAajrD1BBeU8Yj6hPsGXPFU7Uu93a5AFPS",
    tokenAccount: "DHrTzqppyBJkofFZZAe98qfdaBJzsnzVXQetMcyBz6Qy",
    transfer: "s4e31NLjzABhcW3rgQpDS41WahKu8Lkx6pNLT15xhTS15ZadyaVEGYhBi4rTeQbbS1sAsmRd17Fycuab2SZqT14",
  },
  {
    label: "Operations and reserve",
    balance: "7,488,125 PVTY after the 11,875 PVTY Streamflow token fee",
    vault: "hCxpNjigQsEsU1DHzgmZnxAScKs3niiLS9pMjsjdvg7",
    multisig: "ByXtdy6C4i8dP1swJ3usu2nCrphy2E6ywjoPkh6KSavH",
    tokenAccount: "FgMmXiWWr98ktEppWnFAfc5YKTQJfZ8rWaFyPiRvXAfn",
    transfer: "61EV4hdanFUuQgzaZs3vTmy7Fi7yViP6VcUiCbkutUQzZKQNcFMrefFYtokEmi4k94iVHQt4t5ubAD2nJzzVUagx",
  },
] as const;

export default function TokenAllocationPage() {
  return <PageFrame>
    <PageHero index="20" label="On-chain allocation register" title="Allocation implemented. Evidence linked." intro="The original owner token account now holds zero PVTY. Founder vesting, five purpose-specific treasury controls and the Raydium liquidity position are linked below for independent Solana verification." aside={<div className="page-hero-aside"><span>Fixed supply</span><strong>50,000,000</strong><i aria-hidden="true" /><span>Circulating supply</span><strong>5,000,000</strong><i aria-hidden="true" /><span>Implementation</span><strong>Complete</strong></div>} />
    <StatusBanner tone="blue"><strong>Implementation status:</strong><span>The allocation was implemented on Solana on 28 August 2026. The founder allocation is vesting; the five operating vaults use 2-of-3 Squads control. On 29 August 2026, 4,337 Raydium LP tokens were placed in a non-cancellable, non-transferable Streamflow lock until 29 August 2027 at 18:00 UTC. Initial liquidity remains founder-funded and shallow.</span></StatusBanner>

    <section className="content-section shell">
      <SectionTitle index="01 / Allocation" title="Every token has a declared on-chain destination." text="Percentages total 100%. The schedule confers no equity, guaranteed return, redemption right or promise of future value." />
      <p style={{ marginBottom: 24 }}><a className="text-link" href="/token/pvty-allocation-v1.json">Inspect the machine-readable allocation register <span aria-hidden="true">→</span></a> · <a className="text-link" href="/token/pvty-control-register-2026-08-29.json">Open the independently rechecked control register <span aria-hidden="true">→</span></a></p>
      <table className="data-table responsive-data-table">
        <caption className="sr-only">Implemented PVTY token allocation schedule</caption>
        <thead><tr><th scope="col">Category</th><th scope="col">Share</th><th scope="col">Tokens</th><th scope="col">Implementation</th></tr></thead>
        <tbody>{allocations.map(([category, share, tokens, control]) => <tr key={category}><th scope="row" data-label="Category">{category}</th><td data-label="Share">{share}</td><td data-label="Tokens">{tokens}</td><td data-label="Implementation">{control}</td></tr>)}</tbody>
      </table>
    </section>

    <section className="content-section shell">
      <SectionTitle index="02 / Treasury register" title="Five purpose-specific vaults use 2-of-3 control." text="Each vault, Squads multisig, PVTY token account and initial transfer is published below. Balances and program ownership were independently rechecked against Solana mainnet on 29 August 2026." />
      <table className="data-table responsive-data-table">
        <caption className="sr-only">PVTY treasury implementation register</caption>
        <thead><tr><th scope="col">Treasury</th><th scope="col">Current PVTY status</th><th scope="col">Vault and multisig</th><th scope="col">Initial transfer</th></tr></thead>
        <tbody>{treasuries.map((treasury) => <tr key={treasury.label}>
          <th scope="row" data-label="Treasury">{treasury.label}</th>
          <td data-label="Current PVTY status">{treasury.balance}<br /><a className="text-link" href={explorerAddress(treasury.tokenAccount)} target="_blank" rel="noopener noreferrer">Token account</a></td>
          <td data-label="Vault and multisig"><code className="wallet-value">{treasury.vault}</code><br /><a className="text-link" href={explorerAddress(treasury.vault)} target="_blank" rel="noopener noreferrer">Verify vault</a> · <a className="text-link" href={explorerAddress(treasury.multisig)} target="_blank" rel="noopener noreferrer">Verify multisig</a></td>
          <td data-label="Initial transfer"><a className="text-link" href={explorerTx(treasury.transfer)} target="_blank" rel="noopener noreferrer">Open transaction</a></td>
        </tr>)}</tbody>
      </table>
      <div className="callout" style={{ marginTop: 28 }}><h3>Concentration reconciled—not disguised</h3><p>The five disclosed treasury and vesting accounts hold exactly 45,000,000 PVTY, or 90% of supply, as non-circulating balances. The remaining 5,000,000 PVTY is the declared circulating liquidity allocation. Creating extra wallets merely to reduce a concentration score would not change economic control and is prohibited by the published market-conduct policy.</p></div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="03 / Founder vesting" title="Founder allocation is funded and has no launch unlock." text="The Streamflow contract is non-cancellable and non-transferable. The schedule begins after a 12-month cliff and then releases monthly over 36 months." />
      <div className="content-grid-3">
        <article className="content-card highlight"><div className="card-kicker"><span>Cliff</span><span>0%</span></div><h3>Until 28 August 2027</h3><p>No founder PVTY is scheduled to unlock during the first twelve months.</p></article>
        <article className="content-card blue"><div className="card-kicker"><span>Release</span><span>36 months</span></div><h3>Monthly through 26 August 2030</h3><p>6,250,000 PVTY is assigned to monthly linear vesting after the cliff.</p></article>
        <article className="content-card"><div className="card-kicker"><span>Contract</span><span>Funded</span></div><h3>Public Streamflow record</h3><p><code className="wallet-value">J8VceGdPyQ8rjs6vEfqGdZfvRHsD5VoQi6aEuu9FJ9AR</code></p><p style={{ marginTop: 14 }}><a className="text-link" href={explorerAddress("J8VceGdPyQ8rjs6vEfqGdZfvRHsD5VoQi6aEuu9FJ9AR")} target="_blank" rel="noopener noreferrer">Verify contract</a> · <a className="text-link" href={explorerTx("2afHEkHkcgrfkX6SDAQ2LP2QmJ9RhgW8mGJW2FkXQNhH5SuhFm4VeJSsRV3t5eXLimDKqceS8D2BQj63LW3wHegc")} target="_blank" rel="noopener noreferrer">Creation transaction</a></p></article>
      </div>
      <div className="callout" style={{ marginTop: 28 }}><h3>Vesting funding reconciliation</h3><p>The vesting creation transaction moved 6,261,875 PVTY into the Streamflow-controlled token account: 6,250,000 PVTY is the founder allocation and 11,875 PVTY is the recorded Streamflow token fee charged to Operations and reserve.</p></div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="04 / Liquidity evidence" title="Raydium pool created. LP custody is public." text="The pool was created through a 2-of-3 Squads proposal. Jupiter subsequently returned live bidirectional routes through Raydium CP. Route availability, reserves and price can change at any time." />
      <table className="data-table responsive-data-table"><caption className="sr-only">PVTY Raydium pool and LP custody evidence</caption><tbody>
        <tr><th scope="row" data-label="Evidence">Raydium CPMM pool</th><td data-label="Value"><code className="wallet-value">LmDnj8NzU5LF5wrXGRXyU8f6wj6vhZc64UfD86Zkwpt</code><br /><a className="text-link" href={explorerAddress("LmDnj8NzU5LF5wrXGRXyU8f6wj6vhZc64UfD86Zkwpt")} target="_blank" rel="noopener noreferrer">Verify pool</a> · <a className="text-link" href="https://dexscreener.com/solana/LmDnj8NzU5LF5wrXGRXyU8f6wj6vhZc64UfD86Zkwpt" target="_blank" rel="noopener noreferrer">Open live chart</a></td></tr>
        <tr><th scope="row" data-label="Evidence">Pool creation transaction</th><td data-label="Value"><a className="text-link" href={explorerTx("43Nis8QFiJWP89DCGAKy1sXqj55UrAeeEPKpGbBAYihK8fawXZyJnfXfv3M8HdaBtEVkv5ZBPZGjKcmSDRmUjjG2")} target="_blank" rel="noopener noreferrer">43Nis8QFiJWP89DCGAKy1sXqj55UrAeeEPKpGbBAYihK8fawXZyJnfXfv3M8HdaBtEVkv5ZBPZGjKcmSDRmUjjG2</a></td></tr>
        <tr><th scope="row" data-label="Evidence">LP mint</th><td data-label="Value"><code className="wallet-value">B8Rp4i9o4XkjkKFn4T4cDRzey7wygKNm3YsYXGvkucVp</code></td></tr>
        <tr><th scope="row" data-label="Evidence">LP owner</th><td data-label="Value">Liquidity Squads vault <code className="wallet-value">DM2vEUj9U12oYKMsBSdpQ3sFzetgDetatj9w2ydaJuP</code></td></tr>
        <tr><th scope="row" data-label="Evidence">Original LP token account</th><td data-label="Value"><code className="wallet-value">HfArobHmxiSEEJmkinUSik1jVN41smNhYEDSk5hBpCFm</code><br />0.21394344 LP remains after the lock transaction</td></tr>
        <tr><th scope="row" data-label="Evidence">Streamflow lock account</th><td data-label="Value"><code className="wallet-value">7DwD68YdQ4RwH28X8usrGpYGhZLQiyWXdZJBk34ckMps</code><br /><a className="text-link" href={explorerAddress("7DwD68YdQ4RwH28X8usrGpYGhZLQiyWXdZJBk34ckMps")} target="_blank" rel="noopener noreferrer">Verify lock account</a> · <a className="text-link" href={explorerTx("3pMqVVStPw8tR3FgwucV8KPxHKzRbAQD9wQDEvUbMtUUqMUBUhKtN8qJXUVQeMFsiKe1ski7z6gHhGyYCFzwgtSS")} target="_blank" rel="noopener noreferrer">Verify finalized transaction</a></td></tr>
        <tr><th scope="row" data-label="Evidence">LP lock status</th><td data-label="Value">4,337 LP is locked until 29 August 2027 at 18:00 UTC. The lock is non-cancellable, non-transferable and cannot be topped up. RugCheck reports 99.4976% of LP supply locked; the remainder consists of the 21.685 LP Streamflow fee and 0.21394344 LP left in the Squads vault.</td></tr>
        <tr><th scope="row" data-label="Evidence">Live routing</th><td data-label="Value"><a className="text-link" href="/api/v1/market-status">Open the current Jupiter route check</a></td></tr>
      </tbody></table>
      <StatusBanner tone="dark"><strong>Liquidity risk:</strong><span>The initial pool was founder-funded and shallow. A live route does not guarantee depth, stable pricing, exit capacity or continued liquidity. Review a fresh quote, price impact and minimum received before any transaction.</span></StatusBanner>
      <div className="callout" style={{ marginTop: 28 }}><h3>Current liquidity decision: do not deepen yet</h3><p>The 29 August 2026 review found low organic activity, unresolved third-party identity metadata and zero independently verified Receipt Challenge entries. Additional founder liquidity could reduce slippage but would not create durable demand, so no additional deposit is recommended now. <a className="text-link" href="/liquidity-policy">Read the decision and reassessment gates <span aria-hidden="true">→</span></a></p></div>
    </section>

    <section className="content-section shell">
      <SectionTitle index="05 / Market conduct" title="No manufactured market activity." />
      <ul className="check-list"><li>No founder self-trading or coordinated wash trading.</li><li>No fake, paid or undisclosed holders and no purchased engagement.</li><li>No guaranteed return, price target or risk-free language.</li><li>No undisclosed treasury or founder sales.</li><li>No claim that 100% of LP supply is locked: the published record separates the 4,337 LP lock, the Streamflow fee and the residual vault balance.</li><li>No application, proposal or first-party test presented as a verified integration, independent benchmark or audit.</li></ul>
    </section>

    <section className="content-section shell">
      <SectionTitle index="06 / Evidence gates" title="External assurance still has to be earned." />
      <table className="data-table responsive-data-table"><caption className="sr-only">PactVerity independent evidence status</caption><thead><tr><th scope="col">Evidence</th><th scope="col">Current status</th><th scope="col">Required before claim changes</th></tr></thead><tbody><tr><th scope="row" data-label="Evidence">Independent benchmark runs</th><td data-label="Current status">0 verified</td><td data-label="Required before claim changes">Third-party environment, command, outputs and digests reproduced.</td></tr><tr><th scope="row" data-label="Evidence">Verified integrations</th><td data-label="Current status">0 verified</td><td data-label="Required before claim changes">Public code, working demo, sample receipt, limitations and repeatable review.</td></tr><tr><th scope="row" data-label="Evidence">Independent security audit</th><td data-label="Current status">Pending</td><td data-label="Required before claim changes">Named independent reviewer, defined scope, dated report, findings and remediation status.</td></tr></tbody></table>
    </section>

    <section className="page-end"><div className="shell page-end-inner"><div><p className="section-index">Verify current conditions</p><h2>Open the live route, chart and risk disclosures.</h2></div><NextLink href="/buy">Check market status</NextLink></div></section>
  </PageFrame>;
}
