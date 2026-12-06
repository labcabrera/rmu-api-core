import { ApiProperty, PartialType, ApiSchema } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, IsInt, Min } from 'class-validator';
import { UpdateManeuverModifierCommand } from '../../../application/cqrs/commands/update-maneuver-modifier.command.js';
import { MANEUVER_MODIFIER_TYPES } from '../../../domain/value-objects/maneuver-modifier-type.vo.js';
import type { ManeuverModifierType } from '../../../domain/value-objects/maneuver-modifier-type.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ManeuverModifierDefinitionFields } from './maneuver-modifier.dto.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Fields of a maneuver modifier to change. A missing field keeps its value.' })
export class UpdateManeuverModifierDto extends PartialType(ManeuverModifierDefinitionFields) {
  @ApiProperty({ required: false, description: 'Key of the modifier' })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  key?: string;

  @ApiProperty({
    enum: MANEUVER_MODIFIER_TYPES,
    required: false,
    description: 'How the modifier is applied: flag (on or off), choice (one of its options) or number (a value per unit)',
  })
  @IsIn(MANEUVER_MODIFIER_TYPES)
  @IsOptional()
  type?: ManeuverModifierType;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Who reads the modifier: public (every signed-in user) or private (its owner)',
  })
  @IsIn(['public', 'private'])
  @IsOptional()
  accessType?: AccessType;

  @ApiProperty({
    description: 'Version the client read (from the GET); a different stored version is a 409',
    required: false,
    examples: [3],
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  version?: number;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook) or user. Only an admin changes it to system; the owner never changes',
    required: false,
    examples: ['user'],
  })
  @IsOptional()
  @IsIn(ENTITY_SOURCES)
  entitySource?: EntitySource;

  static toCommand(id: string, dto: UpdateManeuverModifierDto, userId: string, roles: string[]): UpdateManeuverModifierCommand {
    return new UpdateManeuverModifierCommand(
      id,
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
        accessType: dto.accessType,
      },
      userId,
      roles,
      dto.version,
      dto.entitySource,
    );
  }
}
