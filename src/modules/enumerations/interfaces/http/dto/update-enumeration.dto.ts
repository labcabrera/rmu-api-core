import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsIn, IsString, IsOptional, IsInt, IsNotEmpty, Min } from 'class-validator';
import { UpdateEnumerationCommand } from '../../../application/cqrs/commands/update-enumeration.command.js';
import { ENUMERATION_CATEGORIES, type EnumerationCategory } from '../../../domain/value-objects/enumeration-category.vo.js';
import { ACCESS_TYPES, type AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Fields of an enumeration to change. A missing field keeps its value.' })
export class UpdateEnumerationDto {
  @ApiProperty({
    type: String,
    description: 'Key; it cannot change, so it is only accepted when it normalizes to the stored one',
    examples: ['black-speech'],
    required: false,
  })
  @IsString()
  @IsOptional()
  key: string | undefined;

  @ApiProperty({ type: String, description: 'Name as the user writes it', examples: ['Black Speech'], required: false })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name: string | undefined;

  @ApiProperty({
    description: 'Enumeration category',
    examples: ['animal'],
    enum: ENUMERATION_CATEGORIES,
    enumName: 'EnumerationCategory',
    required: true,
  })
  @IsIn(ENUMERATION_CATEGORIES)
  @IsOptional()
  category: EnumerationCategory | undefined;

  @ApiProperty({ type: String, description: 'Optional realm id for the enumeration', examples: ['realm-123'], required: false })
  @IsString()
  @IsOptional()
  realmId?: string | null | undefined;

  @ApiProperty({ type: String, description: 'Access type of the skill', examples: ['public'] })
  @IsOptional()
  @IsIn(ACCESS_TYPES)
  accessType: AccessType | undefined;

  @ApiProperty({
    type: String,
    description: 'Description; empty or null clears it',
    examples: ['A large hoofed mammal'],
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  description?: string | null | undefined;

  @ApiProperty({
    type: String,
    description: 'Image URL; empty or null clears it',
    examples: ['https://example.com/horse.png'],
    required: false,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  imageUrl?: string | null | undefined;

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

  static toCommand(id: string, dto: UpdateEnumerationDto, userId: string, roles: string[]): UpdateEnumerationCommand {
    return new UpdateEnumerationCommand(
      id,
      dto.key,
      dto.name?.trim(),
      dto.category,
      dto.realmId,
      dto.description,
      dto.imageUrl,
      dto.accessType,
      userId,
      roles,
      dto.version,
      dto.entitySource,
    );
  }
}
