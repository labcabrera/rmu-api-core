import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import {
  CULTURE_REGIONS,
  CULTURE_SKILL_RANK_TYPES,
  CultureSkillRank,
  type CultureSkillRankProps,
} from '../../../domain/value-objects/culture-skill-rank.js';
import type { CultureRegion, CultureSkillRankType } from '../../../domain/value-objects/culture-skill-rank.js';

/**
 * Culture ranks entry. The fields each type needs are checked by the domain:
 * 'skill' (skillId, optional specialization), 'skill-choice' (skillIds), 'category-pool' (categoryIds),
 * 'languages' (no skill fields) and 'region' (skillId and region).
 */
@ApiSchema({ description: 'An entry of the skill ranks a culture gives: ranks in a skill, or ranks to spread among several.' })
export class CultureSkillRankDto {
  @ApiProperty({ description: 'What the entry gives ranks in', enum: CULTURE_SKILL_RANK_TYPES, examples: ['skill'] })
  @IsIn(CULTURE_SKILL_RANK_TYPES)
  type: CultureSkillRankType;

  @ApiProperty({ description: "Skill identifier. Required for 'skill' and 'region'", required: false, examples: ['body-development'] })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  skillId?: string;

  @ApiProperty({
    description: "Skills to choose from. Required for 'skill-choice'; the player picks the specialization",
    required: false,
    type: [String],
    examples: [['skill-a', 'skill-b']],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @IsOptional()
  skillIds?: string[];

  @ApiProperty({ description: "Fixed specialization. Only for 'skill'", required: false, examples: ['blade'] })
  @IsString()
  @IsOptional()
  specialization?: string;

  @ApiProperty({
    description: "Skill categories the ranks can be spread over. Required for 'category-pool'",
    required: false,
    type: [String],
    examples: [['crafting', 'vocation']],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @IsOptional()
  categoryIds?: string[];

  @ApiProperty({ description: 'Ranks given by the entry (greater than 0)', examples: [2] })
  @IsInt()
  @Min(1)
  ranks: number;

  @ApiProperty({ description: 'Maximum ranks per skill when spreading the ranks (greater than 0)', required: false, examples: [2] })
  @IsInt()
  @Min(1)
  @IsOptional()
  maxRanksPerSkill?: number;

  @ApiProperty({ description: "Region the specialization refers to. Required for 'region'", required: false, enum: CULTURE_REGIONS })
  @IsIn(CULTURE_REGIONS)
  @IsOptional()
  region?: CultureRegion;

  static fromEntity(entity: CultureSkillRank): CultureSkillRankDto {
    const dto = new CultureSkillRankDto();
    dto.type = entity.type;
    if (entity.skillId !== undefined) dto.skillId = entity.skillId;
    if (entity.skillIds !== undefined) dto.skillIds = entity.skillIds;
    if (entity.specialization !== undefined) dto.specialization = entity.specialization;
    if (entity.categoryIds !== undefined) dto.categoryIds = entity.categoryIds;
    dto.ranks = entity.ranks;
    if (entity.maxRanksPerSkill !== undefined) dto.maxRanksPerSkill = entity.maxRanksPerSkill;
    if (entity.region !== undefined) dto.region = entity.region;
    return dto;
  }

  static toProps(dto: CultureSkillRankDto): CultureSkillRankProps {
    return {
      type: dto.type,
      skillId: dto.skillId,
      skillIds: dto.skillIds,
      specialization: dto.specialization,
      categoryIds: dto.categoryIds,
      ranks: dto.ranks,
      maxRanksPerSkill: dto.maxRanksPerSkill,
      region: dto.region,
    };
  }
}
