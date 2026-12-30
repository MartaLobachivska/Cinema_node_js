import { Module, forwardRef } from '@nestjs/common';
import { ShowingsController } from './showings.controller';
import { ShowingsService } from './showings.service';
import { FilmsModule } from '../films/films.module';
import { HallsModule } from '../halls/halls.module';
import { BookingsModule } from '../bookings/bookings.module';

@Module({
  imports: [forwardRef(() => FilmsModule), forwardRef(() => HallsModule), BookingsModule],
  controllers: [ShowingsController],
  providers: [ShowingsService],
  exports: [ShowingsService],
})
export class ShowingsModule {}