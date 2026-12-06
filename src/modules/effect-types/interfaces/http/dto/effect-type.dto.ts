import { ApiProperty } from '@nestjs/swagger';
import { EffectType } from '../../../domain/aggregates/effect-type.js';
import {
  EFFECT_PROPERTY_REQUIREMENTS,
  type EffectPropertyRequirement,
} from '../../../domain/value-objects/effect-property-requirement.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';

export class EffectTypeDto {
  @ApiProperty({ description: 'Effect type identifier', examples: ['bleeding'], required: true })
  id: string;

  @ApiProperty({ description: 'Version of the stored entity: send it back in a PATCH to detect a concurrent change (409)', examples: [3] })
  version: number;

  @ApiProperty({ description: 'Indicates if the effect persists over time', examples: [true], required: true })
  isPersistent: boolean;

  @ApiProperty({ description: 'Indicates if the effect can be stacked', examples: [false], required: true })
  isStackable: boolean;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['required'], required: true })
  value: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['optional'], required: true })
  modifier: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['forbidden'], required: true })
  rounds: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['optional'], required: true })
  text: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['forbidden'], required: true })
  location: EffectPropertyRequirement;

  @ApiProperty({ enum: EFFECT_PROPERTY_REQUIREMENTS, enumName: 'EffectPropertyRequirement', examples: ['forbidden'], required: true })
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

export class EffectTypePageDto {
  @ApiProperty({
    type: [EffectTypeDto],
    description: 'Effect types',
  })
  content: EffectTypeDto[];

  @ApiProperty({
    type: PaginationDto,
    description: 'Pagination information',
  })
  pagination: PaginationDto;
}
