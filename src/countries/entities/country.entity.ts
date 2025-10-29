import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('countries')
export class Country {
  @ApiProperty({ description: 'Unique identifier', example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Country name', example: 'Nigeria' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Capital city', example: 'Abuja', required: false })
  @Column({ nullable: true })
  capital: string;

  @ApiProperty({ description: 'Geographic region', example: 'Africa', required: false })
  @Column({ nullable: true })
  region: string;

  @ApiProperty({ description: 'Population count', example: 206139589 })
  @Column()
  population: number;

  @ApiProperty({ description: 'Currency code', example: 'NGN', required: false })
  @Column({ nullable: true })
  currency_code: string;

  @ApiProperty({ description: 'Exchange rate to USD', example: 1600.23, required: false })
  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  exchange_rate: number;

  @ApiProperty({
    description: 'Estimated GDP calculated from population and exchange rate',
    example: 25767448125.2,
    required: false,
  })
  @Column('decimal', { precision: 20, scale: 2, nullable: true })
  estimated_gdp: number;

  @ApiProperty({
    description: 'Flag image URL',
    example: 'https://flagcdn.com/ng.svg',
    required: false,
  })
  @Column({ nullable: true })
  flag_url: string;

  @ApiProperty({
    description: 'Last time this country data was refreshed',
    example: '2025-10-22T18:00:00Z',
  })
  @CreateDateColumn()
  last_refreshed_at: Date;
}
