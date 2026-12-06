import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import {
  POISON_CATEGORIES,
  POISON_CONDITIONS,
  POISON_SEVERITIES,
  type PoisonCategory,
  type PoisonCondition,
  type PoisonSeverity,
  type PoisonTables,
  TIME_UNITS,
  type TimeUnit,
} from '../../../domain/value-objects/poison-tables.vo.js';

@ApiSchema({ description: 'A range of time.' })
export class TimeRangeDto {
  @ApiProperty({ examples: [1], description: 'Shortest time' })
  min: number;

  @ApiProperty({ examples: [50], description: 'Longest time' })
  max: number;

  @ApiProperty({ type: String, enum: TIME_UNITS, examples: ['round'], description: 'Unit of time of the range' })
  unit: TimeUnit;
}

@ApiSchema({ description: 'A range of values.' })
export class ValueRangeDto {
  @ApiProperty({ examples: [-50], description: 'Lowest value' })
  min: number;

  @ApiProperty({ examples: [-10], description: 'Highest value' })
  max: number;
}

@ApiSchema({ description: 'What a poison of a category does at one severity.' })
export class PoisonSeverityRowDto {
  @ApiProperty({ type: String, enum: POISON_CATEGORIES, examples: ['circulatory'], description: 'Category of the poison' })
  category: PoisonCategory;

  @ApiProperty({ type: String, enum: POISON_SEVERITIES, examples: ['mild'], description: 'Severity of the poisoning' })
  severity: PoisonSeverity;

  @ApiProperty({ type: TimeRangeDto, description: 'Onset, counted from the exposure' })
  start: TimeRangeDto;

  @ApiProperty({ type: TimeRangeDto, nullable: true, description: 'Null lasts until the poisoning is cured' })
  duration: TimeRangeDto | null;

  @ApiProperty({ type: ValueRangeDto, nullable: true, description: 'Penalty (negative), rolled when the severity starts' })
  penalty: ValueRangeDto | null;

  @ApiProperty({ type: ValueRangeDto, nullable: true, description: 'Hits lost each round' })
  hitsPerRound: ValueRangeDto | null;

  @ApiProperty({ type: ValueRangeDto, nullable: true, description: 'Rounds the hits per round last; null until unconscious' })
  hitsRounds: ValueRangeDto | null;

  @ApiProperty({ type: String, enum: POISON_CONDITIONS, nullable: true, description: 'Condition the poisoning causes; null causes none' })
  condition: PoisonCondition | null;

  @ApiProperty({ type: TimeRangeDto, nullable: true, description: 'Delay between the onset and the condition' })
  conditionDelay: TimeRangeDto | null;

  @ApiProperty({ type: TimeRangeDto, nullable: true, description: 'How long the condition lasts' })
  conditionDuration: TimeRangeDto | null;

  @ApiProperty({ description: 'The penalty does not heal' })
  permanent: boolean;
}

@ApiSchema({ description: 'The poison tables.' })
export class PoisonTablesDto {
  @ApiProperty({ type: [PoisonSeverityRowDto], description: 'General effects by poison category and severity' })
  rows: PoisonSeverityRowDto[];

  static fromEntity(entity: PoisonTables): PoisonTablesDto {
    return Object.assign(new PoisonTablesDto(), entity);
  }
}
