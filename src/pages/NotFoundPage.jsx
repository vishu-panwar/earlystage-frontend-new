import { ArrowLeft, Map as MapIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export function NotFoundPage({ missingProfile = false }) {
  useEffect(() => {
    const prev = document.title
    document.title = '404 · Page not found | EarlyStage.in'
    return () => {
      document.title = prev
    }
  }, [])

  const explanation = missingProfile
    ? 'This brand page may have moved or been unpublished.'
    : 'The link may be broken, or the page may have moved.'

  return (
    <section className="es-lost anim-in" aria-labelledby="lost-title">
      <div className="lost-picture">
        <svg
          className="lost-route"
          viewBox="0 0 1024 270"
          aria-hidden="true"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g stroke="#5982ed" strokeWidth="2.6" strokeDasharray="7 9">
            <path d="M24 164C67 203 159 197 167 147C176 91 100 91 111 145C123 205 237 213 302 161" />
            <path d="M720 137C782 186 855 198 902 155C937 124 919 94 894 103C853 116 882 176 927 162C960 151 966 105 998 91" />
          </g>
          <circle cx="16" cy="157" r="7" stroke="#215def" strokeWidth="4" />
          <g stroke="#ff5442" strokeWidth="5" transform="translate(1008 84) rotate(-8)">
            <path d="M-8 -8 8 8M8 -8-8 8" />
          </g>
        </svg>
        <img
          className="lost-art"
          width="1920"
          height="819"
          fetchPriority="high"
          alt="404"
          src="/error404/lost-404.webp"
        />
      </div>

      <h1 id="lost-title">
        This page{' '}
        <span className="lost-phrase">
          doesn’t{' '}
          <span className="lost-blue">
            <span className="lost-swipe">
              exist
              <svg aria-hidden="true" viewBox="0 0 220 20" preserveAspectRatio="none">
                <path
                  d="M1 16.7C21 6 144 -3.4 207 4.4c6.2.8 10.6 2 12.3 3.7.35.4-.3.7-.8.62C163 .95 50.2 11.8 1.7 18.3.25 18.52-.53 17.5 1 16.7Z"
                  fill="#ffc31a"
                />
              </svg>
            </span>
          </span>
          <span className="lost-stop">.</span>
        </span>
      </h1>

      <p>{explanation}</p>

      <div className="lost-actions">
        <Link className="lost-btn lost-btn-primary" to="/">
          <ArrowLeft size={21} strokeWidth={2.3} aria-hidden="true" />
          Back to home
        </Link>
        <Link className="lost-btn lost-btn-map" to="/brand-map">
          <MapIcon size={20} strokeWidth={1.95} aria-hidden="true" />
          Explore Brand Map
        </Link>
      </div>
    </section>
  )
}
