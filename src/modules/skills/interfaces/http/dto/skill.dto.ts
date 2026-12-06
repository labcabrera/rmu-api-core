import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import type { EnumerationCategory } from '../../../../enumerations/domain/value-objects/enumeration-category.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';
import type { SkillView } from '../../../application/read-models/skill-view.js';
import { EffectiveManeuverProfileDto, ManeuverProfileDto } from '../../../../skill-categories/interfaces/http/dto/maneuver-profile.dto.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'A skill a character develops.' })
export class SkillDto {
  @ApiProperty({ description: 'Unique identifier of the skill', examples: ['animal-handling'] })
  id: string;

  @ApiProperty({ description: 'Version of the stored entity: send it back in a PATCH to detect a concurrent change (409)', examples: [3] })
  version: number;

  @ApiProperty({ description: 'Category of the skill', examples: ['animal'] })
  categoryId: string;

  @ApiProperty({ description: 'List of stats that apply a benefit to the skill', examples: [['em', 'co']] })
  bonus: string[];

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Enumeration category of the specializations of the skill',
    examples: ['animal-type'],
  })
  specialization: EnumerationCategory | null;

  @ApiProperty({ description: 'The specialization is suggested, not required', examples: [false] })
  specializationOptional: boolean;

  @ApiProperty({ type: String, description: 'Access type of the skill', examples: ['public'] })
  accessType: AccessType;

  @ApiProperty({ description: 'Owner of the skill: the user that created it', examples: ['user123'], required: true })
  owner: string;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, admin-only changes) or user',
    required: true,
    examples: ['user'],
  })
  entitySource: EntitySource;

  @ApiProperty({
    description: 'Effective maneuver profile: category profile overridden by the skill values, with defaults',
    type: EffectiveManeuverProfileDto,
  })
  maneuver: EffectiveManeuverProfileDto;

  @ApiProperty({
    description: 'Maneuver values stored on the skill itself (overrides of the category profile). Omitted when none.',
    type: ManeuverProfileDto,
    required: false,
  })
  maneuverOverrides?: ManeuverProfileDto;

  static fromView(view: SkillView): SkillDto {
    const entity = view.skill;
    const dto = new SkillDto();
    dto.id = entity.id;
    dto.version = entity.version;
    dto.categoryId = entity.categoryId;
    dto.bonus = entity.bonus || [];
    dto.specialization = entity.specialization;
    dto.specializationOptional = entity.specializationOptional;
    dto.accessType = entity.accessType;
    dto.owner = entity.owner;
    dto.entitySource = entity.entitySource;
    dto.maneuver = EffectiveManeuverProfileDto.fromProfile(view.maneuver);
    dto.maneuverOverrides = ManeuverProfileDto.fromProfile(entity.maneuver);
    return dto;
  }
}

@ApiSchema({ description: 'A page of skills.' })
export class SkillPageDto {
  @ApiProperty({
    type: [SkillDto],
    description: 'Skills of the page',
  })
  content: SkillDto[];
  @ApiProperty({
    type: PaginationDto,
    description: 'Position of the page within the results',
  })
  pagination: PaginationDto;
}
