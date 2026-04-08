import { ApiProperty } from '@nestjs/swagger';

export class UploadVerificationDto {
  @ApiProperty({ type: 'string', format: 'binary', description: 'ID Proof Document' })
  document: any;
}
