import { ArrowUpRight, Instagram, Leaf } from 'lucide-react'
import { categories, categoryLabel, performanceProduct } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'
import { Wordmark } from './Wordmark'

const soon = <small>COMING SOON</small>

export function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Wordmark href="#home" className="footer-wordmark" />
          <p>Wellness engineered<br />for everyday performance.</p>
          <a className="social-link" href="https://www.instagram.com/myformwelness/" target="_blank" rel="noreferrer" aria-label="FORM on Instagram (opens in a new tab)">
            <Instagram size={17} /> INSTAGRAM <ArrowUpRight size={13} />
          </a>
        </div>
        <nav className="footer-col" aria-label="Explore">
          <span>EXPLORE</span>
          {categories.map((category) => (
            <a key={category.id} href={`#category-${category.id}`}>{categoryLabel(category)}</a>
          ))}
          <a href={productHref(performanceProduct.slug)}>FORM /01</a>
        </nav>
        <nav className="footer-col" aria-label="The brand">
          <span>THE BRAND</span>
          <span className="footer-soon">Our Science {soon}</span>
          <a href="mailto:hello@form.example">Contact</a>
        </nav>
        <nav className="footer-col" aria-label="Need to know">
          <span>NEED TO KNOW</span>
          <span className="footer-soon">FAQs {soon}</span>
          <span className="footer-soon">Shipping {soon}</span>
          <span className="footer-soon">Privacy {soon}</span>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 FORM. ALL RIGHTS RESERVED.</span>
        <span>DESIGNED IN INDIA <Leaf size={13} /></span>
        <span>INDIA</span>
      </div>
    </footer>
  )
}
