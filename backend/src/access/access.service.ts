import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import * as FormData from 'form-data';
import { PrismaService } from '../prisma/prisma.service';
import { AccessStatus } from '@prisma/client';
import { VerifyResponseDto, LogQueryDto, DoorStatusDto } from './dto/verify-response.dto';

interface FaceRecognitionResult {
  recognized: boolean;
  user_id: string | null;
  confidence: number;
  message?: string;
}

@Injectable()
export class AccessService {
  private readonly logger = new Logger(AccessService.name);
  private readonly faceApiUrl: string;

  private doorStatus: DoorStatusDto = {
    status: 'idle',
    action: 'lock',
    access_granted: false,
    message: 'Pintu terkunci',
    timestamp: new Date().toISOString(),
  };

  constructor(private readonly prisma: PrismaService) {
    this.faceApiUrl =
      process.env.FACE_RECOGNITION_URL || 'http://localhost:8000';
  }

  async verifyAccess(
    imageFile: Express.Multer.File,
    deviceId?: string,
    roomName?: string,
    ipAddress?: string,
  ): Promise<VerifyResponseDto> {
    let recognitionResult: FaceRecognitionResult;

    try {
      const form = new FormData();
      form.append('file', imageFile.buffer, {
        filename: imageFile.originalname || 'capture.jpg',
        contentType: imageFile.mimetype || 'image/jpeg',
      });

      const { data } = await axios.post<FaceRecognitionResult>(
        `${this.faceApiUrl}/predict`,
        form,
        {
          headers: form.getHeaders(),
          timeout: 10_000,
        },
      );

      recognitionResult = data;
    } catch (error: any) {
      this.logger.error(
        `Face recognition service unreachable: ${error?.message || error}`,
      );

      await this.createAccessLog({
        status: AccessStatus.DENIED,
        snapshotUrl: null,
        deviceId,
        roomName,
        ipAddress,
      });

      throw new HttpException(
        {
          status: 'failed',
          action: 'deny_access',
          message: 'Face recognition service unavailable',
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const isGranted = recognitionResult.recognized === true;
    const status = isGranted ? AccessStatus.GRANTED : AccessStatus.DENIED;

    const snapshotUrl = imageFile.originalname
      ? `/uploads/snapshots/${Date.now()}_${imageFile.originalname}`
      : null;

    await this.createAccessLog({
      userId: recognitionResult.user_id || undefined,
      status,
      confidence: recognitionResult.confidence,
      snapshotUrl,
      deviceId,
      roomName,
      ipAddress,
    });

    this.logger.log(
      `Access ${status} for device ${deviceId || 'unknown'} — ` +
        `confidence: ${recognitionResult.confidence?.toFixed(2) ?? 'N/A'}`,
    );

    if (isGranted) {
      this.setDoorStatus(
        'open_door',
        `Verifikasi wajah: ${recognitionResult.user_id || 'User'}`,
      );
    }

    return {
      status: isGranted ? 'success' : 'failed',
      action: isGranted ? 'open_door' : 'deny_access',
      userId: recognitionResult.user_id ?? undefined,
      confidence: recognitionResult.confidence,
      message: recognitionResult.message,
    };
  }

  async getAccessLogs(query: LogQueryDto) {
    const page = Number(query.page) || 1;
    const limit = Math.min(Number(query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.startDate || query.endDate) {
      where.timestamp = {};
      if (query.startDate) {
        (where.timestamp as Record<string, unknown>).gte = new Date(
          query.startDate,
        );
      }
      if (query.endDate) {
        (where.timestamp as Record<string, unknown>).lte = new Date(
          query.endDate,
        );
      }
    }

    const [logs, total] = await Promise.all([
      this.prisma.accessLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              nip: true,
              name: true,
              role: true,
              department: true,
            },
          },
        },
        orderBy: { timestamp: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.accessLog.count({ where }),
    ]);

    return {
      data: logs,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getDailyStats() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [totalToday, grantedToday, deniedToday, recentLogs] =
      await Promise.all([
        this.prisma.accessLog.count({
          where: { timestamp: { gte: todayStart } },
        }),
        this.prisma.accessLog.count({
          where: {
            timestamp: { gte: todayStart },
            status: AccessStatus.GRANTED,
          },
        }),
        this.prisma.accessLog.count({
          where: {
            timestamp: { gte: todayStart },
            status: AccessStatus.DENIED,
          },
        }),
        this.prisma.accessLog.findMany({
          where: { timestamp: { gte: todayStart } },
          include: {
            user: {
              select: { id: true, name: true, nip: true, department: true },
            },
          },
          orderBy: { timestamp: 'desc' },
          take: 5,
        }),
      ]);

    return {
      totalToday,
      grantedToday,
      deniedToday,
      successRate:
        totalToday > 0
          ? Number(((grantedToday / totalToday) * 100).toFixed(1))
          : 0,
      recentLogs,
    };
  }

  private async createAccessLog(data: {
    userId?: string;
    status: AccessStatus;
    confidence?: number;
    snapshotUrl?: string | null;
    deviceId?: string;
    roomName?: string;
    ipAddress?: string;
  }) {
    return this.prisma.accessLog.create({
      data: {
        userId: data.userId || null,
        status: data.status,
        confidence: data.confidence,
        snapshotUrl: data.snapshotUrl,
        deviceId: data.deviceId,
        roomName: data.roomName,
        ipAddress: data.ipAddress,
      },
    });
  }

  getDoorStatus(): DoorStatusDto {
    const current = { ...this.doorStatus };

    if (this.doorStatus.action === 'open_door') {
      this.logger.log('Status open_door telah dibaca oleh ESP32. Me-reset ke lock.');
      this.doorStatus = {
        status: 'idle',
        action: 'lock',
        access_granted: false,
        message: 'Pintu terkunci',
        timestamp: new Date().toISOString(),
      };
    }

    return current;
  }

  setDoorStatus(
    action: 'open_door' | 'lock',
    reason = 'Manual trigger',
  ): DoorStatusDto {
    const isGranted = action === 'open_door';
    this.doorStatus = {
      status: isGranted ? 'success' : 'idle',
      action,
      access_granted: isGranted,
      message: isGranted
        ? `Akses Diterima! (${reason})`
        : `Pintu Terkunci (${reason})`,
      timestamp: new Date().toISOString(),
    };

    this.logger.log(`Status pintu diperbarui: ${action} (${reason})`);
    return this.doorStatus;
  }
}
