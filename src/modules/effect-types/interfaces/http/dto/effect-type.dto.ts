import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { EffectType } from '../../../domain/aggregates/effect-type.js';
import {
  EFFECT_PROPERTY_REQUIREMENTS,
  type EffectPropertyRequirement,
} from '../../../domain/value-objects/effect-property-requirement.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';

@ApiSchema({ description: 'A type of effect an actor can be under, with the data an effect of that type carries.' })
export class EffectTypeDto {
  @ApiProperty({ description: 'Effect type identifier', examples: ['bleeding'], required: true })
  id: string;

  @ApiProperty({ description: 'Version of the stored entity: send it back in a PATCH to detect a concurrent change (409)', examples: [3] })
  version: number;

  @ApiProperty({ description: 'Indicates if the effect persists over time', examples: [true], required: true })
  isPersistent: boolean;

  @ApiProperty({ description: 'Indicates if the effect can be stacked', examples: [false], required: true })
  isStackable: boolean;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['required'],
    required: true,
    description: 'Whether an effect of this type carries a value: required, optional or forbidden',
  })
  value: EffectPropertyRequirement;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['optional'],
    required: true,
    description: 'Whether an effect of this type carries a modifier: required, optional or forbidden',
  })
  modifier: EffectPropertyRequirement;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['forbidden'],
    required: true,
    description: 'Whether an effect of this type carries a number of rounds: required, optional or forbidden',
  })
  rounds: EffectPropertyRequirement;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['optional'],
    required: true,
    description: 'Whether an effect of this type carries a text: required, optional or forbidden',
  })
  text: EffectPropertyRequirement;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['forbidden'],
    required: true,
    description: 'Whether an effect of this type carries a body location: required, optional or forbidden',
  })
  location: EffectPropertyRequirement;

  @ApiProperty({
    enum: EFFECT_PROPERTY_REQUIREMENTS,
    enumName: 'EffectPropertyRequirement',
    examples: ['forbidden'],
    required: true,
    description: 'Whether an effect of this type carries a delay before it starts: required, optional or forbidden',
  })
  delay: EffectPropertyRequirement;

  @ApiProperty({ description: 'Owner of the effect type', examples: ['user123'], required: true })
  owner: string;

  @ApiProperty({ type: String, description: 'Access type of the effect type', examples: ['public'], required: true })
  accessType: AccessType;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, admin-only changes) or user',
    required: true,
    examples: ['user'],
  })
  entitySource: EntitySource;

  static fromEntity(entity: EffectType): EffectTypeDto {
    const dto = new EffectTypeDto();
    dto.id = entity.id;
    dto.version = entity.version;
    dto.isPersistent = entity.isPersistent;
    dto.isStackable = entity.isStackable;
    dto.value = entity.value;
    dto.modifier = entity.modifier;
    dto.rounds = entity.rounds;
    dto.text = entity.text;
    dto.location = entity.location;
    dto.delay = entity.delay;
    dto.owner = entity.owner;
    dto.accessType = entity.accessType;
    dto.entitySource = entity.entitySource;
    return dto;
  }
}

@ApiSchema({ description: 'A page of types of effect.' })
export class EffectTypePageDto {
  @ApiProperty({
    type: [EffectTypeDto],
    description: 'Effect types of the page',
  })
  content: EffectTypeDto[];

  @ApiProperty({
    type: PaginationDto,
    description: 'Position of the page within the results',
  })
  pagination: PaginationDto;
}
