import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import ListingForm from '../components/ListingForm.jsx'

export default function EditListing() {
  const { id } = useParams()
  const { user } = useOutletContext()
  const navigate = useNavigate()

  const [listing, setListing] = useState(null)
  const [state, setState] = useState('loading') // loading | ready | notfound | forbidden | error
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error: e } = await supabase
        .from('gpu_listings')
        .select('*')
        .eq('id', id)
        .single()
      if (!active) return
      if (e || !data) {
        setState('notfound')
        return
      }
      if (data.seller_id !== user.id) {
        setState('forbidden')
        return
      }
      setListing(data)
      setState('ready')
    })()
    return () => {
      active = false
    }
  }, [id, user.id])

  async function handleSubmit(values) {
    setError('')
    setSubmitting(true)
    const { error: e } = await supabase.from('gpu_listings').update(values).eq('id', id)
    setSubmitting(false)
    if (e) {
      setError(e.message || 'Could not update the listing.')
      return
    }
    navigate('/seller', { replace: true })
  }

  if (state === 'loading') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-fog">
        <span className="h-2.5 w-2.5 animate-pulse-soft rounded-full bg-signal" />
        <span className="ml-3 font-mono text-sm">Loading listing…</span>
      </div>
    )
  }

  if (state === 'notfound' || state === 'forbidden') {
    return (
      <section className="section pt-24">
        <div className="container-x max-w-lg text-center">
          <p className="eyebrow mx-auto">{state === 'forbidden' ? 'Not allowed' : 'Not found'}</p>
          <h1 className="mt-4 text-3xl font-bold">
            {state === 'forbidden' ? 'This listing isn’t yours' : 'Listing not found'}
          </h1>
          <p className="mt-4 text-mist">
            {state === 'forbidden'
              ? 'You can only edit listings on your own provider account.'
              : 'This listing may have been removed.'}
          </p>
          <Link to="/seller" className="btn-primary mt-8">
            Back to dashboard
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="section pt-16">
      <div className="container-x max-w-2xl">
        <Link to="/seller" className="text-sm text-fog hover:text-snow">
          ← Back to dashboard
        </Link>
        <p className="eyebrow mt-6">Edit listing</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{listing.title}</h1>

        <div className="card mt-8 p-8">
          <ListingForm
            initialValues={listing}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel="Save changes"
            error={error}
          />
        </div>
      </div>
    </section>
  )
}
