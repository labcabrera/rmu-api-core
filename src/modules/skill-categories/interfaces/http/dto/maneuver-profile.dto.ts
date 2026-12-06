import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import {
  type EffectiveManeuverProfile,
  MANEUVER_LIGHT_USAGES,
  MANEUVER_RESULT_KINDS,
  MANEUVER_TYPES,
  type ManeuverProfile,
  ManeuverProfiles,
} from '../../../domain/value-objects/maneuver-profile.vo.js';
import type { ManeuverLightUsage, ManeuverResultKind, ManeuverType } from '../../../domain/value-objects/maneuver-profile.vo.js';

@ApiSchema({ description: 'Action points a maneuver takes, as a range.' })
export class ManeuverActionPointsDto {
  @ApiProperty({ description: 'Minimum action points', examples: [1] })
  @IsInt()
  @Min(0)
  min: number;

  @ApiProperty({ description: 'Maximum action points (no penalty when the maneuver uses them all)', examples: [4] })
  @IsInt()
  @Min(0)
  max: number;
}

/** Stored (own) maneuver profile: every field is optional. Used in requests and as raw values in responses. */
@ApiSchema({
  description:
    'How the maneuvers of a skill or a category are declared and resolved. Every field is optional: a missing one takes the default.',
})
export class ManeuverProfileDto {
  @ApiProperty({ description: 'Maneuver type proposed when declaring', enum: MANEUVER_TYPES, required: false })
  @IsIn(MANEUVER_TYPES)
  @IsOptional()
  defaultType?: ManeuverType;

  @ApiProperty({ description: 'Absolute maneuver result table', examples: ['generic'], required: false })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  resultTable?: string;

  @ApiProperty({
    type: String,
    description: 'How the result is read: standard tables, morale and rally tables, or a price',
    enum: MANEUVER_RESULT_KINDS,
    required: false,
  })
  @IsIn(MANEUVER_RESULT_KINDS)
  @IsOptional()
  resultKind?: ManeuverResultKind;

  @ApiProperty({ description: 'Requires freedom of movement (armor and encumbrance apply)', required: false })
  @IsBoolean()
  @IsOptional()
  movement?: boolean;

  @ApiProperty({
    description: 'How the maneuver depends on light, so that darkness penalizes it or not',
    enum: MANEUVER_LIGHT_USAGES,
    required: false,
  })
  @IsIn(MANEUVER_LIGHT_USAGES)
  @IsOptional()
  light?: ManeuverLightUsage;

  @ApiProperty({ description: 'Action point range', type: ManeuverActionPointsDto, required: false })
  @ValidateNested()
  @Type(() => ManeuverActionPointsDto)
  @IsOptional()
  actionPoints?: ManeuverActionPointsDto;

  static toProfile(dto: ManeuverProfileDto | null | undefined): ManeuverProfile | undefined {
    return ManeuverProfiles.normalize(dto);
  }

  static fromProfile(profile: ManeuverProfile | null | undefined): ManeuverProfileDto | undefined {
    const normalized = ManeuverProfiles.normalize(profile);
    if (!normalized) return undefined;
    return Object.assign(new ManeuverProfileDto(), normalized);
  }
}

/** Effective maneuver profile: category values overridden by the skill and completed with defaults. */
@ApiSchema({
  description: 'How the maneuvers of a skill are declared and resolved, with the values of its category and the defaults already applied.',
})
export class EffectiveManeuverProfileDto {
  @ApiProperty({ enum: MANEUVER_TYPES, examples: ['absolute'], description: 'Maneuver type proposed when declaring' })
  defaultType: ManeuverType;

  @ApiProperty({ examples: ['generic'], description: 'Absolute maneuver result table' })
  resultTable: string;

  @ApiProperty({
    type: String,
    enum: MANEUVER_RESULT_KINDS,
    examples: ['standard'],
    description: 'How the result is read: standard tables, morale and rally tables, or a price',
  })
  resultKind: ManeuverResultKind;

  @ApiProperty({ examples: [false], description: 'Requires freedom of movement (armor and encumbrance apply)' })
  movement: boolean;

  @ApiProperty({
    enum: MANEUVER_LIGHT_USAGES,
    examples: ['none'],
    description: 'How the maneuver depends on light, so that darkness penalizes it or not',
  })
  light: ManeuverLightUsage;

  @ApiProperty({ type: ManeuverActionPointsDto, required: false, description: 'Action point range' })
  actionPoints?: ManeuverActionPointsDto;

  static fromProfile(profile: EffectiveManeuverProfile): EffectiveManeuverProfileDto {
    return Object.assign(new EffectiveManeuverProfileDto(), profile);
  }
}
