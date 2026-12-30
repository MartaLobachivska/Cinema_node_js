import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';

export class SeatDto {
  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  row: number;

  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  seat: number;
}

export class CreateBookingDto {
  @ApiProperty({ type: [SeatDto], minItems: 1 })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique((s: SeatDto) => `${s?.row}:${s?.seat}`, {
    message: 'seats must not contain duplicates',
  })
  @ValidateNested({ each: true })
  @Type(() => SeatDto)
  seats: SeatDto[];
}