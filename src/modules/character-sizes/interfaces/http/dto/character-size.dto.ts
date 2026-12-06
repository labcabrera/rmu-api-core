import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import type { CharacterSize } from '../../../../shared/domain/entities/character-size.js';

@ApiSchema({ description: 'A size category.' })
export class CharacterSizeDto {
  @ApiProperty({ description: 'Unique identifier of the character size', examples: ['medium'] })
  id: string;

  @ApiProperty({ description: 'Index of the character size', examples: [1] })
  index: number;

  @ApiProperty({ description: 'Name of the character size', examples: ['Medium'] })
  name: string;

  @ApiProperty({ description: 'Hit multiplier for the character size', examples: [1.0] })
  hitMultiplier: number;

  static fromEntity(entity: CharacterSize): CharacterSizeDto {
    const dto = new CharacterSizeDto();
    dto.id = entity.id;
    dto.index = entity.index;
    dto.name = entity.name;
    dto.hitMultiplier = entity.hitMultiplier;
    return dto;
  }
}
