import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString, ValidateNested, IsIn } from 'class-validator';
import { ManeuverProfileDto } from '../../../../skill-categories/interfaces/http/dto/maneuver-profile.dto.js';
import type { EnumerationCategory } from '../../../../enumerations/domain/value-objects/enumeration-category.vo.js';
import { ACCESS_TYPES, type AccessType } from '../../../../shared/domain/entities/access-type.js';
import { CreateSkillCommand } from '../../../application/cqrs/commands/create-skill.command.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Data to create a skill.' })
export class CreateSkillDto {
  @ApiProperty({ description: 'Unique identifier of the skill', examples: ['animal-handling'] })
  @IsString()
  @IsNotEmpty()
  id!: string;

  @ApiProperty({ description: 'Category identifier of the skill', examples: ['animal'] })
  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @ApiProperty({ description: 'Bonus attributes of the skill', examples: [['strength', 'dexterity']] })
  @IsArray()
  bonus!: string[];

  @ApiProperty({ type: String, description: 'Specialization of the skill', examples: ['tracking'] })
  @IsString()
  @IsOptional()
  specialization: EnumerationCategory | null;

  @ApiProperty({ description: 'The specialization is suggested, not required', required: false, examples: [false] })
  @IsBoolean()
  @IsOptional()
  specializationOptional?: boolean;

  @ApiProperty({ type: String, description: 'Access type of the skill', examples: ['public'] })
  @IsIn(ACCESS_TYPES)
  accessType: AccessType;

  @ApiProperty({ description: 'Maneuver profile values that override the category profile', type: ManeuverProfileDto, required: false })
  @ValidateNested()
  @Type(() => ManeuverProfileDto)
  @IsOptional()
  maneuver?: ManeuverProfileDto;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, only an admin sets it) or user. Missing on create means user',
    required: false,
    examples: ['user'],
  })
  @IsOptional()
  @IsIn(ENTITY_SOURCES)
  entitySource?: EntitySource;

  static toCommand(dto: CreateSkillDto, userId: string, roles: string[]): CreateSkillCommand {
    return new CreateSkillCommand(
      dto.id,
      dto.categoryId,
      dto.bonus,
      dto.specialization,
      dto.accessType,
      ManeuverProfileDto.toProfile(dto.maneuver),
      userId,
      roles,
      dto.specializationOptional,
      dto.entitySource,
    );
  }
}
