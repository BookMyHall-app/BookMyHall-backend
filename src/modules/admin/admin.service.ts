import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpdateHallStatusDto, UpdateVerificationStatusDto } from './dto/update-status.dto';
import { VerificationStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // Hall Management
  async approveHall(id: number, dto: UpdateHallStatusDto) {
    const hall = await this.prisma.hall.findUnique({
      where: { id },
    });

    if (!hall) {
      throw new NotFoundException(`Hall with ID ${id} not found`);
    }

    return this.prisma.hall.update({
      where: { id },
      data: { status: dto.status },
    });
  }

  async getAllHalls() {
    return this.prisma.hall.findMany({
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // Owner Verification Management
  async approveVerification(id: number, dto: UpdateVerificationStatusDto) {
    const verification = await this.prisma.ownerVerification.findUnique({
      where: { id },
    });

    if (!verification) {
      throw new NotFoundException(`Verification with ID ${id} not found`);
    }

    // Update verification status
    const updatedVerification = await this.prisma.ownerVerification.update({
      where: { id },
      data: { status: dto.status },
    });

    // If approved, update user's isVerified status
    if (dto.status === VerificationStatus.APPROVED) {
      await this.prisma.user.update({
        where: { id: verification.userId },
        data: { isVerified: true },
      });
    }

    return updatedVerification;
  }

  async getAllVerifications() {
    return this.prisma.ownerVerification.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // User Management
  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
      },
    });
  }

  // Booking Overview
  async getAllBookings() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        hall: {
          select: {
            name: true,
            owner: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });
  }
}
