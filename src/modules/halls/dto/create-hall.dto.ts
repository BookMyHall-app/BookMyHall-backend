import { IsNotEmpty, IsString, IsNumber, IsArray, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateHallDto {
  @ApiProperty({ example: 'Grand Ballroom' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'A luxurious ballroom for weddings and events' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: '123 Main St, New Delhi' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: 'New Delhi' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  pricePerDay: number;

  @ApiProperty({ example: 500 })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  capacity: number;

  @ApiProperty({ example: ['AC', 'Parking', 'Catering'] })
  @IsArray()
  @IsString({ each: true })
  amenities: string[];

  @ApiProperty({ type: 'array', items: { type: 'string', format: 'binary' }, required: false })
  @IsOptional()
  images?: any[];
}
