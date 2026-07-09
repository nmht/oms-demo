import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { UsersService } from './users.service';

interface MediaUploadedPayload {
  mediaId: string;
  userId: string;
  storageKey: string;
  context: string;
  url: string;
}

@Controller()
export class UsersEventsController {
  constructor(private readonly usersService: UsersService) {}

  @EventPattern('media.uploaded')
  async handleMediaUploaded(@Payload() data: MediaUploadedPayload) {
    if (data.context === 'user-avatar') {
      await this.usersService.updateAvatar(data.userId, data.url);
    }
  }
}

