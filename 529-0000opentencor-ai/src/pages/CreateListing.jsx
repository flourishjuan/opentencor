import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import ListingForm from '../components/ListingForm.jsx'

export default function CreateListing() {
  const { user } = useOutletContext()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(values) {
    setError('')
    setSubmitting(true)
    const { data, error: e } = await supabase
      .from('gpu_listings')
      .insert({ ...values, seller_id: user.id })
      .select('id')
      .single()
    setSubmitting(false)
    if (e) {
      setError(
        /row-level security|policy/i.test(e.message || '')
          ? 'Your account is not set up as a provider yet. Complete onboarding first.'
          : e.message || 'Could not create the listing.'
      )
      return
    }
    navigate(`/listing/${data.id}`, { replace: true })
  }

  return (
    <section className="section pt-16">
      <div className="container-x max-w-2xl">
        <Link to="/seller" className="text-sm text-fog hover:text-snow">
          ← Back to dashboard
        </Link>
        <p className="eyebrow mt-6">New listing</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">List a GPU</h1>
        <p className="mt-3 text-fog">
          Describe your hardware and set an hourly rate. You can pause or edit it any time.
        </p>

        <div className="card mt-8 p-8">
          <ListingForm
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel="Publish listing"
            error={error}
          />
        </div>
      </div>
    </section>
  )
}
