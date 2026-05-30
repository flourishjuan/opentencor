// ============================================================
//  Superseded by src/lib/stripeActions.js (Phase 5).
//  Kept as a thin compatibility shim so older imports keep working.
// ============================================================
export {
  rentGpu as startCheckout,
  startProviderOnboarding as startConnectOnboarding,
  createBooking,
  createCheckoutSession,
  createConnectAccount,
  createOnboardingLink,
} from './stripeActions.js'
export { default } from './stripeActions.js'
