import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { AccessService } from './access.service';
import { LogQueryDto, TriggerDoorDto } from './dto/verify-response.dto';

@Controller('access')
export class AccessController {
  constructor(private readonly accessService: AccessService) { }

  @Get('status')
  async getDoorStatus() {
    return this.accessService.getDoorStatus();
  }

  @Post('status')
  @HttpCode(HttpStatus.OK)
  async updateDoorStatus(@Body() body: TriggerDoorDto = {}) {
    return this.accessService.setDoorStatus(
      body.action ?? 'open_door',
      body.reason ?? 'POST /api/access/status',
    );
  }

  @Post('trigger')
  @HttpCode(HttpStatus.OK)
  async triggerDoor(@Body() body: TriggerDoorDto = {}) {
    return this.accessService.setDoorStatus(
      body.action ?? 'open_door',
      body.reason ?? 'Manual trigger',
    );
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (_req, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
          return callback(
            new BadRequestException('Only image files are allowed'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  async verifyAccess(
    @UploadedFile() image: Express.Multer.File,
    @Req() req: Request,
  ) {
    if (!image) {
      throw new BadRequestException(
        'Image file is required (form-data field name: "image")',
      );
    }

    const deviceId = req.headers['x-device-id'] as string | undefined;
    const roomName = req.headers['x-room-name'] as string | undefined;
    const ipAddress = req.ip || req.socket.remoteAddress;

    return this.accessService.verifyAccess(
      image,
      deviceId,
      roomName,
      ipAddress,
    );
  }

  @Get('logs')
  async getAccessLogs(@Query() query: LogQueryDto) {
    return this.accessService.getAccessLogs(query);
  }

  @Get('stats')
  async getDailyStats() {
    return this.accessService.getDailyStats();
  }
}