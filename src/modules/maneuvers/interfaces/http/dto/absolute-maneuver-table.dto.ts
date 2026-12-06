import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';
import { AbsoluteManeuverTable } from '../../../domain/value-objects/absolute-maneuver-table.vo.js';
import { AbsoluteManeuverResultDto } from './absolute-maneuver-result.dto.js';

@ApiSchema({ description: 'A row of a table of absolute maneuvers: a band of rolls and its result.' })
export class AbsoluteManeuverTableEntryDto {
  @ApiProperty({ description: 'Lowest roll of the band; null is open', type: Number, examples: [12], required: false })
  @IsNumber()
  min: number | null;

  @ApiProperty({ description: 'Highest roll of the band; null is open', type: Number, examples: [42], required: false })
  @IsNumber()
  max: number | null;

  @ApiProperty({ description: 'Result of the maneuver for a roll in the band', type: AbsoluteManeuverResultDto, required: false })
  result: AbsoluteManeuverResultDto;
}

@ApiSchema({ description: 'A table of absolute maneuvers.' })
export class AbsoluteManeuverTableDto {
  @ApiProperty({ description: 'Name of the table', examples: ['generic'], required: true })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Rows of the table, one per band of rolls', type: [AbsoluteManeuverTableEntryDto] })
  table: AbsoluteManeuverTableEntryDto[];

  @ApiProperty({ description: 'Unusual event description', examples: ['Some effect.'], required: true })
  unusualEvent: string;

  @ApiProperty({ description: 'Translations of unusualEvent by language code', examples: [{ es: 'Algún efecto.' }], required: false })
  unusualEventTranslations?: Record<string, string>;

  static fromEntity(entity: AbsoluteManeuverTable): AbsoluteManeuverTableDto {
    const dto = new AbsoluteManeuverTableDto();
    dto.name = entity.name;
    dto.table = entity.table.map(entry => {
      const e = new AbsoluteManeuverTableEntryDto();
      e.min = entry.min;
      e.max = entry.max;
      e.result = AbsoluteManeuverResultDto.fromEntity(entry.result);
      return e;
    });
    dto.unusualEvent = entity.unusualEvent;
    dto.unusualEventTranslations = entity.unusualEventTranslations;
    return dto;
  }
}
