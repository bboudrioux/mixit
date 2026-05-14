import { Controller, Post, Delete, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { NotificationsService } from './notifications.service';
import { IsString } from 'class-validator';

class SubscribeDto {
  @IsString() endpoint: string;
  @IsString() p256dh: string;
  @IsString() auth: string;
}

class UnsubscribeDto {
  @IsString() endpoint: string;
}

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Post('subscribe')
  subscribe(@CurrentUser() user: any, @Body() dto: SubscribeDto) {
    return this.notificationsService.subscribe(user.id, dto);
  }

  @Delete('unsubscribe')
  unsubscribe(@CurrentUser() user: any, @Body() dto: UnsubscribeDto) {
    return this.notificationsService.unsubscribe(user.id, dto.endpoint);
  }
}
