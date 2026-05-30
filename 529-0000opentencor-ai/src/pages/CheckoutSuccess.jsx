import { Link, useSearchParams } from 'react-router-dom'

export default function CheckoutSuccess() {
  const [params] = useSearchParams()
  const sessionId = params.get('session_id')

  return (
    <section className="section pt-24">
      <div className="container-x max-w-lg text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-signal text-2xl text-signal">
          ✓
        </div>
        <h1 className="mt-6 text-3xl font-bold">Payment confirmed</h1>
        <p className="mt-4 text-mist">
          Your GPU rental is booked. You can track its status and connection details from your
          dashboard.
        </p>
        {sessionId && (
          <p className="mt-3 break-all font-mono text-xs text-fog">Ref: {sessionId}</p>
        )}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/dashboard" className="btn-primary">
            Go to my dashboard
          </Link>
          <Link to="/marketplace" className="btn-outline">
            Rent more compute
          </Link>
        </div>
      </div>
    </section>
  )
}
