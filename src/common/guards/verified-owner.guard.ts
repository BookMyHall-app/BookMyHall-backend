import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class VerifiedOwnerGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException('User not found in request');
    }

    // Admins are always allowed
    if (user.role === Role.ADMIN) {
      return true;
    }

    if (user.role !== Role.OWNER) {
      throw new ForbiddenException('Only owners can perform this action');
    }

    // Check if owner is verified
    const owner = await (this.prisma as any).user.findUnique({
      where: { id: user.id },
    });

    if (!owner || !owner.isVerified) {
      throw new ForbiddenException('Owner account is not verified yet');
    }

    return true;
  }
}
