import { KeyValueDto } from '../../../../shared/interfaces/http/dto/key-value.dto.js';
import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import type { ResistanceRollResult, ResistanceRollResultCode } from '../../../domain/value-objects/resistance-roll-result.js';
import { KeyValue } from '../../../../shared/domain/entities/key-value.js';

@ApiSchema({ description: 'Result of a resistance roll.' })
export class ResistanceRollResultDto {
  @ApiProperty({ type: String, description: 'Outcome of the roll', examples: ['success'], required: true })
  result: ResistanceRollResultCode;

  @ApiProperty({ type: [KeyValueDto], description: 'Resistance roll modifiers', examples: [[{ key: 'bonus', value: 2 }]], required: true })
  modifiers: KeyValue[];

  @ApiProperty({ description: 'Total roll result after applying modifiers', examples: [15], required: true })
  totalRoll: number;

  @ApiProperty({ description: 'Failure result (lt 0).', examples: [15], required: true })
  failure: number;

  static fromEntity(entity: ResistanceRollResult): ResistanceRollResultDto {
    const dto = new ResistanceRollResultDto();
    dto.result = entity.result;
    dto.modifiers = entity.modifiers.map(mod => ({ key: mod.key, value: mod.value }));
    dto.totalRoll = entity.totalResult;
    dto.failure = entity.failure;
    return dto;
  }
}
