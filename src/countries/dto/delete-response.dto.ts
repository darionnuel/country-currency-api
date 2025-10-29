import { ApiProperty } from '@nestjs/swagger';

export class DeleteResponseDto {
  @ApiProperty({ description: 'Success message', example: 'Country deleted successfully' })
  message: string;
}
