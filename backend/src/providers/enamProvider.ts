/** e-NAM (enam.gov.in) has no documented public REST API for mandi prices. */

export function getEnamMarketMeta() {
  return {
    enam: {
      status: 'fallback' as const,
      source: 'static-reference',
      message:
        'e-NAM does not publish a documented open API. Mandi prices are fetched from data.gov.in Agmarknet and stored in PostgreSQL. e-NAM integration would require SFAC/partner access.',
    },
  };
}