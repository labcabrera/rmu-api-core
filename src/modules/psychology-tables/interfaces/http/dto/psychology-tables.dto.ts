import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import {
  FAILURE_SEVERITIES,
  FEAR_RESULTS,
  type FailureSeverity,
  type FearResult,
  MANEUVER_RESULTS,
  MORALE_OUTCOMES,
  type ManeuverResult,
  type MoraleOutcome,
  type PsychologyTables,
  RESISTANCE_KINDS,
  RESISTANCE_RESULTS,
  type ResistanceKind,
  type ResistanceResult,
} from '../../../domain/value-objects/psychology-tables.vo.js';

@ApiSchema({ description: 'A frightening situation and its fright level.' })
export class FrightLevelDto {
  @ApiProperty({ description: 'Situation key', examples: ['armed-opponent'] })
  key: string;

  @ApiProperty({ description: 'Fright level (attack level of the fear RR), or the level it adds', examples: [3] })
  level: number;
}

@ApiSchema({ description: 'The fear state a failed fear resistance roll leaves, by how badly it failed.' })
export class FearResultRowDto {
  @ApiProperty({ type: Number, nullable: true, description: 'Lowest failure margin of the band (null is open)' })
  min: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Highest failure margin of the band (null is open)' })
  max: number | null;

  @ApiProperty({ type: String, enum: FAILURE_SEVERITIES, description: 'Severity of the failure of the fear resistance roll' })
  severity: FailureSeverity;

  @ApiProperty({ type: String, enum: FEAR_RESULTS, description: 'Fear state' })
  result: FearResult;

  @ApiProperty({ description: 'Modifier to rally a character in this state', examples: [-20] })
  rallyModifier: number;
}

@ApiSchema({ description: 'A band of rolls of a morale maneuver and its result.' })
export class MoraleRowDto {
  @ApiProperty({ type: Number, nullable: true, description: 'Lowest roll of the band (null is open)' })
  min: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Highest roll of the band (null is open)' })
  max: number | null;

  @ApiProperty({ type: String, enum: MANEUVER_RESULTS, description: 'Result of the morale maneuver in this band' })
  result: ManeuverResult;

  @ApiProperty({ type: String, enum: MORALE_OUTCOMES, description: 'What the follower does' })
  outcome: MoraleOutcome;

  @ApiProperty({ description: 'Modifier to the later morale rolls with this follower (0 for none)', examples: [0] })
  moraleModifier: number;

  @ApiProperty({ type: Number, nullable: true, description: 'Days the modifier lasts (null: until lifted)' })
  moraleModifierDays: number | null;
}

@ApiSchema({ description: 'The unusual event of a morale maneuver.' })
export class MoraleUnusualEventDto {
  @ApiProperty({ description: 'Unmodified roll', examples: [66] })
  roll: number;

  @ApiProperty({ description: 'Outcome key', examples: ['misunderstands-order'] })
  outcome: string;
}

@ApiSchema({ description: 'A band of rolls of a rally maneuver and its result.' })
export class RallyRowDto {
  @ApiProperty({ type: Number, nullable: true, description: 'Lowest roll of the band (null is open)' })
  min: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Highest roll of the band (null is open)' })
  max: number | null;

  @ApiProperty({ type: String, enum: MANEUVER_RESULTS, description: 'Result of the rally maneuver in this band' })
  result: ManeuverResult;

  @ApiProperty({ description: 'Steps the fear state moves (negative calms down, positive worsens)', examples: [-1] })
  fearSeverityChange: number;
}

@ApiSchema({ description: 'The unusual event of a rally maneuver.' })
export class RallyUnusualEventDto {
  @ApiProperty({ description: 'Unmodified roll', examples: [66] })
  roll: number;

  @ApiProperty({ description: 'Outcome key', examples: ['leader-fired-up'] })
  outcome: string;

  @ApiProperty({ description: 'Bonus to the fear RRs of the leader' })
  leaderFearRrBonus: number;

  @ApiProperty({ description: 'Hits the leader gains' })
  leaderHits: number;

  @ApiProperty({ description: 'Days the bonus lasts' })
  durationDays: number;
}

@ApiSchema({ description: 'Modifier to a rally maneuver by the number of followers.' })
export class RallyGroupModifierDto {
  @ApiProperty({ description: 'Followers per step (rounded up)', examples: [10] })
  followersPerStep: number;

  @ApiProperty({ description: 'Modifier per step', examples: [-10] })
  modifier: number;
}

@ApiSchema({ description: 'The result of a failed resistance roll, by how badly it failed.' })
export class ResistanceRowDto {
  @ApiProperty({ type: Number, nullable: true, description: 'Lowest failure margin of the band (null is open)' })
  min: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Highest failure margin of the band (null is open)' })
  max: number | null;

  @ApiProperty({ type: String, enum: RESISTANCE_RESULTS, description: 'Result of the resistance roll in this band' })
  result: ResistanceResult;

  @ApiProperty({ type: String, enum: FAILURE_SEVERITIES, description: 'Severity of the failure' })
  severity: FailureSeverity;
}

@ApiSchema({ description: 'Numbers a resistance roll is resolved with.' })
export class ResistanceRollRulesDto {
  @ApiProperty({ description: 'Total to reach without a caster or an opposing roll', examples: [50] })
  requiredTotal: number;

  @ApiProperty({ description: 'Multiplier of the attack level', examples: [-2] })
  attackLevelMultiplier: number;

  @ApiProperty({ description: 'Multiplier of the target level', examples: [2] })
  targetLevelMultiplier: number;

  @ApiProperty({ description: 'Bonus against the own realm of magic', examples: [10] })
  ownRealmBonus: number;

  @ApiProperty({
    description: `Stat of the bonus by kind of RR (${RESISTANCE_KINDS.join(', ')})`,
    type: Object,
    examples: [{ fear: 'sd' }],
  })
  stats: Record<ResistanceKind, string>;

  @ApiProperty({ description: 'Injury and fatigue penalties do not apply to fear RRs' })
  fearIgnoresInjuryPenalties: boolean;
}

@ApiSchema({ description: 'A share of fallen allies from which a fear check is suggested.' })
export class FallenThresholdDto {
  @ApiProperty({ description: 'Share of the allies down or fled, from 0 to 1', examples: [0.5] })
  minShare: number;

  @ApiProperty({ description: 'The share must be greater than minShare instead of reaching it', examples: [false] })
  exclusive: boolean;

  @ApiProperty({ description: 'Fright level of the suggested fear check', examples: [5] })
  frightLevel: number;
}

@ApiSchema({ description: 'Rules of revulsion.' })
export class RevulsionRulesDto {
  @ApiProperty({ description: 'Level each bloody corpse in view counts as', examples: [10] })
  corpseLevel: number;
}

@ApiSchema({ description: 'The fear and morale tables.' })
export class PsychologyTablesDto {
  @ApiProperty({ description: 'Fright levels by situation (Table 14-3a)', type: [FrightLevelDto] })
  frightLevels: FrightLevelDto[];

  @ApiProperty({ description: 'Levels added by supernatural elements (Table 14-3a)', type: [FrightLevelDto] })
  frightLevelModifiers: FrightLevelDto[];

  @ApiProperty({ description: 'Fear state by failure margin of the fear RR', type: [FearResultRowDto] })
  fearResults: FearResultRowDto[];

  @ApiProperty({ description: 'Morale maneuver (Table 14-3b)', type: [MoraleRowDto] })
  morale: MoraleRowDto[];

  @ApiProperty({ type: MoraleUnusualEventDto, description: 'Unusual event of a morale maneuver' })
  moraleUnusualEvent: MoraleUnusualEventDto;

  @ApiProperty({ description: 'Rally maneuver (Table 14-3c)', type: [RallyRowDto] })
  rally: RallyRowDto[];

  @ApiProperty({ type: RallyUnusualEventDto, description: 'Unusual event of a rally maneuver' })
  rallyUnusualEvent: RallyUnusualEventDto;

  @ApiProperty({ description: 'Modifier for rallying several followers at once', type: RallyGroupModifierDto })
  rallyGroupModifier: RallyGroupModifierDto;

  @ApiProperty({ description: 'Resistance roll result by failure margin (Table 5-6)', type: [ResistanceRowDto] })
  resistance: ResistanceRowDto[];

  @ApiProperty({ description: 'How the resistance roll total is built (Table 5-6)', type: ResistanceRollRulesDto })
  resistanceRoll: ResistanceRollRulesDto;

  @ApiProperty({
    description: 'Fear checks suggested by the share of fallen allies (Table 14-3a), from the lowest share',
    type: [FallenThresholdDto],
  })
  fallenThresholds: FallenThresholdDto[];

  @ApiProperty({ description: 'Fright level of the Revulsion flaw RR', type: RevulsionRulesDto, nullable: true })
  revulsion: RevulsionRulesDto | null;

  static fromEntity(entity: PsychologyTables): PsychologyTablesDto {
    return Object.assign(new PsychologyTablesDto(), entity);
  }
}
