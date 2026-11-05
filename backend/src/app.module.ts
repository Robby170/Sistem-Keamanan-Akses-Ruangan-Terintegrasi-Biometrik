import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AccessModule } from './access/access.module';

@Module({
  imports: [PrismaModule, AccessModule],
})
export class AppModule {}
