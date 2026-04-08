import { Module } from '@nestjs/common';
import { HallsService } from './halls.service';
import { HallsController } from './halls.controller';
import { CloudinaryService } from '../../common/utils/cloudinary.service';

@Module({
  controllers: [HallsController],
  providers: [HallsService, CloudinaryService],
  exports: [HallsService],
})
export class HallsModule {}
