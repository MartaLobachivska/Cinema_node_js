import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsISO8601, IsNotEmpty, IsUUID, Min } from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  filmId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  hallId: string;

  @ApiProperty({ example: '2026-12-30T18:30:00.000Z' })
  @IsISO8601()
  @IsNotEmpty()
  startsAt: string;

  @ApiProperty({ example: 12500, minimum: 1 })
  @IsInt()
  @Min(1)
  price: number;
}
