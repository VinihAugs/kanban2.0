import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe() {
  if (_stripe) return _stripe;

  const apiKey = process.env.STRIPE_API_KEY;
  if (!apiKey) {
    // Importante: não estourar o build quando variáveis não estão setadas localmente.
    // Quando a função for realmente usada (runtime), ela deve existir.
    throw new Error("STRIPE_API_KEY não configurada");
  }

  _stripe = new Stripe(apiKey, {
    apiVersion: "2025-12-15.clover",
    typescript: true,
  });

  return _stripe;
}
