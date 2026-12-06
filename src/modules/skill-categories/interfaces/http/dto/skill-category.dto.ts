import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';
import { ManeuverProfileDto } from './maneuver-profile.dto.js';
import { SkillCategory } from '../../../domain/entities/skill-category.js';

@ApiSchema({ description: 'A category that groups skills.' })
export class SkillCategoryDto {
  @ApiProperty({ description: 'Identifier of the category', examples: ['animals'] })
  id: string;

  @ApiProperty({ description: 'List of stats that apply a benefit to the skill', examples: [['em', 'co']] })
  bonus: string[];

  @ApiProperty({ type: Number, description: 'Realm bonus count', examples: [2], nullable: true })
  realmBonus: number | null;

  @ApiProperty({ description: 'Own maneuver profile of the category (no defaults applied)', type: ManeuverProfileDto, required: false })
  maneuver?: ManeuverProfileDto;

  static fromEntity(entity: SkillCategory): SkillCategoryDto {
    const dto = new SkillCategoryDto();
    dto.id = entity.id;
    dto.bonus = entity.bonus || [];
    dto.realmBonus = entity.realmBonus;
    dto.maneuver = ManeuverProfileDto.fromProfile(entity.maneuver);
    return dto;
  }
}

@ApiSchema({ description: 'A page of skill categories.' })
export class SkillCategoryPageDto {
  @ApiProperty({
    type: [SkillCategoryDto],
    description: 'Skill categories of the page',
  })
  content: SkillCategoryDto[];
  @ApiProperty({
    type: PaginationDto,
    description: 'Position of the page within the results',
  })
  pagination: PaginationDto;
}
