import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { ProfessionSkillCostsDto } from './profession-skill-cost.dto.js';
import { IsArray, IsObject, IsOptional, IsString, IsInt, Min, IsIn, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { UpdateProfessionCommand } from '../../../application/cqrs/commands/update-profession.command.js';
import type { RealmType } from '../../../domain/value-objects/realm-type.vo.js';
import type { ProfessionArchetype } from '../../../domain/value-objects/profession-archetype.vo.js';
import { ACCESS_TYPES, type AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Fields of a profession to change. A missing field keeps its value.' })
export class UpdateProfessionDto {
  @ApiProperty({ type: [String], description: 'Available realm types for the profession', required: false, examples: [['channeling']] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  availableRealmTypes: RealmType[] | undefined;

  @ApiProperty({ type: [String], description: 'Fixed realm types for the profession', required: false, examples: [['channeling']] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  fixedRealmTypes: RealmType[] | undefined;

  @ApiProperty({ type: String, description: 'Archetype for the profession', required: false, examples: ['non-spellcaster'] })
  @IsString()
  @IsOptional()
  archetype: ProfessionArchetype | undefined;

  @ApiProperty({ description: 'Skill costs associated with the profession', required: false })
  @IsObject()
  @ValidateNested()
  @Type(() => ProfessionSkillCostsDto)
  @IsOptional()
  skillCosts: ProfessionSkillCostsDto | undefined;

  @ApiProperty({
    type: [String],
    description: 'List of available professional skills',
    required: false,
    examples: [['riding', 'perception']],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  professionalSkills: string[] | undefined;

  @ApiProperty({
    type: String,
    description: 'Description of the profession',
    examples: ['A brave warrior skilled in combat.'],
    required: false,
  })
  @IsString()
  @IsOptional()
  description: string | undefined;

  @ApiProperty({
    type: String,
    description: 'Image URL for the profession',
    examples: ['https://example.com/warrior.png'],
    required: false,
  })
  @IsString()
  @IsOptional()
  imageUrl: string | undefined;

  @ApiProperty({ type: String, description: 'Access type for the profession', examples: ['public'], required: false })
  @IsIn(ACCESS_TYPES)
  @IsOptional()
  accessType: AccessType | undefined;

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
    type: Number,
    nullable: true,
    required: false,
    description: 'Most base lists of the profession a character develops as base lists. null removes the limit; missing leaves it',
    examples: [6],
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  baseListLimit?: number | null;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook) or user. Only an admin changes it to system; the owner never changes',
    required: false,
    examples: ['user'],
  })
  @IsOptional()
  @IsIn(ENTITY_SOURCES)
  entitySource?: EntitySource;

  static toCommand(professionId: string, dto: UpdateProfessionDto, userId: string, roles: string[]): UpdateProfessionCommand {
    return new UpdateProfessionCommand(
      professionId,
      dto.archetype,
      dto.availableRealmTypes,
      dto.fixedRealmTypes,
      dto.skillCosts,
      dto.professionalSkills,
      dto.description,
      dto.imageUrl,
      dto.accessType,
      userId,
      roles,
      dto.version,
      dto.entitySource,
      dto.baseListLimit,
    );
  }
}
