import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="wrap page notFound">
      <h1>Page not found</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <p className="buttons">
        <Link to="/" className="button buttonPrimary">
          Go to the home page
        </Link>
      </p>
    </div>
  )
}
