import { useState } from 'react'

const REGIONS = ['us-east', 'us-west', 'eu-central', 'eu-west', 'ap-south', 'ap-northeast']

const EMPTY = {
  title: '',
  gpu_model: '',
  gpu_count: 1,
  vram_gb: 24,
  price_per_hour: '',
  region: 'us-east',
  description: '',
  status: 'active',
  specs: { cpu: '', ram_gb: '', storage: '', interconnect: '' },
}

function validate(v) {
  const e = {}
  if (!v.title || v.title.trim().length < 4) e.title = 'Title must be at least 4 characters.'
  if (!v.gpu_model || v.gpu_model.trim().length < 2) e.gpu_model = 'GPU model is required.'
  if (!Number.isInteger(Number(v.gpu_count)) || Number(v.gpu_count) < 1)
    e.gpu_count = 'Must be a whole number ≥ 1.'
  if (Number(v.vram_gb) < 0) e.vram_gb = 'VRAM cannot be negative.'
  const price = Number(v.price_per_hour)
  if (!Number.isFinite(price) || price <= 0) e.price_per_hour = 'Enter a price greater than 0.'
  return e
}

/**
 * Props:
 *   initialValues - partial listing to prefill (for edit)
 *   onSubmit(values) - async; receives DB-shaped values
 *   submitting - boolean (parent controls)
 *   submitLabel - button text
 *   error - server error string to surface
 */
export default function ListingForm({
  initialValues,
  onSubmit,
  submitting = false,
  submitLabel = 'Save listing',
  error = '',
}) {
  const [v, setV] = useState({
    ...EMPTY,
    ...initialValues,
    specs: { ...EMPTY.specs, ...(initialValues?.specs || {}) },
  })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState(false)

  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }))
  const setSpec = (k) => (e) =>
    setV((s) => ({ ...s, specs: { ...s.specs, [k]: e.target.value } }))

  function handleSubmit(e) {
    e.preventDefault()
    setTouched(true)
    const errs = validate(v)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    // Normalize for the database.
    const cleanSpecs = {}
    if (v.specs.cpu) cleanSpecs.cpu = v.specs.cpu.trim()
    if (v.specs.ram_gb) cleanSpecs.ram_gb = Number(v.specs.ram_gb)
    if (v.specs.storage) cleanSpecs.storage = v.specs.storage.trim()
    if (v.specs.interconnect) cleanSpecs.interconnect = v.specs.interconnect.trim()

    onSubmit({
      title: v.title.trim(),
      gpu_model: v.gpu_model.trim(),
      gpu_count: parseInt(v.gpu_count, 10),
      vram_gb: parseInt(v.vram_gb, 10) || 0,
      price_per_hour: Number(Number(v.price_per_hour).toFixed(2)),
      region: v.region,
      description: v.description.trim(),
      status: v.status,
      specs: cleanSpecs,
    })
  }

  const Err = ({ name }) =>
    touched && errors[name] ? <p className="mt-1 text-xs text-ember">{errors[name]}</p> : null

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="label" htmlFor="title">
          Listing title
        </label>
        <input
          id="title"
          className="field"
          value={v.title}
          onChange={set('title')}
          placeholder="NVIDIA A100 80GB — single node"
        />
        <Err name="title" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="gpu_model">
            GPU model
          </label>
          <input
            id="gpu_model"
            className="field"
            value={v.gpu_model}
            onChange={set('gpu_model')}
            placeholder="NVIDIA A100 80GB"
          />
          <Err name="gpu_model" />
        </div>
        <div>
          <label className="label" htmlFor="region">
            Region
          </label>
          <select id="region" className="field" value={v.region} onChange={set('region')}>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="gpu_count">
            GPU count
          </label>
          <input
            id="gpu_count"
            type="number"
            min="1"
            className="field"
            value={v.gpu_count}
            onChange={set('gpu_count')}
          />
          <Err name="gpu_count" />
        </div>
        <div>
          <label className="label" htmlFor="vram_gb">
            VRAM per GPU (GB)
          </label>
          <input
            id="vram_gb"
            type="number"
            min="0"
            className="field"
            value={v.vram_gb}
            onChange={set('vram_gb')}
          />
          <Err name="vram_gb" />
        </div>
        <div>
          <label className="label" htmlFor="price">
            Price / GPU-hr (USD)
          </label>
          <input
            id="price"
            type="number"
            min="0"
            step="0.01"
            className="field"
            value={v.price_per_hour}
            onChange={set('price_per_hour')}
            placeholder="1.89"
          />
          <Err name="price_per_hour" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          className="field min-h-[90px] resize-y"
          value={v.description}
          onChange={set('description')}
          placeholder="What is this node good for? Any constraints buyers should know?"
        />
      </div>

      <fieldset className="rounded-xl border border-line p-5">
        <legend className="px-2 font-mono text-xs uppercase tracking-wider text-fog">
          Specs (optional)
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="cpu">
              CPU
            </label>
            <input id="cpu" className="field" value={v.specs.cpu} onChange={setSpec('cpu')} placeholder="AMD EPYC 7543" />
          </div>
          <div>
            <label className="label" htmlFor="ram">
              System RAM (GB)
            </label>
            <input id="ram" type="number" min="0" className="field" value={v.specs.ram_gb} onChange={setSpec('ram_gb')} placeholder="256" />
          </div>
          <div>
            <label className="label" htmlFor="storage">
              Storage
            </label>
            <input id="storage" className="field" value={v.specs.storage} onChange={setSpec('storage')} placeholder="2TB NVMe" />
          </div>
          <div>
            <label className="label" htmlFor="interconnect">
              Interconnect
            </label>
            <input id="interconnect" className="field" value={v.specs.interconnect} onChange={setSpec('interconnect')} placeholder="PCIe Gen4 / NVLink" />
          </div>
        </div>
      </fieldset>

      <div>
        <label className="label" htmlFor="status">
          Status
        </label>
        <select id="status" className="field sm:max-w-[220px]" value={v.status} onChange={set('status')}>
          <option value="active">Active — visible & bookable</option>
          <option value="paused">Paused — hidden from buyers</option>
        </select>
      </div>

      {error && (
        <p className="rounded-lg border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-ember">
          {error}
        </p>
      )}

      <button type="submit" disabled={submitting} className="btn-primary">
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
