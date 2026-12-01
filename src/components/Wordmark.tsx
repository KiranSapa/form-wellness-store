type WordmarkProps = { className?: string; href?: string }

/** Brand wordmark. ™ (not ®) until the mark is registered. */
export function Wordmark({ className = '', href }: WordmarkProps) {
  const content = (
    <>
      FORM<span>™</span>
    </>
  )
  return href ? (
    <a className={`wordmark ${className}`} href={href} aria-label="FORM home">
      {content}
    </a>
  ) : (
    <span className={`wordmark ${className}`}>{content}</span>
  )
}
