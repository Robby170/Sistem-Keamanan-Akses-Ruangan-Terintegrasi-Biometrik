import { IsEnum, IsIn, IsInt, IsOptional, IsString, IsDateString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class VerifyResponseDto {
  status: 'success' | 'failed';
  action: 'open_door' | 'deny_access';
  userId?: string;
  userName?: string;
  confidence?: number;
  message?: string;
}

export class LogQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsIn(['GRANTED', 'DENIED'])
  status?: 'GRANTED' | 'DENIED';

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class DoorStatusDto {
  status: 'success' | 'idle';
  action: 'open_door' | 'lock';
  access_granted: boolean;
  message: string;
  timestamp: string;
}

export class TriggerDoorDto {
  @IsOptional()
  @IsIn(['open_door', 'lock'])
  action?: 'open_door' | 'lock';

  @IsOptional()
  @IsString()
  reason?: string;
}