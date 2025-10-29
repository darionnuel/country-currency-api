import { ApiProperty } from '@nestjs/swagger';

export class CountryResponseDto {
  @ApiProperty({ description: 'Unique identifier', example: 1 })
  id: number;

  @ApiProperty({ description: 'Country name', example: 'Nigeria' })
  name: string;

  @ApiProperty({ description: 'Capital city', example: 'Abuja', required: false })
  capital?: string;

  @ApiProperty({ description: 'Geographic region', example: 'Africa', required: false })
  region?: string;

  @ApiProperty({ description: 'Population count', example: 206139589 })
  population: number;

  @ApiProperty({ description: 'Currency code', example: 'NGN', required: false })
  currency_code?: string;

  @ApiProperty({ description: 'Exchange rate to USD', example: 1600.23, required: false })
  exchange_rate?: number;

  @ApiProperty({ description: 'Estimated GDP', example: 25767448125.2, required: false })
  estimated_gdp?: number;

  @ApiProperty({
    description: 'Flag image URL',
    example: 'https://flagcdn.com/ng.svg',
    required: false,
  })
  flag_url?: string;

  @ApiProperty({ description: 'Last refresh timestamp', example: '2025-10-22T18:00:00Z' })
  last_refreshed_at: Date;
}
