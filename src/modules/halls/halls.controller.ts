import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, UseInterceptors, UploadedFiles, ParseIntPipe, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { UpdateHallDto } from './dto/update-hall.dto';
import { HallFilterDto } from './dto/hall-filter.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { Express } from 'express';

@ApiTags('Halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images', 5))
  @ApiOperation({ summary: 'Create a new hall (Owners only)' })
  create(
    @Request() req,
    @Body() createHallDto: CreateHallDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.hallsService.create(req.user.id, createHallDto, files);
  }

  @Get()
  @ApiOperation({ summary: 'Get all approved halls with filters' })
  findAll(@Query() filters: HallFilterDto) {
    return this.hallsService.findAll(filters);
  }

  @Get('my-halls')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all halls owned by the current user' })
  getOwnerHalls(@Request() req) {
    return this.hallsService.getOwnerHalls(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a single hall' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.hallsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images', 5))
  @ApiOperation({ summary: 'Update a hall' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() updateHallDto: UpdateHallDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.hallsService.update(id, req.user.id, req.user.role, updateHallDto, files);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a hall' })
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.hallsService.remove(id, req.user.id, req.user.role);
  }
}
