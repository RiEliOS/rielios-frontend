import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Starts each page at the top, since the router keeps the scroll position of the page before. */
export default function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    // Braces matter: scrollTo returns a promise in newer browsers, which React would call as a cleanup.
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
