import Aurora from './Aurora'
import Stars from './Stars'

/** Page title under the northern lights. */
export default function PageHead({ title, before, children }) {
  return (
    <header className="pageHead">
      <div className="pageSky" aria-hidden="true">
        <Aurora />
        <Stars />
      </div>
      <div className="wrap">
        {before}
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  )
}
