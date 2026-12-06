import { KeyValueDto } from '../../../../shared/interfaces/http/dto/key-value.dto.js';
import { ApiProperty } from '@nestjs/swagger';
import type { ResistanceRollResult, ResistanceRollResultCode } from '../../../domain/value-objects/resistance-roll-result.js';
import { KeyValue } from '../../../../shared/domain/entities/key-value.js';

export class ResistanceRollResultDto {
  @ApiProperty({ type: String, description: 'Result code', example: 'success', required: true })
  result: ResistanceRollResultCode;

  @ApiProperty({ type: [KeyValueDto], description: 'Resistance roll modifiers', example: [{ key: 'bonus', value: 2 }], required: true })
  modifiers: KeyValue[];

  @ApiProperty({ description: 'Total roll result after applying modifiers', example: 15, required: true })
  totalRoll: number;

  @ApiProperty({ description: 'Failure result (lt 0).', example: 15, required: true })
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
