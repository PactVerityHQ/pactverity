export function AssuranceFlow() {
  return (
    <figure className="assurance-panel" role="img" aria-labelledby="assurance-flow-caption">
      <figcaption className="sr-only" id="assurance-flow-caption">PactVerity Proof Engine flow: define measurable rules, supply evidence, run deterministic checks and export a verifiable receipt.</figcaption>
      <div className="panel-label">01 / Working engine flow</div>
      <div className="diagram-canvas">
        <div className="flow-card flow-buyer">
          <span className="flow-number">1</span>
          <span className="flow-icon flow-person" aria-hidden="true" />
          <strong>Terms</strong>
          <small>Define rules</small>
        </div>
        <div className="flow-card flow-bond">
          <span className="flow-number">2</span>
          <span className="flow-icon flow-shield" aria-hidden="true">✓</span>
          <strong>Evidence</strong>
          <small>Supply metrics</small>
        </div>
        <div className="flow-card flow-provider">
          <span className="flow-number">3</span>
          <span className="flow-icon flow-cube" aria-hidden="true" />
          <strong>Engine</strong>
          <small>Runs checks</small>
        </div>
        <div className="flow-verify">
          <span className="flow-number">4</span>
          <span className="verify-check" aria-hidden="true">✓</span>
          <strong>Receipt</strong>
          <small>Re-check anywhere</small>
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
