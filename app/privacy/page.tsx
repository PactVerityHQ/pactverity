import { PageFrame, PageHero } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "Privacy",
  description: "Review data handling and privacy boundaries for PactVerity's local Proof Engine, stateless Receipt API beta, simulator and website.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PageFrame>
      <PageHero
        index="10"
        label="Privacy"
        title="Minimal data by design."
        intro="This website provides a local Proof Engine, a public Receipt API beta, a simulator, a public activity ledger and a read-only DEX route checker. It does not custody buyer funds or request transaction signatures."
      />
      <article className="content-section shell legal-copy">
        <p><strong>Last updated: 18 August 2026.</strong></p>
        <h2>Information currently processed</h2>
        <p>The website hosting infrastructure may process ordinary technical request data required to deliver and protect pages and API endpoints, such as IP address, device and browser information, request time, response status and security metadata.</p>
        <p>The public Proof Engine processes agreement terms, supplied evidence, output text and imported receipts locally in the browser. Raw output text is hashed locally and is not included in the generated receipt. Using the browser engine does not intentionally upload its inputs or receipts to the PactVerity Receipt API. Users can download a receipt to their own device.</p>
        <p>The public Receipt API beta is a separate, optional path. JSON submitted to its create or verify endpoints transits PactVerity&apos;s hosting infrastructure so the server can return a result. The application does not intentionally store request bodies or receipts in a database or intentionally write those bodies to application logs. Ordinary hosting, abuse-prevention and security metadata may still exist. Do not submit secrets, private keys, recovery phrases, confidential material or unnecessary personal data to either the browser engine or the API.</p>
        <p>The deterministic scenario simulator runs in the browser and uses model counts, nominal amounts and a seed. It moves no funds. Its default $25,000,000 result is synthetic nominal volume, not customer activity; service and escrow volume is $0.</p>
        <p>If a user chooses an optional wallet signature, the page requests the connected public Solana address and asks the wallet to sign the receipt digest as an off-chain message. The signature, public address and signed message are included in the receipt. This proves key control only, not identity, role or evidence truth. The action does not require SOL or submit a blockchain transaction. The engine disables automatic wallet persistence.</p>
        <p>When the owner launch console is used, it requests the connected public wallet address, reads its SOL balance through PublicNode and asks that wallet to sign mainnet transactions. Before broadcast, the signed transaction bytes and public signature are sent to PactVerity&apos;s same-origin validator, which accepts only the exact published mint ceremony; the browser then broadcasts an accepted transaction through PublicNode. Neither service receives a seed phrase or private key. Owner authorization remains inside the wallet. The mint address is deterministically derived from the published owner address, original SPL Token Program and a fixed public seed, so no separate mint-account secret is generated or stored.</p>
        <p>The Buy PVTY page requests a read-only test quote from Jupiter through PactVerity&apos;s market-status endpoint. The route checker sends token mint addresses and a fixed test amount; it does not send a visitor&apos;s wallet address, balance or intended purchase amount. Opening Jupiter or Raydium leaves this website and is governed by the selected provider.</p>
        <p>The Integration Challenge application stores the applicant&apos;s name, email address, project name, public project URL, selected track, proposal, evidence plan, consent version, review status and submission time. The weekly evidence-update form stores the subscriber&apos;s email address, active status, signup source, consent version and subscription time. The design-partner form stores the contact name, work email, organisation, public URL, proposed use case, available evidence signals, pilot goal, review status, consent version and submission time. These records are used only to evaluate integration or pilot proposals, contact applicants and deliver requested PactVerity project updates. Do not include secrets, private customer data, wallet credentials or confidential source material.</p>
        <h2>Responsible project and contact boundary</h2>
        <p>PactVerity operates this live public MVP and publishes its official domain, canonical token identity and owner wallet. Privacy and data-rights requests can be sent to contact@pactverity.com. A formal protocol-operating entity is not yet published. Applicant and subscriber records will be retained while the challenge or subscription remains active and then deleted when no longer required, subject to legitimate security or legal recordkeeping needs.</p>
        <h2>Blockchain information</h2>
        <p>The owner wallet, mint and token-account addresses, balances, transaction signatures and transactions may be sent to Solana RPC services and recorded publicly on Solana. Public blockchain records cannot generally be removed by clearing this website&apos;s data.</p>
        <h2>Cookies and local storage</h2>
        <p>No non-essential analytics or advertising cookies are intentionally used. The Proof Engine and scenario simulator store no receipt or scenario in localStorage. The owner console disables automatic wallet persistence and stores a public recovery record in browser localStorage containing the canonical mint address, launch stage, attempt times and available transaction signatures so an interrupted launch can be reconciled. It can also download those public identifiers as JSON. The same canonical address is re-derived if browser data is lost; neither mechanism stores wallet secrets. Clearing site data removes only the local record, not a downloaded file or blockchain records.</p>
        <h2>Third-party services and links</h2>
        <p>The Receipt API and owner transaction validator use this site&apos;s hosting provider. The owner console interacts with the connected Wallet Standard provider, PactVerity&apos;s same-origin validator and PublicNode&apos;s Solana mainnet RPC. Links to Solana, PublicNode, x402 or future exchange services are governed by those providers&apos; own policies. Sending an API request or opening an external link may reveal ordinary request information to the relevant provider.</p>
        <h2>Changes</h2>
        <p>This notice will be updated when processing materially changes and before any account, analytics feature, on-site transaction signing or production settlement service is introduced.</p>
      </article>
    </PageFrame>
  );
}
