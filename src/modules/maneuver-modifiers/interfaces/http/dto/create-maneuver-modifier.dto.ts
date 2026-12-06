import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { CreateManeuverModifierCommand } from '../../../application/cqrs/commands/create-maneuver-modifier.command.js';
import { MANEUVER_MODIFIER_TYPES } from '../../../domain/value-objects/maneuver-modifier-type.vo.js';
import type { ManeuverModifierType } from '../../../domain/value-objects/maneuver-modifier-type.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ManeuverModifierDefinitionFields } from './maneuver-modifier.dto.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Data to create a maneuver modifier.' })
export class CreateManeuverModifierDto extends ManeuverModifierDefinitionFields {
  @ApiProperty({ description: 'Key of the modifier, unique', examples: ['some-modifier'] })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({
    enum: MANEUVER_MODIFIER_TYPES,
    examples: ['flag'],
    description: 'How the modifier is applied: flag (on or off), choice (one of its options) or number (a value per unit)',
  })
  @IsIn(MANEUVER_MODIFIER_TYPES)
  type: ManeuverModifierType;

  @ApiProperty({
    type: String,
    examples: ['public'],
    description: 'Who reads the modifier: public (every signed-in user) or private (its owner)',
  })
  @IsIn(['public', 'private'])
  accessType: AccessType;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, only an admin sets it) or user. Missing on create means user',
    required: false,
    examples: ['user'],
  })
  @IsOptional()
  @IsIn(ENTITY_SOURCES)
  entitySource?: EntitySource;

  static toCommand(dto: CreateManeuverModifierDto, userId: string, roles: string[]): CreateManeuverModifierCommand {
    return new CreateManeuverModifierCommand(
      {
        key: dto.key,
        scope: dto.scope,
        type: dto.type,
        value: dto.value,
        options: dto.options,
        perUnit: dto.perUnit,
        min: dto.min,
        max: dto.max,
        description: dto.description,
        reference: dto.reference,
      },
      dto.accessType,
      userId,
      roles,
      dto.entitySource,
    );
  }
}
