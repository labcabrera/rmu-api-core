import { type AccessLevel } from '../../../../shared/domain/services/entity-access.js';
import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Race } from '../../../domain/aggregates/race.js';
import { RaceResistancesDto } from './race-resistances.dto.js';
import { RaceStatsDto } from './race-stats.dto.js';
import { SexBasedAttributeDto } from './sex-based-attribute.dto.js';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';
import { RaceTraitDto } from './race-trait.dto.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { RaceSkillBonusDto } from './race-skill-bonus.dto.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'A race of a realm, with its statistics, traits and skill bonuses.' })
export class RaceDto {
  @ApiProperty({ description: 'Unique identifier for the race', examples: ['elf'] })
  id: string;

  @ApiProperty({ description: 'Version of the stored entity: send it back in a PATCH to detect a concurrent change (409)', examples: [3] })
  version: number;

  @ApiProperty({ description: 'Name of the race', examples: ['Elf'] })
  name: string;

  @ApiProperty({ description: 'Archetype of the race', examples: ['wood-elf'] })
  archetype: string;

  @ApiProperty({ description: 'Identifier of the realm the race belongs to', examples: ['lotr'] })
  realmId: string;

  @ApiProperty({ description: 'Size of the race', examples: ['Medium'] })
  sizeId: string;

  @ApiProperty({ description: 'Default stat bonus for the race' })
  stats: RaceStatsDto;

  @ApiProperty({ description: 'Resistances of the race' })
  resistances: RaceResistancesDto;

  @ApiProperty({ description: 'Average height of the race by sex' })
  averageHeight: SexBasedAttributeDto;

  @ApiProperty({ description: 'Average weight of the race by sex' })
  averageWeight: SexBasedAttributeDto;

  @ApiProperty({ description: 'Stride bonus for the race' })
  strideBonus: number;

  @ApiProperty({ description: 'Endurance bonus for the race' })
  enduranceBonus: number;

  @ApiProperty({ description: 'Recovery multiplier for the race' })
  recoveryMultiplier: number;

  @ApiProperty({ description: 'Base hits for the race' })
  baseHits: number;

  @ApiProperty({ description: 'Base development points for the race' })
  baseDevPoints: number;

  @ApiProperty({ description: 'Racial armor type', examples: [1] })
  baseAt: number;

  @ApiProperty({
    description: 'Gold a warband pays for a character of this race at levels 1 to 5, or null when it can not be recruited',
    type: [Number],
    nullable: true,
    examples: [[10, 15, 22, 30, 40]],
  })
  warbandCosts: number[] | null;

  @ApiProperty({ description: 'List of racial talents', examples: [['Night Vision', 'Keen Senses']] })
  talents: string[];

  @ApiProperty({ description: 'List of race traits', type: [RaceTraitDto] })
  traits: RaceTraitDto[];

  @ApiProperty({ description: 'List of racial skill bonuses', type: [RaceSkillBonusDto] })
  skillBonuses: RaceSkillBonusDto[];

  @ApiProperty({ description: 'Default language identifier', type: String, required: false })
  defaultLanguage: string | null;

  @ApiProperty({ type: String, description: 'Description of the race' })
  description: string | null;

  @ApiProperty({
    type: String,
    description: 'Image URL of the race',
    required: false,
    examples: ['https://example.com/images/races/elf.jpg'],
  })
  imageUrl: string | null;

  @ApiProperty({ description: 'Identifier of the user who owns it', examples: ['user123'] })
  owner: string;

  @ApiProperty({ type: String, description: 'Who reads it: public (every signed-in user) or private (its owner)', required: true })
  accessType: AccessType;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, admin-only changes) or user',
    required: true,
    examples: ['user'],
  })
  entitySource: EntitySource;

  @ApiProperty({
    enum: ['read', 'write', 'manage'],
    required: false,
    description: 'What the caller can do: read, or write (change and delete it); follows the realm when it has one',
    examples: ['write'],
  })
  access?: AccessLevel;

  static fromEntity(entity: Race, access?: AccessLevel): RaceDto {
    const dto = new RaceDto();
    if (access) dto.access = access;
    dto.id = entity.id;
    dto.version = entity.version;
    dto.name = entity.name;
    dto.archetype = entity.archetype;
    dto.realmId = entity.realmId;
    dto.sizeId = entity.sizeId;
    dto.stats = entity.stats;
    dto.resistances = entity.resistances;
    dto.averageHeight = entity.averageHeight;
    dto.averageWeight = entity.averageWeight;
    dto.strideBonus = entity.strideBonus;
    dto.enduranceBonus = entity.enduranceBonus;
    dto.recoveryMultiplier = entity.recoveryMultiplier;
    dto.baseHits = entity.baseHits;
    dto.baseDevPoints = entity.baseDevPoints;
    dto.baseAt = entity.baseAt;
    dto.warbandCosts = entity.warbandCosts;
    dto.defaultLanguage = entity.defaultLanguage;
    dto.talents = entity.talents;
    dto.traits = entity.traits ? entity.traits.map(t => RaceTraitDto.fromEntity(t)) : [];
    dto.skillBonuses = entity.skillBonuses ? entity.skillBonuses.map(b => RaceSkillBonusDto.fromEntity(b)) : [];
    dto.description = entity.description;
    dto.imageUrl = entity.imageUrl;
    dto.owner = entity.owner;
    dto.accessType = entity.accessType;
    dto.entitySource = entity.entitySource;
    return dto;
  }
}

@ApiSchema({ description: 'A page of races.' })
export class RacePageDto {
  @ApiProperty({
    type: [RaceDto],
    description: 'Races of the page',
  })
  content: RaceDto[];
  @ApiProperty({
    type: PaginationDto,
    description: 'Position of the page within the results',
  })
  pagination: PaginationDto;
}
