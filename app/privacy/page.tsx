import type { Metadata } from "next";
import { PageFrame, PageHero } from "../../components/page-elements";

export const metadata: Metadata = { title: "Privacy", description: "Privacy boundaries for PactLayer's local Proof Engine, public stateless Receipt API beta, deterministic simulator and website." };

export default function PrivacyPage() {
  return (
    <PageFrame>
      <PageHero
        index="10"
        label="Privacy"
        title="Minimal data by design."
        intro="This website provides a local browser Proof Engine, a public stateless Receipt API beta and a local deterministic simulator. It does not offer user accounts, analytics tracking, token purchases or a mailing-list form."
      />
      <article className="content-section shell legal-copy">
        <p><strong>Last updated: 4 August 2026.</strong></p>
        <h2>Information currently processed</h2>
        <p>The website hosting infrastructure may process ordinary technical request data required to deliver and protect pages and API endpoints, such as IP address, device and browser information, request time, response status and security metadata.</p>
        <p>The public Proof Engine processes agreement terms, supplied evidence, output text and imported receipts locally in the browser. Raw output text is hashed locally and is not included in the generated receipt. Using the browser engine does not intentionally upload its inputs or receipts to the PactLayer Receipt API. Users can download a receipt to their own device.</p>
        <p>The public Receipt API beta is a separate, optional path. JSON submitted to its create or verify endpoints transits PactLayer&apos;s hosting infrastructure so the server can return a result. The application does not intentionally store request bodies or receipts in a database or intentionally write those bodies to application logs. Ordinary hosting, abuse-prevention and security metadata may still exist. Do not submit secrets, private keys, recovery phrases, confidential material or unnecessary personal data to either the browser engine or the API.</p>
        <p>The deterministic scenario simulator runs in the browser and uses model counts, nominal amounts and a seed. It moves no funds. Its default $25,000,000 result is synthetic nominal volume, not customer activity; actual funds moved by PactLayer are $0.</p>
        <p>If a user chooses an optional wallet signature, the page requests the connected public Solana address and asks the wallet to sign the receipt digest as an off-chain message. The signature, public address and signed message are included in the receipt. This proves key control only, not identity, role or evidence truth. The action does not require SOL or submit a blockchain transaction. The engine disables automatic wallet persistence.</p>
        <p>When the owner launch console is used, it requests the connected public wallet address, reads its SOL balance and asks that wallet to sign mainnet transactions. A same-origin, method-allowlisted relay forwards the required JSON-RPC requests to Solana mainnet because the public Solana endpoint does not accept this site&apos;s direct browser requests. The relay can process public addresses, account data, signed transaction bytes and public transaction signatures; it never receives a seed phrase or private key. Owner authorization remains inside the wallet. The mint address is deterministically derived from the published owner address, original SPL Token Program and a fixed public seed, so no separate mint-account secret is generated or stored.</p>
        <h2>Responsible operator and contact</h2>
        <p>No production protocol operator or privacy contact is represented as active today. The responsible entity, contact method, processing purposes, retention periods and relevant service providers must be published before PactLayer introduces buyer accounts, forms, a sale or production settlement features.</p>
        <h2>Blockchain information</h2>
        <p>The owner wallet, mint and token-account addresses, balances, transaction signatures and transactions may be sent to Solana RPC services and recorded publicly on Solana. Public blockchain records cannot generally be removed by clearing this website&apos;s data.</p>
        <h2>Cookies and local storage</h2>
        <p>No non-essential analytics or advertising cookies are intentionally used. The Proof Engine and scenario simulator store no receipt or scenario in localStorage. The owner console disables automatic wallet persistence and stores a public recovery record in browser localStorage containing the canonical mint address, launch stage, attempt times and available transaction signatures so an interrupted launch can be reconciled. It can also download those public identifiers as JSON. The same canonical address is re-derived if browser data is lost; neither mechanism stores wallet secrets. Clearing site data removes only the local record, not a downloaded file or blockchain records.</p>
        <h2>Third-party services and links</h2>
        <p>The Receipt API and owner RPC relay use this site&apos;s hosting provider. The owner console interacts with the connected Wallet Standard provider and the same-origin relay; that relay uses PublicNode with Solana&apos;s public mainnet endpoint as a fallback. Links to Solana, PublicNode, x402 or future exchange services are governed by those providers&apos; own policies. Sending an API request or opening an external link may reveal ordinary request information to the relevant provider.</p>
        <h2>Changes</h2>
        <p>This notice will be updated when processing materially changes and before any account, form, analytics feature, token purchase or production settlement service is introduced.</p>
      </article>
    </PageFrame>
  );
}
