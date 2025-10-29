import { ApiProperty } from '@nestjs/swagger';

export class RefreshResponseDto {
  @ApiProperty({ description: 'Success message', example: 'Countries refreshed successfully' })
  message: string;
}
