import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @ApiOperation({ summary: 'Створити зал' })
  @ApiResponse({ status: 201, description: 'Зал створено' })
  @ApiResponse({ status: 400, description: 'Невалідні дані' })
  @ApiResponse({ status: 409, description: 'Зал з такою назвою вже існує' })
  create(@Body() dto: CreateHallDto) {
    return this.hallsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Отримати всі зали' })
  @ApiResponse({ status: 200, description: 'Масив залів' })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати зал зі схемою місць' })
  @ApiResponse({ status: 200, description: 'Зал та масив seats' })
  @ApiResponse({ status: 404, description: 'Зал не знайдено' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.hallsService.findOneWithSeats(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити зал' })
  @ApiResponse({ status: 204, description: 'Зал видалено' })
  @ApiResponse({ status: 404, description: 'Зал не знайдено' })
  @ApiResponse({ status: 409, description: 'На зал посилається сеанс' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    this.hallsService.remove(id);
  }
}
