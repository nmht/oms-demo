import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ServiceBoothClient {
  private readonly serviceUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    // In a real application, the base URL should come from environment variables
    this.serviceUrl = this.configService.get<string>('SERVICE_BOOTH_URL', 'http://localhost:3010');
  }

  /**
   * Fetches chat source documents from service-booth by their IDs.
   * @param ids - An array of chat source ULIDs.
   * @returns A promise that resolves to an array of chat source objects.
   */
  async getChatSourcesByIds(ids: string[]): Promise<any[]> {
    if (!ids || ids.length === 0) {
      return [];
    }

    try {
      const endpoint = `${this.serviceUrl}/chat-sources`;
      const params = new URLSearchParams();
      ids.forEach((id) => params.append('ids', id));

      const { data } = await firstValueFrom(
        this.httpService.get(endpoint, { params }),
      );
      return data;
    } catch (error) {
      console.error('Failed to fetch chat sources from service-booth', error);
      // Depending on requirements, you might want to throw an exception
      // or return an empty array.
      return [];
    }
  }
}

