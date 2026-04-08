import { Injectable, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CloudinaryService } from '../../common/utils/cloudinary.service';
import { VerificationStatus, Role } from '@prisma/client';

@Injectable()
export class VerificationService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
  ) {}

  async uploadDocument(userId: number, file: Express.Multer.File) {
    // 1. Check if user is an owner
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user.role !== Role.OWNER) {
      throw new ForbiddenException('Only owners can submit verification documents');
    }

    // 2. Check if verification already exists
    const existingVerification = await this.prisma.ownerVerification.findUnique({
      where: { userId },
    });

    if (existingVerification && existingVerification.status === VerificationStatus.APPROVED) {
      throw new ConflictException('Owner is already verified');
    }

    // 3. Upload document to Cloudinary
    const result = await this.cloudinary.uploadImage(file);

    // 4. Create or update verification record
    if (existingVerification) {
      return this.prisma.ownerVerification.update({
        where: { userId },
        data: {
          documentUrl: result.secure_url,
          status: VerificationStatus.PENDING,
        },
      });
    }

    return this.prisma.ownerVerification.create({
      data: {
        userId,
        documentUrl: result.secure_url,
        status: VerificationStatus.PENDING,
      },
    });
  }

  async getStatus(userId: number) {
    return this.prisma.ownerVerification.findUnique({
      where: { userId },
    });
  }
}
