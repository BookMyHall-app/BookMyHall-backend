import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { HallStatus, VerificationStatus } from '@prisma/client';

export class UpdateHallStatusDto {
  @ApiProperty({ enum: HallStatus })
  @IsEnum(HallStatus)
  @IsNotEmpty()
  status: HallStatus;
}

export class UpdateVerificationStatusDto {
  @ApiProperty({ enum: VerificationStatus })
  @IsEnum(VerificationStatus)
  @IsNotEmpty()
  status: VerificationStatus;
}
