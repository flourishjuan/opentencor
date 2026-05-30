import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ARTICLES, getArticle } from './Blog.jsx'
import AdSenseBlock from '../components/AdSenseBlock.jsx'

function NotFound() {
  return (
    <section className="section pt-24">
      <div className="container-x max-w-lg text-center">
        <p className="eyebrow mx-auto">Not found</p>
        <h1 className="mt-4 text-3xl font-bold">Article not found</h1>
        <p className="mt-4 text-mist">This article doesn&apos;t exist or has moved.</p>
        <Link to="/blog" className="btn-primary mt-8">
          Back to the blog
        </Link>
      </div>
    </section>
  )
}

export default function Article() {
  const { slug } = useParams()
  const article = getArticle(slug)

  useEffect(() => {
    if (article) {
      document.title = `${article.title} — OpenTencor AI`
      const meta = document.querySelector('meta[name="description"]')
      if (meta) meta.setAttribute('content', article.excerpt)
    }
  }, [article])

  if (!article) return <NotFound />

  const { title, category, readMins, excerpt, body } = article
  const related = ARTICLES.filter((a) => a.slug !== slug && a.category === category).slice(0, 3)
  const fallbackRelated = ARTICLES.filter((a) => a.slug !== slug).slice(0, 3)
  const relatedList = related.length ? related : fallbackRelated

  return (
    <article className="section pt-16">
      <div className="container-x max-w-3xl">
        <Link to="/blog" className="text-sm text-fog hover:text-snow">
          ← All articles
        </Link>

        <header className="mt-6">
          <div className="flex items-center gap-3 font-mono text-xs text-fog">
            <span className="badge">{category}</span>
            <span>{readMins} min read</span>
          </div>
          <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] sm:text-5xl">
            {title}
          </h1>
        </header>

        {body ? (
          <>
            <p className="mt-8 text-lg leading-relaxed text-mist">{body.intro}</p>

            {/* Ad — substantial content page, allowed */}
            <div className="my-10">
              <AdSenseBlock />
            </div>

            {body.sections.map((s, i) => (
              <section key={s.heading} className="mt-10">
                <h2 className="text-2xl font-bold">{s.heading}</h2>
                {s.paragraphs.map((p, j) => (
                  <p key={j} className="mt-4 leading-relaxed text-mist">
                    {p}
                  </p>
                ))}
                {s.bullets && (
                  <ul className="mt-4 space-y-2">
                    {s.bullets.map((b, k) => (
                      <li key={k} className="flex gap-3 text-mist">
                        <span className="mt-1 text-signal" aria-hidden="true">
                          •
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {/* A second ad mid-article */}
                {i === 1 && (
                  <div className="my-10">
                    <AdSenseBlock />
                  </div>
                )}
              </section>
            ))}

            {body.takeaways && (
              <div className="card mt-12 p-7">
                <h2 className="text-lg font-bold">Key takeaways</h2>
                <ul className="mt-4 space-y-2">
                  {body.takeaways.map((t, i) => (
                    <li key={i} className="flex gap-3 text-mist">
                      <span className="mt-0.5 text-signal" aria-hidden="true">
                        ✓
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          // Summary view for guides not yet fully published (no ads on thin pages).
          <>
            <p className="mt-8 text-lg leading-relaxed text-mist">{excerpt}</p>
            <div className="card mt-8 p-7">
              <h2 className="text-lg font-bold">Full guide in progress</h2>
              <p className="mt-3 text-sm leading-relaxed text-fog">
                We&apos;re actively publishing the complete version of this guide. In the meantime,
                explore our other articles or jump straight into the marketplace.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link to="/marketplace" className="btn-primary">
                  Browse GPUs
                </Link>
                <Link to="/blog" className="btn-outline">
                  More articles
                </Link>
              </div>
            </div>
          </>
        )}

        {/* CTA */}
        <div className="mt-12 rounded-3xl border border-line bg-ink-2 p-8 text-center">
          <h2 className="text-2xl font-bold">Put this into practice</h2>
          <p className="mx-auto mt-3 max-w-md text-fog">
            Rent the right GPU by the hour, or earn from your own idle hardware.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/marketplace" className="btn-primary">
              Open the marketplace
            </Link>
            <Link to="/list-gpu" className="btn-outline">
              List your GPU
            </Link>
          </div>
        </div>

        {/* Related */}
        <div className="mt-14">
          <h2 className="text-lg font-bold">Related reading</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {relatedList.map((a) => (
              <Link key={a.slug} to={`/blog/${a.slug}`} className="card card-hover p-5">
                <span className="badge self-start">{a.category}</span>
                <h3 className="mt-3 font-display text-base font-bold leading-snug text-snow">
                  {a.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
