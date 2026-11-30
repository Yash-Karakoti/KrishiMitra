import { DetectionRecord, DetectionResult } from '../types';

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export class PestDetectionService {
  async detectFromFile(file: File, userId?: string, cropType?: string): Promise<DetectionRecord> {
    if (!userId) {
      throw new Error('Please log in to use pest detection.');
    }

    const form = new FormData();
    form.append('image', file);
    if (cropType) form.append('cropType', cropType);

    const token = localStorage.getItem('krishimitra_auth_token');
    const res = await fetch(`${API_BASE}/api/pest/detect`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((err as { message?: string }).message || 'Detection failed');
    }

    const data = await res.json();
    const imageUrl = URL.createObjectURL(file);

    return {
      id: data.id,
      userId: data.userId,
      imageUrl,
      cropType: data.cropType,
      createdAt: new Date(data.createdAt),
      result: this.mapResult(data.result),
    };
  }

  async getHistory(userId?: string): Promise<DetectionRecord[]> {
    if (!userId) return [];

    const token = localStorage.getItem('krishimitra_auth_token');
    const res = await fetch(`${API_BASE}/api/pest/history`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!res.ok) return [];

    const data = await res.json();
    return (data.history ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id),
      userId: String(row.userId),
      imageUrl: '',
      cropType: row.cropType as string | undefined,
      createdAt: new Date(row.createdAt as string),
      result: this.mapResult(row.result as Record<string, unknown>),
    }));
  }

  private mapResult(raw: Record<string, unknown>): DetectionResult {
    return {
      model: String(raw.model),
      label: String(raw.label),
      displayName: String(raw.displayName),
      modelReportedConfidence: Number(raw.modelReportedConfidence ?? raw.confidence ?? 0),
      category: raw.category as DetectionResult['category'],
      pestInfo: raw.pestInfo as DetectionResult['pestInfo'],
    };
  }
}