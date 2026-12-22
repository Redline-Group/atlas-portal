// The proxy's settings, read on each use so a test can change them.
const positive = (raw: string | undefined, fallback: number): number => {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const alchemyKey = (): string => process.env.ALCHEMY_API_KEY?.trim() ?? "";
export const callsPerMinute = (): number => positive(process.env.RPC_PROXY_CALLS_PER_MINUTE, 60);
export const callsPerDay = (): number => positive(process.env.RPC_PROXY_CALLS_PER_DAY, 20_000);

export const RPC_TOKEN_TTL_HOURS = 18;
export const MAX_ACTIVE_RPC_TOKENS = 50;
