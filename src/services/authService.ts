import { Farmer, Location } from '../types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  location: Location;
  farmSize: number;
  experience: number;
  language: 'en' | 'hi' | 'pa' | 'regional';
}

export interface AuthResponse {
  message: string;
  farmer?: Farmer;
}

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

const TOKEN_KEY = 'krishimitra_auth_token';
const FARMER_KEY = 'krishimitra_current_user';

export class AuthService {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem(TOKEN_KEY);
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private async parseApiResponse(res: Response): Promise<AuthResponse> {
    let data: Record<string, unknown> = {};
    try {
      data = await res.json();
    } catch {
      return { message: 'Unexpected server response' };
    }

    if (!res.ok) {
      return { message: (data.message as string) || 'Request failed' };
    }

    if (data.token && typeof data.token === 'string') {
      localStorage.setItem(TOKEN_KEY, data.token);
    }

    if (data.farmer) {
      const farmer = this.normalizeFarmer(data.farmer as Record<string, unknown>);
      localStorage.setItem(FARMER_KEY, JSON.stringify(farmer));
      return { message: (data.message as string) || 'Success', farmer };
    }

    return { message: (data.message as string) || 'Success' };
  }

  private normalizeFarmer(raw: Record<string, unknown>): Farmer {
    const location = raw.location as Location;
    return {
      id: String(raw.id),
      name: String(raw.name),
      email: String(raw.email),
      phone: String(raw.phone),
      location: {
        ...location,
        coordinates: location?.coordinates || { lat: 0, lng: 0 },
      },
      language: raw.language as Farmer['language'],
      farmSize: Number(raw.farmSize),
      experience: Number(raw.experience),
      soil: raw.soil as Farmer['soil'],
      createdAt: new Date(raw.createdAt as string),
    };
  }

  async fetchProfile(): Promise<Farmer | null> {
    try {
      const res = await fetch(`${API_BASE}/api/profile`, { headers: this.getAuthHeaders() });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.farmer) return null;
      const farmer = this.normalizeFarmer(data.farmer as Record<string, unknown>);
      localStorage.setItem(FARMER_KEY, JSON.stringify(farmer));
      return farmer;
    } catch {
      return null;
    }
  }

  async saveSoilToProfile(soil: NonNullable<Farmer['soil']>): Promise<AuthResponse> {
    const current = this.getCurrentUser();
    if (!current) {
      return { message: 'Please log in to save soil readings to your profile.' };
    }
    try {
      const res = await fetch(`${API_BASE}/api/profile`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ soil }),
      });
      return await this.parseApiResponse(res);
    } catch {
      return { message: 'Could not save soil data.' };
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await this.parseApiResponse(res);
    } catch {
      return { message: 'Registration failed. Please try again.' };
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      return await this.parseApiResponse(res);
    } catch {
      return { message: 'Login failed. Please try again.' };
    }
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(FARMER_KEY);
  }

  getCurrentUser(): Farmer | null {
    const userData = localStorage.getItem(FARMER_KEY);
    if (!userData) {
      return null;
    }
    try {
      const raw = JSON.parse(userData);
      return this.normalizeFarmer(raw);
    } catch {
      return null;
    }
  }

  async updateFarmerProfile(updatedFarmer: Farmer): Promise<AuthResponse> {
    try {
      const res = await fetch(`${API_BASE}/api/profile`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          name: updatedFarmer.name,
          phone: updatedFarmer.phone,
          location: updatedFarmer.location,
          farmSize: updatedFarmer.farmSize,
          experience: updatedFarmer.experience,
          language: updatedFarmer.language,
          soil: updatedFarmer.soil,
        }),
      });
      return await this.parseApiResponse(res);
    } catch {
      return { message: 'Profile update failed. Please try again.' };
    }
  }

  /** @deprecated No backend list endpoint; returns current user only if logged in */
  getAllFarmers(): Farmer[] {
    const user = this.getCurrentUser();
    return user ? [user] : [];
  }

  async deleteFarmer(farmerId: string): Promise<AuthResponse> {
    const current = this.getCurrentUser();
    if (!current || current.id !== farmerId) {
      return { message: 'Farmer not found' };
    }
    try {
      const res = await fetch(`${API_BASE}/api/auth/account`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });
      const result = await this.parseApiResponse(res);
      if (res.ok) {
        this.logout();
      }
      return result;
    } catch {
      return { message: 'Account deletion failed. Please try again.' };
    }
  }
}