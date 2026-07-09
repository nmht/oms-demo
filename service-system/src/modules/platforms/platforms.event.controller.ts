import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PlatformsService } from './platforms.service';

interface MediaUploadedPayload {
  mediaId: string;
  userId: string;
  storageKey: string;
  context: string;
  url: string;
  context_id?: string;
}

@Controller()
export class PlatformsEventsController {
  constructor(private readonly platformsService: PlatformsService) {}

  @EventPattern('media.uploaded')
  async handleMediaUploaded(@Payload() data: MediaUploadedPayload) {
    if (data.context === 'platform-logo' && data.context_id) {
      await this.platformsService.updateLogo(data.context_id, data.url);
    }
  }
}

