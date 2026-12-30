import PageLink from '@/components/PageLink'

export default function NotFound() {
  return (
    <header className="pageHead">
      <h1>Page not found</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <p>
        <PageLink to="/" className="button">
          Go to the home page
        </PageLink>
      </p>
    </header>
  )
}
