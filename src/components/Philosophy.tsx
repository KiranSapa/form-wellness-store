import { ArrowUpRight } from 'lucide-react'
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
          We believe everyday wellness should feel clear, considered and built around real life. FORM is being
          created with a focus on thoughtful product development, ingredient transparency and the rituals that help
          you feel ready for your day.
        </p>
        <a href="#principles" className="text-link">GET TO KNOW FORM <ArrowUpRight size={15} /></a>
      </div>
    </section>
  )
}
