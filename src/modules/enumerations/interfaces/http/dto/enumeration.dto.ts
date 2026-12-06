import { type AccessLevel } from '../../../../shared/domain/services/entity-access.js';
import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Enumeration } from '../../../domain/aggregates/enumeration.js';
import { ENUMERATION_CATEGORIES, type EnumerationCategory } from '../../../domain/value-objects/enumeration-category.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';

@ApiSchema({ description: 'A value of a list other entities refer to, global or of a realm.' })
export class EnumerationDto {
  @ApiProperty({ description: 'Unique identifier of the skill', examples: ['enumeration-001'], required: true })
  id: string;

  @ApiProperty({ description: 'Version of the stored entity: send it back in a PATCH to detect a concurrent change (409)', examples: [3] })
  version: number;

  @ApiProperty({ description: 'Normalized key that references store', examples: ['black-speech'], required: true })
  key: string;

  @ApiProperty({ description: 'Name as the user wrote it', examples: ['Black Speech'], required: true })
  name: string;

  @ApiProperty({
    description: 'Enumeration category',
    examples: ['animal'],
    enum: ENUMERATION_CATEGORIES,
    enumName: 'EnumerationCategory',
    required: true,
  })
  category: EnumerationCategory;

  @ApiProperty({ type: String, description: 'Realm id this enumeration belongs to', examples: ['realm-123'], required: false })
  realmId: string | null;

  @ApiProperty({ type: String, description: 'Explanation of the value', examples: ['A large hoofed mammal'], required: false })
  description: string | null;

  @ApiProperty({
    type: String,
    description: 'Address of the image of the value',
    examples: ['https://example.com/horse.png'],
    required: false,
  })
  imageUrl: string | null;

  @ApiProperty({ description: 'Owner of the skill', examples: ['user123'], required: true })
  owner: string;

  @ApiProperty({ type: String, description: 'Access type of the skill', examples: ['public'], required: true })
  accessType: AccessType;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Source: system (rulebook, admin-only changes) or user',
    required: true,
    examples: ['user'],
  })
  entitySource: EntitySource;

  @ApiProperty({
    enum: ['read', 'write', 'manage'],
    required: false,
    description: 'What the caller can do: read, or write (change and delete it); follows the realm when it has one',
    examples: ['write'],
  })
  access?: AccessLevel;

  static fromEntity(entity: Enumeration, access?: AccessLevel): EnumerationDto {
    const dto = new EnumerationDto();
    if (access) dto.access = access;
    dto.id = entity.id;
    dto.version = entity.version;
    dto.key = entity.key;
    dto.name = entity.name;
    dto.category = entity.category;
    dto.realmId = entity.realmId;
    dto.description = entity.description;
    dto.imageUrl = entity.imageUrl;
    dto.owner = entity.owner;
    dto.accessType = entity.accessType;
    dto.entitySource = entity.entitySource;
    return dto;
  }
}

@ApiSchema({ description: 'A page of enumerations.' })
export class EnumerationPageDto {
  @ApiProperty({
    type: [EnumerationDto],
    description: 'Enumerations of the page',
  })
  content: EnumerationDto[];
  @ApiProperty({
    type: PaginationDto,
    description: 'Position of the page within the results',
  })
  pagination: PaginationDto;
}
