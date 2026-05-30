import { useEffect, useRef } from 'react'
import siteConfig from '../config/site.js'

/**
 * Google AdSense display unit.
 *
 * Renders a responsive ad slot using the centralized publisher ID
 * (siteConfig.ads.adsensePublisherId). The loader script lives in
 * index.html. Do NOT render this component on checkout or dashboard
 * pages — ads belong on content pages only.
 *
 * Props:
 *   slot   - AdSense ad unit ID (create per-unit in your AdSense account)
 *   format - 'auto' (default) | 'fluid' | 'rectangle'
 */
export default function AdSenseBlock({ slot = '0000000000', format = 'auto', className = '' }) {
  const pushed = useRef(false)

  useEffect(() => {
    if (pushed.current) return
    pushed.current = true
    try {
      // eslint-disable-next-line no-extra-semi
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      /* adsbygoogle not ready (e.g. local dev / blocked) — safe to ignore */
    }
  }, [])

  return (
    <aside
      className={`container-x ${className}`}
      aria-label="Advertisement"
      role="complementary"
    >
      <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-line bg-ink-2/50">
        <p className="border-b border-line px-4 py-1.5 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-fog">
          Advertisement
        </p>
        <ins
          className="adsbygoogle"
          style={{ display: 'block', minHeight: 90 }}
          data-ad-client={siteConfig.ads.adsensePublisherId}
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  )
}
