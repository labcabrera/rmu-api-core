import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested, IsInt, Min, IsIn } from 'class-validator';
import { ManeuverProfileDto } from '../../../../skill-categories/interfaces/http/dto/maneuver-profile.dto.js';
import type { EnumerationCategory } from '../../../../enumerations/domain/value-objects/enumeration-category.vo.js';
import { ACCESS_TYPES, type AccessType } from '../../../../shared/domain/entities/access-type.js';
import { UpdateSkillCommand } from '../../../application/cqrs/commands/update-skill.command.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Fields of a skill to change. A missing field keeps its value.' })
export class UpdateSkillDto {
  @ApiProperty({ type: String, description: 'Category identifier of the skill', examples: ['animal'], required: false })
  @IsString()
  @IsOptional()
  categoryId: string | undefined;

  @ApiProperty({ type: [String], description: 'Bonus attributes of the skill', examples: [['st', 'co']], required: false })
  @IsArray()
  @IsOptional()
  bonus: string[] | undefined;

  @ApiProperty({ type: String, description: 'Specialization of the skill', examples: ['tracking'], required: false })
  @IsString()
  @IsOptional()
  specialization: EnumerationCategory | undefined;

  @ApiProperty({ description: 'The specialization is suggested, not required', required: false, examples: [true] })
  @IsBoolean()
  @IsOptional()
  specializationOptional?: boolean;

  @ApiProperty({ type: String, description: 'Access type of the skill', examples: ['public'], required: false })
  @IsIn(ACCESS_TYPES)
  @IsOptional()
  accessType: AccessType;

  @ApiProperty({
    description: 'Maneuver profile values that override the category profile (replaces the stored ones; null removes them)',
    type: ManeuverProfileDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => ManeuverProfileDto)
  @IsOptional()
  maneuver?: ManeuverProfileDto | null;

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

  static toCommand(id: string, dto: UpdateSkillDto, userId: string, roles: string[]): UpdateSkillCommand {
    return new UpdateSkillCommand(
      id,
      dto.categoryId,
      dto.bonus,
      dto.specialization,
      dto.accessType,
      dto.maneuver === null ? null : ManeuverProfileDto.toProfile(dto.maneuver),
      userId,
      roles,
      dto.version,
      dto.specializationOptional,
      dto.entitySource,
    );
  }
}
