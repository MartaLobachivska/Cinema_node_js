import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { ShowingsService } from '../showings/showings.service';
import { randomUUID } from 'node:crypto';
import { Hall } from './entities/hall.entity';
import { CreateHallDto } from './dto/create-hall.dto';
import { SeatPosition } from '../common/types/seat.type';

@Injectable()
export class HallsService {
  private readonly halls: Hall[] = [];

  constructor(
    @Inject(forwardRef(() => ShowingsService))
    private readonly showingsService: ShowingsService,
  ) {}

  create(dto: CreateHallDto): Hall {
    const exists = this.halls.some((h) => h.name === dto.name);
    if (exists) {
      throw new ConflictException(`Hall with name "${dto.name}" already exists`);
    }

    const hall: Hall = {
      id: randomUUID(),
      name: dto.name,
      rows: dto.rows,
      seatsPerRow: dto.seatsPerRow,
    };
    this.halls.push(hall);
    return hall;
  }

  findAll(): Hall[] {
    return [...this.halls];
  }

  findOne(id: string): Hall {
    const hall = this.halls.find((h) => h.id === id);
    if (!hall) {
      throw new NotFoundException(`Hall with id "${id}" not found`);
    }
    return hall;
  }

  getSeats(hall: Hall): SeatPosition[] {
    const seats: SeatPosition[] = [];
    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }
    return seats;
  }

  findOneWithSeats(id: string): Hall & { seats: SeatPosition[] } {
    const hall = this.findOne(id);
    return {
      ...hall,
      seats: this.getSeats(hall),
    };
  
  }

    remove(id: string): void {
    const index = this.halls.findIndex((h) => h.id === id);
    if (index === -1) {
      throw new NotFoundException(`Hall with id "${id}" not found`);
    }
    if (this.showingsService.hasHall(id)) {
      throw new ConflictException(`Hall with id "${id}" has showings`);
    }
    this.halls.splice(index, 1);
  }
}
