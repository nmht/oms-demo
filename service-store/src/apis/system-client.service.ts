import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface SuccessEnvelope<T> {
  success: boolean;
  message: string;
  result: T;
}

@Injectable()
export class SystemClientService {
  private readonly logger = new Logger(SystemClientService.name);
  private readonly baseUrl: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl =
      process.env.SERVICE_SYSTEM_URL ||
      this.config.get<string>('SERVICE_SYSTEM_URL') ||
      'http://service-system:3000';
  }

  private async safeFetch<T>(url: string, init?: RequestInit): Promise<T | null> {
    try {
      const res = await fetch(url, init);
      if (!res.ok) {
        this.logger.warn(`SystemClient HTTP ${res.status} for ${url}`);
        return null;
      }
      const json = (await res.json()) as SuccessEnvelope<T> | any;
      // Accept both enveloped and raw responses
      if (json && typeof json === 'object' && 'result' in json) {
        return (json as SuccessEnvelope<T>).result;
      }
      return json as T;
    } catch (e) {
      this.logger.error(`SystemClient error for ${url}:`, e as any);
      return null;
    }
  }

  async getStoreIdByCode(code: string): Promise<string | null> {
    // Exact match via regex ^code$
    const url = `${this.baseUrl}/stores?filter[code]=^${encodeURIComponent(
      code,
    )}$&limit=1`;
    const res = await this.safeFetch<{
      data: Array<{ _id: string; code: string }>;
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>(url);
    const store = res?.data?.[0];
    return store?._id || null;
  }

  async getUserPermissions(userId: string): Promise<string[]>
  {
    const url = `${this.baseUrl}/rbac/users/${encodeURIComponent(
      userId,
    )}/permissions`;
    const res = await this.safeFetch<string[]>(url);
    if (Array.isArray(res)) return res;
    return (res as any)?.data || [];
  }
}

