import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import type { CriticalSeverity } from '../../../domain/value-objects/percent-maneuver-result.vo.js';

@ApiSchema({ description: 'Result of a percent maneuver.' })
export class PercentManeuverResultDto {
  @ApiProperty({ description: 'The percent value', examples: [80], required: true })
  percent: number;

  @ApiProperty({ type: String, description: 'The critical severity level', examples: ['A'], required: false })
  critical: CriticalSeverity | undefined;

  @ApiProperty({ description: 'A message describing the result', examples: ['Completed at 50%'], required: false })
  message: string;

  static fromEntity(entity: PercentManeuverResultDto) {
    const dto = new PercentManeuverResultDto();
    dto.percent = entity.percent;
    dto.critical = entity.critical;
    dto.message = entity.message;
    return dto;
  }
}
