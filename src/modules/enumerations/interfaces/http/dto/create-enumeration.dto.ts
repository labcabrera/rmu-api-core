import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString, IsOptional, ValidateIf } from 'class-validator';
import { CreateEnumerationCommand } from '../../../application/cqrs/commands/create-enumeration.command.js';
import { ENUMERATION_CATEGORIES, type EnumerationCategory } from '../../../domain/value-objects/enumeration-category.vo.js';
import { ACCESS_TYPES, type AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Data to create an enumeration.' })
export class CreateEnumerationDto {
  @ApiProperty({ description: 'Name as the user writes it', examples: ['Black Speech'], required: false })
  @ValidateIf((dto: CreateEnumerationDto) => !dto.key || dto.name !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({
    description: 'Key; normalized to kebab-case. Derived from the name when missing',
    examples: ['black-speech'],
    required: false,
  })
  @ValidateIf((dto: CreateEnumerationDto) => !dto.name || dto.key !== undefined)
  @IsString()
  @IsNotEmpty()
  key?: string;

  @ApiProperty({
    description: 'Enumeration category',
    examples: ['animal'],
    enum: ENUMERATION_CATEGORIES,
    enumName: 'EnumerationCategory',
    required: true,
  })
  @IsIn(ENUMERATION_CATEGORIES)
  @IsNotEmpty()
  category: EnumerationCategory;

  @ApiProperty({ type: String, description: 'Optional realm id for the enumeration', examples: ['realm-123'], required: false })
  @IsString()
  @IsOptional()
  realmId?: string | null;

  @ApiProperty({ type: String, description: 'Explanation of the value', examples: ['A large hoofed mammal'], required: false })
  @IsString()
  @IsOptional()
  description?: string | null;

  @ApiProperty({
    type: String,
    description: 'Address of the image of the value',
    examples: ['https://example.com/horse.png'],
    required: false,
  })
  @IsString()
  @IsOptional()
  imageUrl?: string | null;

  @ApiProperty({ type: String, description: 'Access type of the skill', examples: ['public'] })
  @IsIn(ACCESS_TYPES)
  accessType: AccessType;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, only an admin sets it) or user. Missing on create means user',
    required: false,
    examples: ['user'],
  })
  @IsOptional()
  @IsIn(ENTITY_SOURCES)
  entitySource?: EntitySource;

  static toCommand(dto: CreateEnumerationDto, userId: string, roles: string[]): CreateEnumerationCommand {
    // Older clients only send the key: it is then the name too
    const name = (dto.name ?? dto.key ?? '').trim();
    return new CreateEnumerationCommand(
      dto.key ?? name,
      name,
      dto.category,
      dto.realmId ?? null,
      dto.description ?? null,
      dto.imageUrl ?? null,
      dto.accessType,
      userId,
      roles,
      dto.entitySource,
    );
  }
}
