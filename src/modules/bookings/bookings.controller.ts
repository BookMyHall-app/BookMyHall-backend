import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  create(@Request() req, @Body() createBookingDto: CreateBookingDto) {
    return this.bookingsService.create(req.user.id, createBookingDto);
  }

  @Get('my-bookings')
  @ApiOperation({ summary: 'Get all bookings for the current user' })
  findAllByUser(@Request() req) {
    return this.bookingsService.findAllByUser(req.user.id);
  }

  @Get('owner-bookings')
  @UseGuards(RolesGuard)
  @Roles(Role.OWNER, Role.ADMIN)
  @ApiOperation({ summary: 'Get all bookings for halls owned by the current user' })
  findAllByOwner(@Request() req) {
    return this.bookingsService.findAllByOwner(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a single booking' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.bookingsService.findOne(id, req.user.id, req.user.role);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a booking' })
  cancel(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.bookingsService.cancel(id, req.user.id, req.user.role);
  }

  @Patch(':id/confirm')
  @UseGuards(RolesGuard)
  @Roles(Role.OWNER, Role.ADMIN)
  @ApiOperation({ summary: 'Confirm a booking (Owners only)' })
  confirm(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.bookingsService.confirm(id, req.user.id);
  }
}
