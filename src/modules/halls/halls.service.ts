import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { UpdateHallDto } from './dto/update-hall.dto';
import { HallFilterDto } from './dto/hall-filter.dto';
import { CloudinaryService } from '../../common/utils/cloudinary.service';
import { HallStatus, Role } from '@prisma/client';

@Injectable()
export class HallsService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
  ) {}

  async create(ownerId: number, dto: CreateHallDto, files: Express.Multer.File[]) {
    // Check if user is an owner
    const user = await this.prisma.user.findUnique({
      where: { id: ownerId },
    });

    if (user.role !== Role.OWNER && user.role !== Role.ADMIN) {
      throw new ForbiddenException('Only owners can create halls');
    }

    // Check if owner is verified
    if (user.role === Role.OWNER && !user.isVerified) {
      throw new ForbiddenException('Owner must be verified to create a hall');
    }

    // Upload images to Cloudinary
    let imageUrls: string[] = [];
    if (files && files.length > 0) {
      imageUrls = await this.cloudinary.uploadImages(files);
    }

    // Parse amenities if they come as string (from multipart-form)
    let amenities: any = dto.amenities;
    if (typeof amenities === 'string') {
      try {
        amenities = JSON.parse(amenities);
      } catch (e) {
        amenities = [amenities];
      }
    }

    // Create hall
    const hall = await this.prisma.hall.create({
      data: {
        ownerId,
        name: dto.name,
        description: dto.description,
        address: dto.address,
        city: dto.city,
        pricePerDay: Number(dto.pricePerDay),
        capacity: Number(dto.capacity),
        amenities: amenities as any,
        images: imageUrls as any,
        status: HallStatus.PENDING,
      },
    });

    return {
      message: 'Hall created successfully and is pending approval',
      hall,
    };
  }

  async findAll(filters: HallFilterDto) {
    const { city, minPrice, maxPrice, minCapacity } = filters;

    const where: any = {
      status: HallStatus.APPROVED,
    };

    if (city) {
      where.city = { contains: city };
    }

    if (minPrice || maxPrice) {
      where.pricePerDay = {};
      if (minPrice) where.pricePerDay.gte = Number(minPrice);
      if (maxPrice) where.pricePerDay.lte = Number(maxPrice);
    }

    if (minCapacity) {
      where.capacity = { gte: Number(minCapacity) };
    }

    return this.prisma.hall.findMany({
      where,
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

  async findOne(id: number) {
    const hall = await this.prisma.hall.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reviews: {
          include: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!hall) {
      throw new NotFoundException(`Hall with ID ${id} not found`);
    }

    return hall;
  }

  async update(id: number, userId: number, userRole: Role, dto: UpdateHallDto, files: Express.Multer.File[]) {
    const hall = await this.prisma.hall.findUnique({
      where: { id },
    });

    if (!hall) {
      throw new NotFoundException(`Hall with ID ${id} not found`);
    }

    // Only owner or admin can update
    if (hall.ownerId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You do not have permission to update this hall');
    }

    // Handle image updates
    let imageUrls = hall.images as string[];
    if (files && files.length > 0) {
      const newImageUrls = await this.cloudinary.uploadImages(files);
      imageUrls = [...imageUrls, ...newImageUrls];
    }

    // Parse amenities
    let amenities = dto.amenities || hall.amenities;
    if (typeof amenities === 'string') {
      try {
        amenities = JSON.parse(amenities);
      } catch (e) {
        amenities = [amenities];
      }
    }

    const updatedHall = await this.prisma.hall.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        address: dto.address,
        city: dto.city,
        pricePerDay: dto.pricePerDay ? Number(dto.pricePerDay) : undefined,
        capacity: dto.capacity ? Number(dto.capacity) : undefined,
        amenities: amenities as any,
        images: imageUrls as any,
        // Reset status to pending if updated by owner (requires re-approval)
        status: userRole === Role.ADMIN ? hall.status : HallStatus.PENDING,
      },
    });

    return {
      message: 'Hall updated successfully',
      hall: updatedHall,
    };
  }

  async remove(id: number, userId: number, userRole: Role) {
    const hall = await this.prisma.hall.findUnique({
      where: { id },
    });

    if (!hall) {
      throw new NotFoundException(`Hall with ID ${id} not found`);
    }

    // Only owner or admin can delete
    if (hall.ownerId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You do not have permission to delete this hall');
    }

    await this.prisma.hall.delete({
      where: { id },
    });

    return {
      message: 'Hall deleted successfully',
    };
  }

  async getOwnerHalls(ownerId: number) {
    return this.prisma.hall.findMany({
      where: { ownerId },
    });
  }
}
