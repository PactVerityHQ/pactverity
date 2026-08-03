import Link from "next/link";
import { PageFrame } from "../components/page-elements";

export default function NotFound() {
  return <PageFrame><section className="not-found shell"><p className="section-index">404 / Route not found</p><h1>This path did not settle.</h1><p>The page may have moved, or the address may be incorrect.</p><Link className="button button-primary" href="/">Return home <span aria-hidden="true">→</span></Link></section></PageFrame>;
}
