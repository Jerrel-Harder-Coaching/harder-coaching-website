import { useEffect, useState } from 'react'

export default function FloatingCTA() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <a
      href="https://wa.me/31613281996?text=Hi+Jerrel%2C+ik+ben+ge%C3%AFnteresseerd+in+jouw+coaching.+Mijn+huidige+doelen+zijn%3A+___________.+Zou+ik+meer+informatie+kunnen+ontvangen+over+de+coaching%3F&utm_source=chatgpt.com"
      className={`floating-cta${visible ? ' floating-cta--visible' : ''}`}
      aria-hidden={!visible}
    >
      Stuur me een bericht
    </a>
  )
}
