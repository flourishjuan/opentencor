import { Link, Outlet, useOutletContext } from 'react-router-dom'

/**
 * Restricts a route subtree to specific roles. Must be nested inside
 * <AuthGuard> so the profile is already resolved in outlet context.
 *
 *   <Route element={<RoleGuard allow={['seller', 'admin']} />}> … </Route>
 */
export default function RoleGuard({ allow = [] }) {
  const ctx = useOutletContext()
  const role = ctx?.profile?.role

  if (!role || !allow.includes(role)) {
    return (
      <section className="section pt-24">
        <div className="container-x max-w-lg text-center">
          <p className="eyebrow mx-auto">Access restricted</p>
          <h1 className="mt-4 text-3xl font-bold">Provider account required</h1>
          <p className="mt-4 text-mist">
            This area is for GPU providers. Your current account doesn&apos;t have provider access
            {role ? ` (signed in as “${role}”).` : '.'}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/dashboard" className="btn-primary">
              Go to my dashboard
            </Link>
            <Link to="/list-gpu" className="btn-outline">
              Learn about providing
            </Link>
          </div>
        </div>
      </section>
    )
  }

  // Pass the same auth context through to the protected pages.
  return <Outlet context={ctx} />
}
