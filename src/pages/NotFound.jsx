import { Link } from 'react-router-dom'
import PageHead from '@/components/PageHead'

export default function NotFound() {
  return (
    <PageHead title="Page not found">
      <p>The address may be mistyped, or the page has moved.</p>
      <p className="buttons">
        <Link to="/" className="button buttonPrimary">
          Go to the home page
        </Link>
      </p>
    </PageHead>
  )
}
