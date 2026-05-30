import { Link } from 'react-router-dom'

export default function CheckoutCancel() {
  return (
    <section className="section pt-24">
      <div className="container-x max-w-lg text-center">
        <p className="eyebrow mx-auto">Checkout cancelled</p>
        <h1 className="mt-4 text-3xl font-bold">No charge was made</h1>
        <p className="mt-4 text-mist">
          Your checkout was cancelled and you have not been charged. The booking is left unpaid — you
          can start it again any time from the listing.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/marketplace" className="btn-primary">
            Back to marketplace
          </Link>
          <Link to="/dashboard" className="btn-outline">
            View my orders
          </Link>
        </div>
      </div>
    </section>
  )
}
