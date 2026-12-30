import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Booking } from './entities/booking.entity';
import { SeatPosition } from '../common/types/seat.type';

@Injectable()
export class BookingsService {
  private readonly bookings: Booking[] = [];

  findAll(): Booking[] {
    return [...this.bookings];
  }

  findByShowingId(showingId: string): Booking[] {
    return this.bookings.filter((b) => b.showingId === showingId);
  }

  getBookedSeatKeys(showingId: string): Set<string> {
    const keys = new Set<string>();
    for (const booking of this.findByShowingId(showingId)) {
      for (const s of booking.seats) {
        keys.add(`${s.row}:${s.seat}`);
      }
    }
    return keys;
  }

  createForShowing(
    showingId: string,
    seats: SeatPosition[],
    hallRows: number,
    hallSeatsPerRow: number,
    ticketPrice: number,
  ): Booking {
    if (!seats || seats.length === 0) {
      throw new BadRequestException('seats must be a non-empty array');
    }

    const seenInRequest = new Set<string>();
    for (const s of seats) {
      if (
        !Number.isInteger(s.row) ||
        !Number.isInteger(s.seat) ||
        s.row < 1 ||
        s.seat < 1 ||
        s.row > hallRows ||
        s.seat > hallSeatsPerRow
      ) {
        throw new BadRequestException(
          `Seat (${s.row}, ${s.seat}) is out of hall bounds (${hallRows}x${hallSeatsPerRow})`,
        );
      }

      const key = `${s.row}:${s.seat}`;
      if (seenInRequest.has(key)) {
        throw new BadRequestException(`Duplicate seat (${s.row}, ${s.seat}) in request`);
      }
      seenInRequest.add(key);
    }

    const alreadyBooked = this.getBookedSeatKeys(showingId);
    for (const s of seats) {
      if (alreadyBooked.has(`${s.row}:${s.seat}`)) {
        throw new ConflictException(`Seat (${s.row}, ${s.seat}) is already booked`);
      }
    }

    const booking: Booking = {
      id: randomUUID(),
      showingId,
      seats: seats.map((s) => ({ row: s.row, seat: s.seat })),
      totalPrice: ticketPrice * seats.length,
    };

    this.bookings.push(booking);
    return booking;
  }

  remove(id: string): void {
    const index = this.bookings.findIndex((b) => b.id === id);
    if (index === -1) {
      throw new NotFoundException(`Booking with id "${id}" not found`);
    }
    this.bookings.splice(index, 1);
  }
}
