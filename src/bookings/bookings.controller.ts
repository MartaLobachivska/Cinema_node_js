import { Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';

@ApiTags('bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  @ApiOperation({ summary: 'Отримати всі бронювання' })
  @ApiResponse({ status: 200, description: 'Масив бронювань' })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Скасувати бронювання' })
  @ApiResponse({ status: 204, description: 'Бронювання скасовано' })
  @ApiResponse({ status: 404, description: 'Бронювання не знайдено' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    this.bookingsService.remove(id);
  }
}
