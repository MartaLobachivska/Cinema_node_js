import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ShowingsService } from './showings.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { QueryShowingsDto } from './dto/query-showings.dto';
import { CreateBookingDto } from '../bookings/dto/create-booking.dto';

@ApiTags('showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post()
  @ApiOperation({ summary: 'Створити сеанс' })
  @ApiResponse({ status: 201, description: 'Сеанс створено' })
  @ApiResponse({ status: 400, description: 'Помилка валідації або не знайдено фільм/зал' })
  create(@Body() dto: CreateShowingDto) {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Отримати розклад сеансів' })
  @ApiResponse({ status: 200, description: 'Відсортований масив сеансів' })
  @ApiResponse({ status: 400, description: 'Некоректний формат date' })
  findAll(@Query() query: QueryShowingsDto) {
    return this.showingsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати сеанс за id' })
  @ApiResponse({ status: 200, description: 'Дані сеансу' })
  @ApiResponse({ status: 404, description: 'Сеанс не знайдено' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.showingsService.findOne(id);
  }

  @Get(':id/seats')
  @ApiOperation({ summary: 'Отримати схему місць сеансу' })
  @ApiResponse({ status: 200, description: 'Масив місць з isBooked' })
  @ApiResponse({ status: 404, description: 'Сеанс не знайдено' })
  getSeats(@Param('id', ParseUUIDPipe) id: string) {
    return this.showingsService.getSeats(id);
  }

  @Post(':id/bookings')
  @ApiOperation({ summary: 'Забронювати місця на сеанс' })
  @ApiResponse({ status: 201, description: 'Бронювання створено' })
  @ApiResponse({ status: 400, description: 'Невалідні місця або дублікати' })
  @ApiResponse({ status: 404, description: 'Сеанс не знайдено' })
  @ApiResponse({ status: 409, description: 'Місце вже зайняте' })
  createBooking(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateBookingDto) {
    return this.showingsService.createBooking(id, dto);
  }

  @Get(':id/bookings')
  @ApiOperation({ summary: 'Отримати бронювання сеансу' })
  @ApiResponse({ status: 200, description: 'Масив бронювань сеансу' })
  @ApiResponse({ status: 404, description: 'Сеанс не знайдено' })
  getBookings(@Param('id', ParseUUIDPipe) id: string) {
    return this.showingsService.getBookings(id);
  }
}
