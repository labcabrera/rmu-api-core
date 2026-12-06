import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { ProfessionSkillCostsDto } from './profession-skill-cost.dto.js';
import { CreateProfessionCommand } from '../../../application/cqrs/commands/create-profession.command.js';
import { IsArray, IsObject, IsOptional, IsString, IsIn, IsInt, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import type { RealmType } from '../../../domain/value-objects/realm-type.vo.js';
import type { ProfessionArchetype } from '../../../domain/value-objects/profession-archetype.vo.js';
import { ACCESS_TYPES, type AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Data to create a profession.' })
export class CreateProfessionDto {
  @ApiProperty({ description: 'Identifier of the profession, unique', examples: ['warrior'] })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Available realm types for the profession', required: true, examples: [['channeling']] })
  @IsArray()
  @IsString({ each: true })
  availableRealmTypes: RealmType[];

  @ApiProperty({ description: 'Fixed realm types for the profession', required: true, examples: [['channeling']] })
  @IsArray()
  @IsString({ each: true })
  fixedRealmTypes: RealmType[];

  @ApiProperty({ type: String, description: 'Archetype for the profession', required: true, examples: ['non-spellcaster'] })
  @IsString()
  archetype: ProfessionArchetype;

  @ApiProperty({ description: 'Skill costs associated with the profession', required: true })
  @IsObject()
  @ValidateNested()
  @Type(() => ProfessionSkillCostsDto)
  skillCosts: ProfessionSkillCostsDto;

  @ApiProperty({ description: 'List of available professional skills', required: true, examples: [['riding', 'perception']] })
  @IsArray()
  @IsString({ each: true })
  professionalSkills: string[];

  @ApiProperty({ type: String, description: 'Description of the profession', examples: ['A brave warrior skilled in combat.'] })
  @IsString()
  @IsOptional()
  description: string | undefined;

  @ApiProperty({ type: String, description: 'Image URL for the profession', examples: ['https://example.com/warrior.png'] })
  @IsString()
  @IsOptional()
  imageUrl?: string | undefined;

  @ApiProperty({
    type: String,
    description: 'Who reads it: public (every signed-in user) or private (its owner)',
    required: true,
    examples: ['public'],
  })
  @IsIn(ACCESS_TYPES)
  accessType: AccessType;

  @ApiProperty({
    type: Number,
    nullable: true,
    required: false,
    description: 'Most base lists of the profession a character develops as base lists. Missing or null has no limit',
    examples: [6],
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  baseListLimit?: number | null;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, only an admin sets it) or user. Missing on create means user',
    required: false,
    examples: ['user'],
  })
  @IsOptional()
  @IsIn(ENTITY_SOURCES)
  entitySource?: EntitySource;

  static toCommand(dto: CreateProfessionDto, userId: string, roles: string[]): CreateProfessionCommand {
    return new CreateProfessionCommand(
      dto.id,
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
      dto.entitySource,
      dto.baseListLimit,
    );
  }
}
