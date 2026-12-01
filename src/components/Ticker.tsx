const principles = ['PURPOSEFUL FORM', 'EVERYDAY RITUALS', 'THOUGHTFUL FORMULATION', 'PERFORMANCE IN BALANCE']

export function Ticker() {
  return (
    <section className="ticker" aria-label="Brand principles">
      <p className="sr-only">{principles.join(', ')}</p>
      <div className="ticker-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <span key={copy}>
            {principles.map((item) => (
              <span key={item}>{item} <b>✳</b> </span>
            ))}
          </span>
        ))}
      </div>
    </section>
  )
}
