import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';
import { ManeuverModifier } from '../../../domain/aggregates/maneuver-modifier.js';
import { MANEUVER_MODIFIER_CONTEXTS, MANEUVER_MODIFIER_TYPES } from '../../../domain/value-objects/maneuver-modifier-type.vo.js';
import type { ManeuverModifierContext, ManeuverModifierType } from '../../../domain/value-objects/maneuver-modifier-type.vo.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'One of the options of a modifier of type choice.' })
export class ManeuverModifierOptionDto {
  @ApiProperty({ description: 'Key of the option, unique within the modifier', examples: ['option-a'] })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ description: 'Value added when the option is selected', examples: [10] })
  @IsNumber()
  value: number;
}

@ApiSchema({ description: 'The maneuvers a modifier applies to.' })
export class ManeuverModifierScopeDto {
  @ApiProperty({ description: 'Skills the modifier applies to', examples: [['some-skill']], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  skillIds?: string[];

  @ApiProperty({ description: 'Skill categories the modifier applies to', examples: [['some-category']], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  categoryIds?: string[];

  @ApiProperty({
    description: 'Contexts the modifier is limited to (Trading: buying or selling); every one when missing',
    enum: MANEUVER_MODIFIER_CONTEXTS,
    isArray: true,
    required: false,
  })
  @IsArray()
  @IsIn(MANEUVER_MODIFIER_CONTEXTS, { each: true })
  @IsOptional()
  contexts?: ManeuverModifierContext[];
}

@ApiSchema({ description: 'A modifier that may apply to a maneuver roll.' })
export class ManeuverModifierDto {
  @ApiProperty({ description: 'Identifier of the modifier', examples: ['0f0e3c1a-2b7c-4c1e-9f62-3f1d2c3b4a5d'] })
  id: string;

  @ApiProperty({ description: 'Version of the stored entity: send it back in a PATCH to detect a concurrent change (409)', examples: [3] })
  version: number;

  @ApiProperty({ description: 'Unique key, also used as translation key', examples: ['some-modifier'] })
  key: string;

  @ApiProperty({ type: ManeuverModifierScopeDto, description: 'Maneuvers the modifier applies to' })
  scope: ManeuverModifierScopeDto;

  @ApiProperty({
    enum: MANEUVER_MODIFIER_TYPES,
    examples: ['choice'],
    description: 'How the modifier is applied: flag (on or off), choice (one of its options) or number (a value per unit)',
  })
  type: ManeuverModifierType;

  @ApiProperty({ description: 'flag: value added when selected', required: false })
  value?: number;

  @ApiProperty({ description: 'choice: options', type: [ManeuverModifierOptionDto], required: false })
  options?: ManeuverModifierOptionDto[];

  @ApiProperty({ description: 'number: value added per unit', required: false })
  perUnit?: number;

  @ApiProperty({ description: 'number: minimum units', required: false })
  min?: number;

  @ApiProperty({ description: 'number: maximum units', required: false })
  max?: number;

  @ApiProperty({ required: false, description: 'Explanation of the modifier' })
  description?: string;

  @ApiProperty({ description: 'Reference only: listed, never added to a maneuver roll (OB/DB modifiers)', examples: [false] })
  reference: boolean;

  @ApiProperty({
    type: String,
    examples: ['public'],
    description: 'Who reads the modifier: public (every signed-in user) or private (its owner)',
  })
  accessType: AccessType;

  @ApiProperty({ description: 'Identifier of the user who owns the modifier' })
  owner: string;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, admin-only changes) or user',
    required: true,
    examples: ['user'],
  })
  entitySource: EntitySource;

  static fromEntity(entity: ManeuverModifier): ManeuverModifierDto {
    const dto = new ManeuverModifierDto();
    dto.id = entity.id;
    dto.version = entity.version;
    dto.key = entity.key;
    dto.scope = { ...entity.scope };
    dto.type = entity.type;
    dto.value = entity.value;
    dto.options = entity.options?.map(option => ({ key: option.key, value: option.value }));
    dto.perUnit = entity.perUnit;
    dto.min = entity.min;
    dto.max = entity.max;
    dto.description = entity.description;
    dto.reference = entity.reference;
    dto.accessType = entity.accessType;
    dto.owner = entity.owner;
    dto.entitySource = entity.entitySource;
    return dto;
  }
}

@ApiSchema({ description: 'A page of maneuver modifiers.' })
export class ManeuverModifierPageDto {
  @ApiProperty({ type: [ManeuverModifierDto], description: 'Maneuver modifiers of the page' })
  content: ManeuverModifierDto[];

  @ApiProperty({ type: PaginationDto, description: 'Position of the page within the results' })
  pagination: PaginationDto;
}

export class ManeuverModifierDefinitionFields {
  @ApiProperty({ type: ManeuverModifierScopeDto, description: 'Maneuvers the modifier applies to' })
  @ValidateNested()
  @Type(() => ManeuverModifierScopeDto)
  scope: ManeuverModifierScopeDto;

  @ApiProperty({ required: false, description: 'flag: value added when selected' })
  @IsNumber()
  @IsOptional()
  value?: number;

  @ApiProperty({ type: [ManeuverModifierOptionDto], required: false, description: 'choice: options' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ManeuverModifierOptionDto)
  @IsOptional()
  options?: ManeuverModifierOptionDto[];

  @ApiProperty({ required: false, description: 'number: value added per unit' })
  @IsNumber()
  @IsOptional()
  perUnit?: number;

  @ApiProperty({ required: false, description: 'number: minimum units' })
  @IsNumber()
  @IsOptional()
  min?: number;

  @ApiProperty({ required: false, description: 'number: maximum units' })
  @IsNumber()
  @IsOptional()
  max?: number;

  @ApiProperty({ required: false, description: 'Explanation of the modifier' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false, description: 'Reference only: listed, never added to a maneuver roll' })
  @IsBoolean()
  @IsOptional()
  reference?: boolean;
}
