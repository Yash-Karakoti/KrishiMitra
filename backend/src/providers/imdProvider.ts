/**
 * IMD operates a documented API (api.imd.gov.in) but access requires registration,
 * a server-bound API key, and a JWT bearer token — unsuitable for local hackathon dev
 * unless credentials are provisioned. This adapter enriches metadata when configured.
 */

import { env } from '../config/env.js';

export type ImdSupplementStatus =
  | { status: 'disabled'; reason: string }
  | { status: 'unavailable'; reason: string }
  | { status: 'active'; stationName?: string; note: string };

export interface ImdContext {
  imd: ImdSupplementStatus;
}

async function fetchImdJwt(): Promise<string | null> {
  if (!env.IMD_API_EMAIL || !env.IMD_API_PASSWORD) {
    return env.IMD_ACCESS_TOKEN ?? null;
  }

  const response = await fetch('https://api.imd.gov.in/api/oauth/token.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: env.IMD_API_EMAIL,
      password: env.IMD_API_PASSWORD,
    }),
  });

  if (!response.ok) return null;
  const body = (await response.json()) as { access_token?: string };
  return body.access_token ?? null;
}

/** Returns IMD context for API meta — does not replace OpenWeather numerical fields. */
export async function getImdSupplement(lat: number, lng: number): Promise<ImdContext> {
  if (!env.IMD_API_KEY) {
    return {
      imd: {
        status: 'disabled',
        reason:
          'IMD API key not configured. Forecast numbers come from OpenWeatherMap only (see meta.provider).',
      },
    };
  }

  const token = await fetchImdJwt();
  if (!token) {
    return {
      imd: {
        status: 'unavailable',
        reason: 'IMD JWT token missing or login failed; using OpenWeatherMap data only.',
      },
    };
  }

  // Nearest-station lookup would use cityforecast_mapping in production.
  // Without a station id resolved from lat/lng, we record that IMD auth succeeded but supplement is partial.
  void lat;
  void lng;

  try {
    const mappingUrl = 'https://api.imd.gov.in/api/v1/cityforecast_mapping';
    const response = await fetch(mappingUrl, {
      headers: {
        'X-API-KEY': env.IMD_API_KEY,
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return {
        imd: {
          status: 'unavailable',
          reason: `IMD mapping call failed (${response.status}); numerical forecast from OpenWeatherMap.`,
        },
      };
    }

    return {
      imd: {
        status: 'active',
        note:
          'IMD credentials verified. Daily numeric forecast remains from OpenWeatherMap until nearest-station resolution is implemented.',
      },
    };
  } catch {
    return {
      imd: {
        status: 'unavailable',
        reason: 'IMD network error; using OpenWeatherMap data only.',
      },
    };
  }
}