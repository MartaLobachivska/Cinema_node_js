export interface SeatPosition {
  row: number;
  seat: number;
}

export interface SeatStatus extends SeatPosition {
  isBooked: boolean;
}
