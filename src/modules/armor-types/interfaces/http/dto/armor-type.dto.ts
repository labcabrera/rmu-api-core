import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import type { ArmorType } from '../../../domain/entities/armor-type.js';

@ApiSchema({ description: 'An armor type, with its penalties.' })
export class ArmorTypeDto {
  @ApiProperty({ description: 'Unique identifier of the armor type', examples: [3] })
  id: number;

  @ApiProperty({ description: 'Name of the armor type', examples: ['Soft Leather'] })
  name: string;

  static fromEntity(entity: ArmorType): ArmorTypeDto {
    const dto = new ArmorTypeDto();
    dto.id = entity.id;
    dto.name = entity.name;
    return dto;
  }
}
