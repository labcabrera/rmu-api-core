import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import type { CultureView } from '../../../application/read-models/culture-view.js';
import { CultureSkillRankDto } from './culture-skill-rank.dto.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'A culture a character grows up in, with the skill ranks it gives.' })
export class CultureDto {
  @ApiProperty({ description: 'Culture identifier', examples: ['culture-001'] })
  id: string;

  @ApiProperty({ description: 'Version of the stored entity: send it back in a PATCH to detect a concurrent change (409)', examples: [3] })
  version: number;

  @ApiProperty({ description: 'Name of the culture', examples: ['Nomad'] })
  name: string;

  @ApiProperty({ description: 'Culture ranks entries', type: [CultureSkillRankDto] })
  skillRanks: CultureSkillRankDto[];

  @ApiProperty({ description: 'Languages offered by the culture. Missing or empty means all', required: false, type: [String] })
  languages?: string[];

  @ApiProperty({ description: 'Free text with suggested crafts', required: false })
  suggestedCrafts?: string;

  @ApiProperty({ description: 'Free text with suggested vocations', required: false })
  suggestedVocations?: string;

  @ApiProperty({
    description: 'Indicative development cost of the culture ranks (Core Law §12.6). Computed, read only',
    readOnly: true,
    examples: [80],
  })
  developmentCost: number;

  @ApiProperty({ type: String, description: 'Description of the culture' })
  description: string | null;

  @ApiProperty({ type: String, description: 'Image URL of the culture', required: false, examples: ['images/cultures/nomad.png'] })
  imageUrl: string | null;

  @ApiProperty({ description: 'Identifier of the user who owns it', examples: ['user-123'] })
  owner: string;

  @ApiProperty({
    type: String,
    description: 'Who reads it: public (every signed-in user) or private (its owner)',
    required: true,
    examples: ['private'],
  })
  accessType: AccessType;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, admin-only changes) or user',
    required: true,
    examples: ['user'],
  })
  entitySource: EntitySource;

  static fromView(view: CultureView): CultureDto {
    const entity = view.culture;
    const dto = new CultureDto();
    dto.id = entity.id;
    dto.version = entity.version;
    dto.name = entity.name;
    dto.skillRanks = entity.skillRanks?.map(f => CultureSkillRankDto.fromEntity(f)) ?? [];
    if (entity.languages !== undefined) dto.languages = entity.languages;
    if (entity.suggestedCrafts !== undefined) dto.suggestedCrafts = entity.suggestedCrafts;
    if (entity.suggestedVocations !== undefined) dto.suggestedVocations = entity.suggestedVocations;
    dto.developmentCost = view.developmentCost;
    dto.description = entity.description;
    dto.imageUrl = entity.imageUrl;
    dto.owner = entity.owner;
    dto.accessType = entity.accessType;
    dto.entitySource = entity.entitySource;
    return dto;
  }
}

@ApiSchema({ description: 'A page of cultures.' })
export class CulturePageDto {
  @ApiProperty({
    type: [CultureDto],
    description: 'Cultures of the page',
  })
  content: CultureDto[];
  @ApiProperty({
    type: PaginationDto,
    description: 'Position of the page within the results',
  })
  pagination: PaginationDto;
}
