export function AssuranceFlow() {
  return (
    <figure className="assurance-panel" role="img" aria-labelledby="assurance-flow-caption">
      <figcaption className="sr-only" id="assurance-flow-caption">PactLayer assurance flow: a buyer funds a job, a provider posts a bond and delivers the service, then independent evidence is checked before settlement.</figcaption>
      <div className="panel-label">01 / Assurance flow</div>
      <div className="diagram-canvas">
        <div className="flow-card flow-buyer">
          <span className="flow-number">1</span>
          <span className="flow-icon flow-person" aria-hidden="true" />
          <strong>Buyer</strong>
          <small>Funds job</small>
        </div>
        <div className="flow-card flow-bond">
          <span className="flow-number">2</span>
          <span className="flow-icon flow-shield" aria-hidden="true">✓</span>
          <strong>Bond</strong>
          <small>Secures promise</small>
        </div>
        <div className="flow-card flow-provider">
          <span className="flow-number">3</span>
          <span className="flow-icon flow-cube" aria-hidden="true" />
          <strong>Provider</strong>
          <small>Delivers service</small>
        </div>
        <div className="flow-verify">
          <span className="flow-number">4</span>
          <span className="verify-check" aria-hidden="true">✓</span>
          <strong>Verify</strong>
          <small>Evidence checked</small>
        </div>
        <span className="line line-one" aria-hidden="true" />
        <span className="line line-two" aria-hidden="true" />
        <span className="line line-three" aria-hidden="true" />
        <span className="line line-four" aria-hidden="true" />
      </div>
      <div className="panel-rail" aria-hidden="true">
        <span>01<i /></span><span>02<i /></span><span>03<i /></span><span>04<i /></span>
      </div>
    </figure>
  );
}
