import { Controller, Get, Post, Body, Patch, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { UpdateHallStatusDto, UpdateVerificationStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Admin Panel')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  @ApiOperation({ summary: 'View all users' })
  getAllUsers() {
    return this.adminService.getAllUsers();
  }

  @Get('halls')
  @ApiOperation({ summary: 'View all halls' })
  getAllHalls() {
    return this.adminService.getAllHalls();
  }

  @Patch('halls/:id/status')
  @ApiOperation({ summary: 'Approve or reject a hall' })
  approveHall(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHallStatusDto) {
    return this.adminService.approveHall(id, dto);
  }

  @Get('verifications')
  @ApiOperation({ summary: 'View all owner verification requests' })
  getAllVerifications() {
    return this.adminService.getAllVerifications();
  }

  @Patch('verifications/:id/status')
  @ApiOperation({ summary: 'Approve or reject an owner verification' })
  approveVerification(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateVerificationStatusDto) {
    return this.adminService.approveVerification(id, dto);
  }

  @Get('bookings')
  @ApiOperation({ summary: 'View all bookings in the system' })
  getAllBookings() {
    return this.adminService.getAllBookings();
  }
}
