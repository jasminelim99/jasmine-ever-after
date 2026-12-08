/**
 * One-time lifetime plan. Set `amount` (in ringgit) once the launch price is decided;
 * while it is null the site shows "Launch price announced soon".
 * Checkout is not connected yet: the payment provider is still to be chosen.
 */
export const pricing = {
  lifetime: {
    amount: null as number | null,
    currency: "MYR",
  },
};
