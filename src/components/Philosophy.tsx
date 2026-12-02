import { ArrowDownRight } from 'lucide-react'
import { Eyebrow } from './Eyebrow'

export function Philosophy() {
  return (
    <section className="philosophy-section section-pad" id="philosophy" aria-labelledby="philosophy-title">
      <div className="philosophy-top">
        <Eyebrow>THE FORM POINT OF VIEW</Eyebrow>
        <span className="philosophy-aside">LESS NOISE. MORE INTENTION.</span>
      </div>
      <h2 id="philosophy-title">WELLNESS ISN'T<br />A FINISH LINE.<br /><em>IT'S HOW YOU SHOW UP.</em></h2>
      <div className="philosophy-bottom">
        <p>
          <strong>Know what goes in.</strong> Every FORM product will list each ingredient, how much is in it and how
          strong the research behind it really is, so you can decide for yourself. Made to fit the routine you already
          have, not a new one.
        </p>
        <a href="#categories" className="text-link">EXPLORE THE COLLECTIONS <ArrowDownRight size={15} /></a>
      </div>
    </section>
  )
}
