import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { CreateEffectTypeCommand } from '../../../application/cqrs/commands/create-effect-type.command.js';
import {
  EFFECT_PROPERTY_REQUIREMENTS,
  type EffectPropertyRequirement,
} from '../../../domain/value-objects/effect-property-requirement.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

export class CreateEffectTypeDto {
  @ApiProperty({ description: 'Effect type identifier', examples: ['bleeding'] })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'Indicates if the effect persists over time', examples: [true] })
  @IsBoolean()
  isPersistent: boolean;

  @ApiProperty({ description: 'Indicates if the effect can be stacked', examples: [false] })
  @IsBoolean()
  isStackable: boolean;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['required'] })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  value: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['optional'] })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  modifier: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['forbidden'] })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  rounds: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['optional'] })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  text: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['forbidden'] })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  location: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['forbidden'] })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  delay: EffectPropertyRequirement;

  @ApiProperty({ type: String, description: 'Access type of the effect type', examples: ['public'] })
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

  static toCommand(dto: CreateEffectTypeDto, userId: string, roles: string[]): CreateEffectTypeCommand {
    return new CreateEffectTypeCommand(
      dto.id,
      dto.isPersistent,
      dto.isStackable,
      dto.value,
      dto.modifier,
      dto.rounds,
      dto.text,
      dto.location,
      dto.delay,
      dto.accessType,
      userId,
      roles,
      dto.entitySource,
    );
  }
}
