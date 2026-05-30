import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AdSenseBlock from '../components/AdSenseBlock.jsx'

// ============================================================
//  Article registry — single source of truth for the blog.
//  ARTICLES = metadata for all 30 posts (cards + sitemap).
//  BODIES   = full content for the 5 complete guides.
// ============================================================
export const ARTICLES = [
  { slug: 'what-is-ai-compute-rental', title: 'What Is AI Compute Rental?', category: 'Basics', readMins: 6, excerpt: 'Renting GPU compute means paying by the hour for powerful accelerators instead of buying hardware outright. Here is how it works and when it makes sense.' },
  { slug: 'how-to-rent-gpu-power-for-ai-training', title: 'How to Rent GPU Power for AI Training', category: 'Guides', readMins: 7, excerpt: 'A practical walkthrough of finding, reserving, and connecting to a rented GPU so you can start a training run in minutes.' },
  { slug: 'best-gpus-for-ai-workloads', title: 'Best GPUs for AI Workloads', category: 'Hardware', readMins: 8, excerpt: 'From the H100 to the RTX 4090, a tour of the GPUs that matter for training, fine-tuning, inference, and rendering.' },
  { slug: 'h100-vs-rtx-4090-for-ai', title: 'H100 vs RTX 4090 for AI', category: 'Hardware', readMins: 7, excerpt: 'The data-center H100 and the prosumer RTX 4090 serve very different needs. We compare memory, throughput, and cost per result.' },
  { slug: 'how-home-gpu-owners-can-monetize-idle-hardware', title: 'How Home GPU Owners Can Monetize Idle Hardware', category: 'Earning', readMins: 7, excerpt: 'If your GPU sits idle between jobs, you can rent it out and earn passive income. Here is how to get started safely.' },
  { slug: 'ai-compute-rental-for-startups', title: 'AI Compute Rental for Startups', category: 'Business', readMins: 6, excerpt: 'Cloud bills can sink an early-stage AI startup. Renting compute on demand keeps burn low while you find product-market fit.' },
  { slug: 'gpu-cloud-vs-decentralized-gpu-rental', title: 'GPU Cloud vs Decentralized GPU Rental', category: 'Industry', readMins: 7, excerpt: 'Hyperscaler clouds and peer-to-peer GPU marketplaces both rent compute, but differ in price, flexibility, and trust. A side-by-side look.' },
  { slug: 'how-much-does-ai-compute-cost', title: 'How Much Does AI Compute Cost?', category: 'Costs', readMins: 6, excerpt: 'GPU rental is priced per hour, but total cost depends on hardware, runtime, and utilization. We break down the math.' },
  { slug: 'renting-gpus-for-stable-diffusion', title: 'Renting GPUs for Stable Diffusion', category: 'Use Cases', readMins: 6, excerpt: 'Which GPUs and settings give the best price-to-performance for generating images with Stable Diffusion and similar models.' },
  { slug: 'renting-gpus-for-llm-fine-tuning', title: 'Renting GPUs for LLM Fine-Tuning', category: 'Use Cases', readMins: 7, excerpt: 'Fine-tuning an LLM does not always need a cluster. A guide to picking the right rented GPU for LoRA and full fine-tunes.' },
  { slug: 'how-to-choose-gpu-compute-for-machine-learning', title: 'How to Choose GPU Compute for Machine Learning', category: 'Guides', readMins: 7, excerpt: 'VRAM, throughput, interconnect, and budget all shape the right GPU for a task. A simple decision framework.' },
  { slug: 'ai-infrastructure-guide-for-small-businesses', title: 'AI Infrastructure Guide for Small Businesses', category: 'Business', readMins: 8, excerpt: 'A plain-English guide to standing up AI infrastructure for a small business without overspending on hardware.' },
  { slug: 'is-renting-gpu-compute-safe', title: 'Is Renting GPU Compute Safe?', category: 'Safety', readMins: 6, excerpt: 'What you should know about data isolation, security, and trust when renting GPU compute from a marketplace.' },
  { slug: 'how-to-prepare-your-gpu-rig-for-rental', title: 'How to Prepare Your GPU Rig for Rental', category: 'Guides', readMins: 7, excerpt: 'Turning a home GPU rig into a rentable node: drivers, networking, isolation, and a reliability checklist.' },
  { slug: 'best-practices-for-remote-gpu-access', title: 'Best Practices for Remote GPU Access', category: 'Guides', readMins: 6, excerpt: 'Best practices for connecting to rented GPUs over SSH and Jupyter, keeping sessions secure and reproducible.' },
  { slug: 'what-is-vram-and-why-it-matters-for-ai', title: 'What Is VRAM and Why It Matters for AI?', category: 'Basics', readMins: 5, excerpt: 'VRAM determines the size of the models and batches you can run. Here is why it is often the first spec to check.' },
  { slug: 'cuda-cores-explained-for-beginners', title: 'CUDA Cores Explained for Beginners', category: 'Basics', readMins: 5, excerpt: 'A beginner-friendly explanation of CUDA cores, what they do, and how they relate to AI performance.' },
  { slug: 'h100-rental-cost-guide', title: 'H100 Rental Cost Guide', category: 'Costs', readMins: 6, excerpt: 'What it costs to rent an NVIDIA H100 by the hour, and how to estimate the price of a training run.' },
  { slug: 'rtx-4090-rental-cost-guide', title: 'RTX 4090 Rental Cost Guide', category: 'Costs', readMins: 5, excerpt: 'The RTX 4090 is the budget workhorse of AI rental. A guide to its hourly cost and ideal workloads.' },
  { slug: 'a100-vs-h100-for-ai-training', title: 'A100 vs H100 for AI Training', category: 'Hardware', readMins: 7, excerpt: 'The A100 and H100 are both data-center staples. We compare them for training throughput, memory, and value.' },
  { slug: 'how-startups-can-reduce-ai-infrastructure-costs', title: 'How Startups Can Reduce AI Infrastructure Costs', category: 'Business', readMins: 7, excerpt: 'Concrete tactics startups use to cut AI infrastructure spend, from on-demand capacity to right-sizing GPUs.' },
  { slug: 'ai-compute-marketplace-trends', title: 'AI Compute Marketplace Trends', category: 'Industry', readMins: 6, excerpt: 'Where the GPU rental market is heading: pricing pressure, new hardware, and the rise of distributed compute.' },
  { slug: 'risks-of-peer-to-peer-gpu-rental', title: 'Risks of Peer-to-Peer GPU Rental', category: 'Safety', readMins: 6, excerpt: 'Peer-to-peer GPU rental unlocks cheaper compute but carries risks. How to evaluate and mitigate them.' },
  { slug: 'how-to-compare-gpu-rental-offers', title: 'How to Compare GPU Rental Offers', category: 'Guides', readMins: 6, excerpt: 'Hourly price is not everything. How to compare GPU rental offers on VRAM, interconnect, region, and reliability.' },
  { slug: 'ai-compute-for-computer-vision', title: 'AI Compute for Computer Vision', category: 'Use Cases', readMins: 6, excerpt: 'Choosing compute for computer-vision training and inference, from object detection to video models.' },
  { slug: 'ai-compute-for-llm-inference', title: 'AI Compute for LLM Inference', category: 'Use Cases', readMins: 7, excerpt: 'Serving large language models efficiently: which GPUs, batching strategies, and cost trade-offs to consider.' },
  { slug: 'gpu-rental-for-data-scientists', title: 'GPU Rental for Data Scientists', category: 'Use Cases', readMins: 6, excerpt: 'How data scientists can use on-demand GPUs for experiments, sweeps, and reproducible research.' },
  { slug: 'how-to-estimate-ai-training-costs', title: 'How to Estimate AI Training Costs', category: 'Costs', readMins: 6, excerpt: 'A simple method to estimate the cost of a training run before you spend a dollar on compute.' },
  { slug: 'ai-compute-rental-faq', title: 'AI Compute Rental FAQ', category: 'Basics', readMins: 6, excerpt: 'Answers to the most common questions about renting and providing GPU compute on a marketplace.' },
  { slug: 'future-of-distributed-ai-compute', title: 'Future of Distributed AI Compute', category: 'Industry', readMins: 7, excerpt: 'Distributed and decentralized GPU networks could reshape how AI compute is bought and sold. What to expect.' },
]

// Full content for the 5 complete guides.
export const BODIES = {
  'what-is-ai-compute-rental': {
    intro:
      'AI compute rental is the practice of paying for short-term access to high-performance GPUs rather than purchasing them. Instead of spending tens of thousands of dollars on hardware that may sit idle, you reserve exactly the accelerator you need, for exactly as long as you need it, and pay by the hour.',
    sections: [
      { heading: 'The basic idea', paragraphs: [
        'Modern AI workloads — training neural networks, fine-tuning language models, generating images, serving inference — depend on GPUs. A single data-center GPU can cost the price of a car, and demand for the newest models often outstrips supply. Renting solves both problems: you get on-demand access to current hardware without the capital outlay or the procurement wait.',
        'On a marketplace like OpenTencor AI, providers list GPUs with an hourly rate. Buyers browse, reserve a node, run their workload, and release it. Billing stops when the instance does.' ] },
      { heading: 'Why rent instead of buy', paragraphs: [
        'Buying makes sense only when your utilization is consistently high. Most teams have spiky demand: a heavy training week followed by quiet periods. A GPU you own still depreciates while it sits idle. Renting converts a large fixed cost into a variable one that tracks actual usage.' ],
        bullets: [
          'No capital expenditure or depreciation to manage.',
          'Access to the latest hardware as it becomes available.',
          'Scale up for a big run, then scale back to zero.',
          'Avoid the lead time of buying and racking servers.',
        ] },
      { heading: 'How a rental works end to end', paragraphs: [
        'You pick a listing, choose how many hours to reserve, and pay through a secure checkout. The platform provisions the instance and gives you connection details — typically SSH or a Jupyter endpoint. You pull your container or environment, mount storage, and run. When finished, you tear the instance down and the attached storage is wiped, keeping each rental isolated.' ] },
      { heading: 'What you can run', paragraphs: [
        'Almost any GPU-accelerated workload fits: training and fine-tuning models, batch inference, diffusion image generation, 3D rendering, scientific simulation, and data processing. The right GPU depends on the job — memory-hungry training wants high-VRAM data-center cards, while prototyping is happy on a prosumer GPU.' ] },
      { heading: 'Is it right for you?', paragraphs: [
        'If your GPU needs are intermittent, exploratory, or growing unpredictably, renting almost always wins on cost and flexibility. If you run the same heavy workload around the clock for years, owning may eventually pay off — but even then, many teams rent for burst capacity on top of what they own.' ] },
    ],
    takeaways: [
      'Compute rental trades a big fixed cost for a small variable one.',
      'You pay only for the hours your instance runs.',
      'It is ideal for spiky, exploratory, or scaling workloads.',
      'Match the GPU to the job rather than over-buying.',
    ],
  },

  'how-to-rent-gpu-power-for-ai-training': {
    intro:
      'Getting a training run onto a rented GPU is faster than most people expect. This guide walks through the whole process, from choosing hardware to shutting the instance down, so there are no surprises on your first rental.',
    sections: [
      { heading: 'Step 1 — Size your workload', paragraphs: [
        'Before browsing, estimate two things: how much GPU memory your model and batch size require, and roughly how long the run will take. VRAM is the hard constraint — if your model does not fit, the job will not run. A rough rule is that full-precision training needs several times the memory of the model parameters; mixed precision and techniques like gradient checkpointing reduce that.' ] },
      { heading: 'Step 2 — Choose a listing', paragraphs: [
        'Filter the marketplace by GPU model, VRAM, region, and price. For most fine-tuning, a single A100 80GB or H100 is plenty. Large distributed training benefits from multi-GPU nodes with NVLink. For prototyping, an RTX 4090 keeps costs low. Closer regions reduce latency when you upload data.' ] },
      { heading: 'Step 3 — Reserve and pay', paragraphs: [
        'Pick the number of hours and confirm. The compute subtotal and the platform fee are shown before you pay, so the total is never a surprise. Payment is collected securely through Stripe, and the booking appears in your dashboard.' ] },
      { heading: 'Step 4 — Connect and run', paragraphs: [
        'Once provisioned, you receive connection details. Connect over SSH or open a Jupyter session, pull your container or set up your environment, and attach any storage. Start with a short smoke test — a few training steps — to confirm everything works before committing to the full run.' ],
        bullets: [
          'Use a container image to make the environment reproducible.',
          'Stream logs and checkpoints to durable storage you control.',
          'Run a tiny test job first to catch setup issues cheaply.',
        ] },
      { heading: 'Step 5 — Monitor and release', paragraphs: [
        'Watch GPU utilization; if it is low, your job may be bottlenecked on data loading or CPU rather than the GPU. When training finishes and your checkpoints are safely saved, tear the instance down so billing stops. Storage on the rental is wiped at teardown.' ] },
    ],
    takeaways: [
      'Estimate VRAM and runtime before you book.',
      'Match GPU type to the scale of your run.',
      'Always smoke-test before the full job.',
      'Save checkpoints externally and release promptly.',
    ],
  },

  'best-gpus-for-ai-workloads': {
    intro:
      'There is no single best GPU for AI — only the best fit for a given workload and budget. Here is how the most common accelerators on the market compare, and where each one shines.',
    sections: [
      { heading: 'NVIDIA H100', paragraphs: [
        'The H100 is the current data-center flagship for large-scale training and high-throughput inference. With 80GB of high-bandwidth memory and, on SXM nodes, fast NVLink interconnect, it excels at distributed training of large models. It is the most expensive to rent, so it is best reserved for jobs that genuinely need its throughput.' ] },
      { heading: 'NVIDIA A100', paragraphs: [
        'The A100 (40GB or 80GB) remains a workhorse for training and fine-tuning. It offers excellent memory capacity and strong throughput at a lower hourly rate than the H100, making it a sweet spot for mid-size training and most fine-tuning tasks.' ] },
      { heading: 'NVIDIA L40S', paragraphs: [
        'The L40S, with 48GB of memory, is a cost-effective choice for inference, diffusion image generation, and rendering. It delivers a strong price-to-performance ratio for workloads that do not require the absolute peak training throughput.' ] },
      { heading: 'NVIDIA RTX 4090', paragraphs: [
        'The 24GB RTX 4090 is the budget favorite for development, prototyping, smaller models, and single-GPU experiments. It is inexpensive to rent and surprisingly capable, though its memory ceiling and lack of data-center features limit large training jobs.' ] },
      { heading: 'Choosing among them', paragraphs: [
        'Start from your memory requirement, then weigh throughput against hourly cost. Paying more per hour for a faster GPU can be cheaper overall if it finishes the job in far less time — what matters is cost per result, not cost per hour.' ],
        bullets: [
          'Large distributed training: H100 SXM multi-GPU.',
          'Fine-tuning and mid-size training: A100 80GB.',
          'Inference and image generation: L40S.',
          'Prototyping and small models: RTX 4090.',
        ] },
    ],
    takeaways: [
      'There is no universal best GPU — fit beats raw power.',
      'Check VRAM first, then throughput, then price.',
      'Optimize for cost per result, not cost per hour.',
    ],
  },

  'h100-vs-rtx-4090-for-ai': {
    intro:
      'The H100 and the RTX 4090 sit at opposite ends of the GPU spectrum. One is a data-center accelerator built for large-scale AI; the other is a consumer card that punches above its weight. Knowing when to use each saves real money.',
    sections: [
      { heading: 'Memory and scale', paragraphs: [
        'The H100 ships with 80GB of high-bandwidth memory, while the RTX 4090 has 24GB. That gap decides which models fit. Large models, big batches, and long context windows need the H100. Smaller models, LoRA fine-tunes, and prototyping fit comfortably on a 4090.' ] },
      { heading: 'Throughput and interconnect', paragraphs: [
        'The H100 offers far higher training throughput and, on SXM nodes, NVLink for fast multi-GPU communication — essential for distributed training. The 4090 has no NVLink and is meant to be used as a single card, which limits how it scales across multiple GPUs.' ] },
      { heading: 'Cost per result', paragraphs: [
        'The 4090 is dramatically cheaper per hour, but the H100 can finish demanding jobs many times faster. For a heavy training run, the expensive-per-hour H100 can be cheaper in total. For light, intermittent work, the 4090 wins easily. Always compare the full job cost, not the hourly rate.' ] },
      { heading: 'When to pick each', paragraphs: [
        'Reach for the H100 when memory or throughput is the bottleneck, when you are training at scale, or when turnaround time matters. Reach for the 4090 when you are developing, debugging, running small models, or keeping costs minimal during exploration.' ],
        bullets: [
          'H100: large training, fine-tuning big models, fast turnaround, multi-GPU.',
          'RTX 4090: prototyping, small models, LoRA, cost-sensitive experiments.',
        ] },
    ],
    takeaways: [
      'The H100 wins on memory, throughput, and scaling.',
      'The RTX 4090 wins on price and accessibility.',
      'Compare total job cost, not the per-hour rate.',
    ],
  },

  'how-home-gpu-owners-can-monetize-idle-hardware': {
    intro:
      'A capable GPU is a productive asset even when you are not using it. By listing idle hardware on a compute marketplace, owners can earn income from the hours their cards would otherwise sit dark. Here is how to do it well.',
    sections: [
      { heading: 'Why idle GPUs are worth renting out', paragraphs: [
        'High-end GPUs spend most of their lives idle — overnight, during the workday, between projects. Demand for AI compute, meanwhile, is high and often unmet by traditional clouds. Matching that idle supply with paying demand turns a sunk cost into recurring revenue.' ] },
      { heading: 'Getting started', paragraphs: [
        'Create a provider profile and connect a payout account so earnings can be transferred to you. Then list each machine with its GPU model, count, memory, CPU, storage, and region, and set an hourly rate. You control availability, so you can open your hardware only during hours that suit you and pause any listing instantly.' ],
        bullets: [
          'List accurate specs so buyers know what they are getting.',
          'Price competitively against similar listings.',
          'Define availability windows that fit your own usage.',
          'Keep the machine reliable and online during those windows.',
        ] },
      { heading: 'How payouts work', paragraphs: [
        'When a rental completes, your earnings are transferred to your connected account. On OpenTencor AI the provider keeps their full hourly rate — the platform fee is charged to the buyer, not deducted from you. Earnings settle on the payment processor’s normal schedule.' ] },
      { heading: 'Staying safe and reliable', paragraphs: [
        'Treat rented sessions as untrusted: isolate them from your personal files and network, keep drivers and the host updated, and use the platform’s isolation so storage is wiped between rentals. Reliability builds reputation, which in turn drives more bookings.' ] },
      { heading: 'Setting expectations', paragraphs: [
        'Earnings depend on your hardware, your rate, and utilization — the share of the month your GPU is actually booked. A popular, well-priced card in a high-demand region earns more than a niche one. Start with a fair rate, watch demand, and adjust.' ] },
    ],
    takeaways: [
      'Idle GPUs can generate passive income.',
      'List accurate specs and price competitively.',
      'You keep your full rate; the fee is charged to buyers.',
      'Isolation and reliability protect you and grow bookings.',
    ],
  },
}

export function getArticle(slug) {
  const meta = ARTICLES.find((a) => a.slug === slug)
  if (!meta) return null
  return { ...meta, body: BODIES[slug] || null }
}

const CATEGORIES = ['All', ...Array.from(new Set(ARTICLES.map((a) => a.category)))]

export default function Blog() {
  const [category, setCategory] = useState('All')

  useEffect(() => {
    document.title = 'Blog — OpenTencor AI | GPU compute guides & insights'
  }, [])

  const visible = useMemo(
    () => (category === 'All' ? ARTICLES : ARTICLES.filter((a) => a.category === category)),
    [category]
  )

  return (
    <section className="section pt-16">
      <div className="container-x">
        <p className="eyebrow">Blog</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-extrabold sm:text-5xl">
          Guides to renting and providing GPU compute
        </h1>
        <p className="mt-4 max-w-2xl text-mist">
          Practical, jargon-light articles on AI hardware, costs, and getting the most from on-demand
          GPUs — for buyers and providers alike.
        </p>

        {/* Category filter */}
        <div className="mt-8 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                category === c ? 'border-signal text-signal' : 'border-line text-fog hover:text-mist'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((a) => (
            <Link key={a.slug} to={`/blog/${a.slug}`} className="card card-hover flex flex-col p-6">
              <span className="badge self-start">{a.category}</span>
              <h2 className="mt-4 font-display text-lg font-bold leading-snug text-snow">
                {a.title}
              </h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-fog">{a.excerpt}</p>
              <div className="mt-5 flex items-center justify-between font-mono text-xs text-fog">
                <span>{a.readMins} min read</span>
                <span className="text-signal">Read →</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Ad — content page, allowed */}
        <div className="mt-14">
          <AdSenseBlock />
        </div>
      </div>
    </section>
  )
}
