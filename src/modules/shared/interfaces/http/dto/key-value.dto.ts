import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { KeyValue } from '../../../domain/entities/key-value.js';

@ApiSchema({ description: 'A named number.' })
export class KeyValueDto {
  @ApiProperty({ description: 'Key that names the value', examples: ['foo'] })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ description: 'The number', examples: [0] })
  @IsNumber()
  value: number;

  static fromEntity(entity: KeyValue): KeyValueDto {
    const dto = new KeyValueDto();
    dto.key = entity.key;
    dto.value = entity.value;
    return dto;
  }
}
