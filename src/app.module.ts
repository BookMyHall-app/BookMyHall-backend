import { Module } from '@nestjs/common';
import { PrismaModule } from './common/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { HallsModule } from './modules/halls/halls.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { AdminModule } from './modules/admin/admin.module';
import { VerificationModule } from './modules/verification/verification.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    HallsModule,
    BookingsModule,
    ReviewsModule,
    AdminModule,
    VerificationModule,
  ],
})
export class AppModule {}
