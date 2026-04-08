import { Injectable, ForbiddenException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateReviewDto) {
    const { hallId, rating, comment } = dto;

    // 1. Check if hall exists
    const hall = await this.prisma.hall.findUnique({
      where: { id: hallId },
    });

    if (!hall) {
      throw new NotFoundException(`Hall with ID ${hallId} not found`);
    }

    // 2. Only users who have a completed/confirmed booking for this hall can review
    const booking = await this.prisma.booking.findFirst({
      where: {
        userId,
        hallId,
        status: {
          in: [BookingStatus.CONFIRMED],
        },
        date: {
          lt: new Date(), // Booking date must be in the past or today
        },
      },
    });

    if (!booking) {
      throw new ForbiddenException('Only users with a confirmed past booking can review this hall');
    }

    // 3. Prevent multiple reviews from the same user for the same hall
    const existingReview = await this.prisma.review.findFirst({
      where: {
        userId,
        hallId,
      },
    });

    if (existingReview) {
      throw new ConflictException('You have already reviewed this hall');
    }

    return this.prisma.review.create({
      data: {
        userId,
        hallId,
        rating,
        comment,
      },
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
    });
  }

  async findByHall(hallId: number) {
    return this.prisma.review.findMany({
      where: { hallId },
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
