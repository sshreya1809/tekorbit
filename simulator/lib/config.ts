/** Simulator settings from the environment (simulator/.env, created by `npm run init`). Fails fast when missing. */
const need = (name: string): string => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in simulator/.env (run "npm run init" in simulator/).`);
  return v;
};

export const config = {
  get tekorbitUrl() {
    const url = process.env.TEKORBIT_URL?.trim();
    // Hosted demo: never fall back to localhost (webhooks would silently go nowhere).
    if (!url && process.env.DEMO_PUBLIC === '1') throw new Error('DEMO_PUBLIC=1 requires TEKORBIT_URL (the TekOrbit https URL).');
    return (url || 'http://127.0.0.1:8787').replace(/\/$/, '');
  },
  get tenantId() { return process.env.TENANT_ID ?? 'tenant-demo'; },
  get webhookSecret() { return need('TEKION_WEBHOOK_SECRET'); },
  get writebackSecret() { return need('DMS_WRITEBACK_SECRET'); },
};

/** Dealerships (rooftops) known to TekOrbit's demo tenant. */
export const ROOFTOPS = [
  { id: 'rt-riverside', name: 'Riverside Toyota (demo)', tz: 'America/Los_Angeles', makes: ['Toyota', 'Tesla'] },
  { id: 'rt-lakeside', name: 'Lakeside Honda (demo)', tz: 'America/Chicago', makes: ['Honda', 'Ford'] },
] as const;
