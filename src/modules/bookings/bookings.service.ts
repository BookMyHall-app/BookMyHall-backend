import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus, Role } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const { hallId, date } = dto;
    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // 1. Check if hall exists and is approved
    const hall = await this.prisma.hall.findUnique({
      where: { id: hallId },
    });

    if (!hall || hall.status !== 'APPROVED') {
      throw new NotFoundException('Hall not found or not available for booking');
    }

    // 2. Check for double booking
    const existingBooking = await this.prisma.booking.findFirst({
      where: {
        hallId,
        date: bookingDate,
        status: {
          in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        },
      },
    });

    if (existingBooking) {
      throw new ConflictException('Hall is already booked for this date');
    }

    // 3. Create booking
    return this.prisma.booking.create({
      data: {
        userId,
        hallId,
        date: bookingDate,
        totalAmount: hall.pricePerDay,
        status: BookingStatus.PENDING,
      },
      include: {
        hall: true,
      },
    });
  }

  async findAllByUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        hall: true,
      },
    });
  }

  async findAllByOwner(ownerId: number) {
    return this.prisma.booking.findMany({
      where: {
        hall: {
          ownerId,
        },
      },
      include: {
        hall: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findOne(id: number, userId: number, userRole: Role) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        hall: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    // Only user who booked, hall owner, or admin can see booking details
    if (
      booking.userId !== userId &&
      booking.hall.ownerId !== userId &&
      userRole !== Role.ADMIN
    ) {
      throw new ForbiddenException('You do not have permission to view this booking');
    }

    return booking;
  }

  async cancel(id: number, userId: number, userRole: Role) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { hall: true },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    // Only user who booked, hall owner, or admin can cancel
    if (
      booking.userId !== userId &&
      booking.hall.ownerId !== userId &&
      userRole !== Role.ADMIN
    ) {
      throw new ForbiddenException('You do not have permission to cancel this booking');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException('Booking is already cancelled');
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
    });
  }

  async confirm(id: number, ownerId: number) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { hall: true },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    if (booking.hall.ownerId !== ownerId) {
      throw new ForbiddenException('Only the hall owner can confirm the booking');
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CONFIRMED },
    });
  }
}
