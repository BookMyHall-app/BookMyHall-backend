import { Module } from '@nestjs/common';
import { VerificationService } from './verification.service';
import { VerificationController } from './verification.controller';
import { CloudinaryService } from '../../common/utils/cloudinary.service';

@Module({
  controllers: [VerificationController],
  providers: [VerificationService, CloudinaryService],
  exports: [VerificationService],
})
export class VerificationModule {}
