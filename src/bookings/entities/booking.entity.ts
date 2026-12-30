import { SeatPosition } from '../../common/types/seat.type';

export class Booking {
  id: string;
  showingId: string;
  seats: SeatPosition[];
  totalPrice: number;
}
