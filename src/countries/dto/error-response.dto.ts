import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ description: 'Error message', example: 'Country not found' })
  error: string;

  @ApiProperty({
    description: 'Additional error details',
    required: false,
    example: { currency_code: 'is required' },
  })
  details?: any;
}
