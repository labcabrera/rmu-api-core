import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsBoolean, IsInt, Min, IsNotEmpty, ValidateIf, IsIn } from 'class-validator';
import { UpdateTraitCommand } from '../../../application/cqrs/commands/update-trait.command.js';
import { TRAIT_CATEGORIES, type TraitCategory } from '../../../domain/value-objects/trait-category.vo.js';
import { TraitDetailsDto } from './trait-details.dto.js';
import { TRAIT_SPECIALIZATIONS, type TraitSpecialization } from '../../../domain/value-objects/trait-specialization.vo.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'Fields of a trait to change. A missing field keeps its value.' })
export class UpdateTraitDto extends TraitDetailsDto {
  @ApiProperty({ type: String, description: 'Name of the trait', required: false, examples: ['Courage'] })
  // Absent keeps the name; null or '' is a 400 (a name cannot be cleared).
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name: string | undefined;

  @ApiProperty({
    description: 'Category of the trait',
    required: false,
    examples: ['combat'],
    enum: TRAIT_CATEGORIES,
  })
  @IsIn(TRAIT_CATEGORIES)
  @IsOptional()
  category: TraitCategory | undefined;

  @ApiProperty({ type: Boolean, description: 'Indicates if the trait is a talent', required: false, examples: [true] })
  @IsOptional()
  @IsBoolean()
  isTalent: boolean | undefined;

  @ApiProperty({
    type: String,
    description: 'Trait specialization; null clears it',
    required: false,
    nullable: true,
    examples: ['skill'],
    enum: TRAIT_SPECIALIZATIONS,
  })
  @IsOptional()
  @IsIn(TRAIT_SPECIALIZATIONS)
  specialization: TraitSpecialization | undefined;

  @ApiProperty({ type: Boolean, description: 'Indicates if the trait is tier based', required: false, examples: [true] })
  @IsOptional()
  @IsBoolean()
  isTierBased: boolean | undefined;

  @ApiProperty({ type: Number, description: 'Maximum tier for the trait if it is tier based', required: false, examples: [5] })
  @IsNumber()
  @IsOptional()
  maxTier: number | undefined;

  @ApiProperty({ type: Number, description: 'Cost of the trait', required: false, examples: [7] })
  @IsNumber()
  @IsOptional()
  adquisitionCost: number | undefined;

  @ApiProperty({ type: Number, description: 'Cost per tier of the trait', required: false, examples: [3] })
  @IsNumber()
  @IsOptional()
  tierCost: number | undefined;

  @ApiProperty({
    type: String,
    description: 'Description of the trait',
    required: false,
    examples: ['A trait representing courage and bravery'],
  })
  @IsString()
  @IsOptional()
  description: string | undefined;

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

  static toCommand(id: string, dto: UpdateTraitDto, userId: string, roles: string[]) {
    return new UpdateTraitCommand(
      id,
      dto.name,
      dto.category,
      dto.isTalent,
      dto.specialization,
      dto.isTierBased,
      dto.adquisitionCost,
      dto.tierCost,
      dto.maxTier,
      dto.description,
      userId,
      roles,
      dto.version,
      TraitDetailsDto.toDetails(dto),
      dto.entitySource,
    );
  }
}
