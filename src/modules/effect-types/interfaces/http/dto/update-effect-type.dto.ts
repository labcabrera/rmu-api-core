import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsInt, Min } from 'class-validator';
import { UpdateEffectTypeCommand } from '../../../application/cqrs/commands/update-effect-type.command.js';
import {
  EFFECT_PROPERTY_REQUIREMENTS,
  type EffectPropertyRequirement,
} from '../../../domain/value-objects/effect-property-requirement.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Fields of a type of effect to change. A missing field keeps its value.' })
export class UpdateEffectTypeDto {
  @ApiProperty({ type: Boolean, description: 'Indicates if the effect persists over time', examples: [true], required: false })
  @IsBoolean()
  @IsOptional()
  isPersistent: boolean | undefined;

  @ApiProperty({ type: Boolean, description: 'Indicates if the effect can be stacked', examples: [false], required: false })
  @IsBoolean()
  @IsOptional()
  isStackable: boolean | undefined;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['required'],
    required: false,
    description: 'Whether an effect of this type carries a value: required, optional or forbidden',
  })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  @IsOptional()
  value: EffectPropertyRequirement | undefined;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['optional'],
    required: false,
    description: 'Whether an effect of this type carries a modifier: required, optional or forbidden',
  })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  @IsOptional()
  modifier: EffectPropertyRequirement | undefined;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['forbidden'],
    required: false,
    description: 'Whether an effect of this type carries a number of rounds: required, optional or forbidden',
  })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  @IsOptional()
  rounds: EffectPropertyRequirement | undefined;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['optional'],
    required: false,
    description: 'Whether an effect of this type carries a text: required, optional or forbidden',
  })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  @IsOptional()
  text: EffectPropertyRequirement | undefined;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['forbidden'],
    required: false,
    description: 'Whether an effect of this type carries a body location: required, optional or forbidden',
  })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  @IsOptional()
  location: EffectPropertyRequirement | undefined;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['forbidden'],
    required: false,
    description: 'Whether an effect of this type carries a delay before it starts: required, optional or forbidden',
  })
  @IsIn(EFFECT_PROPERTY_REQUIREMENTS)
  @IsOptional()
  delay: EffectPropertyRequirement | undefined;

  @ApiProperty({ type: String, description: 'Access type of the effect type', examples: ['public'], required: false })
  @IsIn(['public', 'private'])
  @IsOptional()
  accessType: AccessType | undefined;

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

  static toCommand(id: string, dto: UpdateEffectTypeDto, userId: string, roles: string[]): UpdateEffectTypeCommand {
    return new UpdateEffectTypeCommand(
      id,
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
      dto.version,
      dto.entitySource,
    );
  }
}
