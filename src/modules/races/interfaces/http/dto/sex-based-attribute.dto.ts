import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

@ApiSchema({ description: 'A value that differs between male and female characters.' })
export class SexBasedAttributeDto {
  @ApiProperty({ description: 'Average height for males', examples: [180] })
  @IsNumber()
  male: number;

  @ApiProperty({ description: 'Average height for females', examples: [170] })
  @IsNumber()
  female: number;
}
