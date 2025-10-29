import { ApiProperty } from '@nestjs/swagger';

export class StatusResponseDto {
  @ApiProperty({ description: 'Total number of countries in database', example: 250 })
  total_countries: number;

  @ApiProperty({ description: 'Timestamp of last data refresh', example: '2025-10-22T18:00:00Z' })
  last_refreshed_at: Date;
}
