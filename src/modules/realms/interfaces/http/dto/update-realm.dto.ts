import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
  IsInt,
  Max,
  MaxLength,
  Min,
  IsBoolean,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UpdateRealmCommand } from '../../../application/cqrs/commands/update-realm.command.js';
import type { MagicPresence } from '../../../domain/value-objects/realm-magic-type.vo.js';
import { ACCESS_TYPES, type AccessType } from '../../../../shared/domain/entities/access-type.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';
import { WARBAND_FLAW_MAX_ROWS, WARBAND_FLAW_MAX_WEIGHT } from '../../../domain/value-objects/warband-flaw-table.vo.js';

@ApiSchema({ description: 'One row of the table the warbands roll their random flaws on.' })
export class UpdateWarbandFlawRowDto {
  @ApiProperty({ description: 'A flaw of the trait catalog', examples: ['poor-vision'] })
  @IsString()
  @IsNotEmpty()
  traitId: string;

  @ApiProperty({ description: 'Weight of the row: its chance is the weight over the sum of the table', examples: [6] })
  @IsInt()
  @Min(1)
  @Max(WARBAND_FLAW_MAX_WEIGHT)
  weight: number;

  @ApiProperty({
    description: 'Highest tier that may be rolled, for a tier based flaw; the highest of the flaw when missing',
    required: false,
    examples: [2],
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxTier?: number;

  @ApiProperty({ description: 'Specialization the row fixes, required by a flaw that takes one', required: false, examples: ['spiders'] })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  specialization?: string;
}

@ApiSchema({ description: 'Fields of a realm to change. A missing field keeps its value.' })
export class UpdateRealmDto {
  @ApiProperty({ type: String, description: 'Name of the realm', examples: ['Lord of the Rings'], required: false })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name: string | undefined;

  @ApiProperty({ type: String, description: 'Magic presence in the realm', examples: ['limited'], required: false })
  @IsString()
  @IsIn(['unlimited', 'limited', 'none'])
  @ValidateIf((_, value) => value !== undefined)
  magicPresence: MagicPresence | undefined;

  @ApiProperty({
    type: String,
    description: 'Short description of the realm; empty or null clears it',
    required: false,
    nullable: true,
    examples: ['A fantasy world created by J.R.R. Tolkien'],
  })
  @IsString()
  @IsOptional()
  shortDescription: string | null | undefined;

  @ApiProperty({
    type: String,
    description: 'Description of the realm; empty or null clears it',
    required: false,
    nullable: true,
    examples: ['A fantasy world created by J.R.R. Tolkien with too much text later'],
  })
  @IsString()
  @IsOptional()
  description: string | null | undefined;

  @ApiProperty({
    type: String,
    description: 'Image URL of the realm; empty or null clears it',
    required: false,
    nullable: true,
    examples: ['https://example.com/images/realms/lotr.jpg'],
  })
  @IsString()
  @IsOptional()
  imageUrl: string | null | undefined;

  @ApiProperty({
    type: String,
    description: 'Who reads it: public (every signed-in user) or private (its owner)',
    examples: ['public'],
    required: false,
  })
  @IsIn(ACCESS_TYPES)
  @IsOptional()
  accessType: AccessType | undefined;

  @ApiProperty({ type: Boolean, description: 'Generic realm, usable from any campaign (only an admin changes it)', required: false })
  @IsBoolean()
  @IsOptional()
  generic?: boolean;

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

  @ApiProperty({
    type: [UpdateWarbandFlawRowDto],
    description: 'The whole table the warbands roll their random flaws on; an empty list removes it',
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(WARBAND_FLAW_MAX_ROWS)
  @ValidateNested({ each: true })
  @Type(() => UpdateWarbandFlawRowDto)
  warbandFlawTable?: UpdateWarbandFlawRowDto[];

  static toCommand(id: string, dto: UpdateRealmDto, userId: string, roles: string[]) {
    return new UpdateRealmCommand(
      id,
      dto.name,
      dto.magicPresence,
      dto.shortDescription,
      dto.description,
      dto.imageUrl,
      dto.accessType,
      userId,
      roles,
      dto.version,
      dto.generic ?? undefined,
      dto.entitySource,
      dto.warbandFlawTable?.map(row => ({
        traitId: row.traitId,
        weight: row.weight,
        ...(row.maxTier !== undefined && row.maxTier !== null ? { maxTier: row.maxTier } : {}),
        ...(row.specialization ? { specialization: row.specialization } : {}),
      })),
    );
  }
}
