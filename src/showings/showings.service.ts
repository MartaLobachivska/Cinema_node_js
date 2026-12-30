import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Showing } from './entities/showing.entity';
import { CreateShowingDto } from './dto/create-showing.dto';
import { QueryShowingsDto } from './dto/query-showings.dto';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { BookingsService } from '../bookings/bookings.service';
import { CreateBookingDto } from '../bookings/dto/create-booking.dto';
import { SeatStatus } from '../common/types/seat.type';

export interface ShowingView {
  id: string;
  filmTitle: string;
  hallName: string;
  startsAt: string;
  price: number;
}

@Injectable()
export class ShowingsService {
  private readonly showings: Showing[] = [];

      constructor(
    @Inject(forwardRef(() => FilmsService))
    private readonly filmsService: FilmsService,
    @Inject(forwardRef(() => HallsService))
    private readonly hallsService: HallsService,
    private readonly bookingsService: BookingsService,
  ) {}

  hasFilm(filmId: string): boolean {
    return this.showings.some((s) => s.filmId === filmId);
  }

  hasHall(hallId: string): boolean {
    return this.showings.some((s) => s.hallId === hallId);
  }

  create(dto: CreateShowingDto): ShowingView {
    const film = this.filmsService.findAll().find((f) => f.id === dto.filmId);
    if (!film) {
      throw new BadRequestException(`Film with id "${dto.filmId}" not found`);
    }

    const hall = this.hallsService.findAll().find((h) => h.id === dto.hallId);
    if (!hall) {
      throw new BadRequestException(`Hall with id "${dto.hallId}" not found`);
    }

    const startDate = new Date(dto.startsAt);
    if (Number.isNaN(startDate.getTime())) {
      throw new BadRequestException('startsAt must be a valid ISO 8601 date');
    }
    if (startDate.getTime() <= Date.now()) {
      throw new BadRequestException('startsAt must be in the future');
    }

    const showing: Showing = {
      id: randomUUID(),
      filmId: film.id,
      hallId: hall.id,
      startsAt: startDate.toISOString(),
      price: dto.price,
    };

    this.showings.push(showing);
    return this.toView(showing);
  }

  findAll(query: QueryShowingsDto): ShowingView[] {
    let list = [...this.showings];

    if (query.filmId) {
      list = list.filter((s) => s.filmId === query.filmId);
    }

    if (query.date) {
      list = list.filter((s) => s.startsAt.slice(0, 10) === query.date);
    }

    list.sort((a, b) => {
      const diff = new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
      if (diff !== 0) return diff;
      return a.id.localeCompare(b.id);
    });

    return list.map((s) => this.toView(s));
  }

  findOne(id: string): ShowingView {
    const showing = this.getRawShowing(id);
    return this.toView(showing);
  }

  getSeats(id: string): SeatStatus[] {
    const showing = this.getRawShowing(id);
    const hall = this.hallsService.findOne(showing.hallId);
    const bookedKeys = this.bookingsService.getBookedSeatKeys(showing.id);

    return this.hallsService.getSeats(hall).map((s) => ({
      row: s.row,
      seat: s.seat,
      isBooked: bookedKeys.has(`${s.row}:${s.seat}`),
    }));
  }

  createBooking(showingId: string, dto: CreateBookingDto) {
    const showing = this.getRawShowing(showingId);
    const hall = this.hallsService.findOne(showing.hallId);

    return this.bookingsService.createForShowing(
      showing.id,
      dto.seats,
      hall.rows,
      hall.seatsPerRow,
      showing.price,
    );
  }

  getBookings(showingId: string) {
    const showing = this.getRawShowing(showingId);
    return this.bookingsService.findByShowingId(showing.id);
  }

  private getRawShowing(id: string): Showing {
    const showing = this.showings.find((s) => s.id === id);
    if (!showing) {
      throw new NotFoundException(`Showing with id "${id}" not found`);
    }
    return showing;
  }

  private toView(showing: Showing): ShowingView {
    const film = this.filmsService.findAll().find((f) => f.id === showing.filmId);
    const hall = this.hallsService.findAll().find((h) => h.id === showing.hallId);

    return {
      id: showing.id,
      filmTitle: film?.title ?? '',
      hallName: hall?.name ?? '',
      startsAt: showing.startsAt,
      price: showing.price,
    };
  }
}
