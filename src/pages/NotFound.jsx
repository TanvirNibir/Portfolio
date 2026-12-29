import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <header className="pageHead">
      <h1>Page not found</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <p>
        <Link to="/" className="button">
          Go to the home page
        </Link>
      </p>
    </header>
  )
}
