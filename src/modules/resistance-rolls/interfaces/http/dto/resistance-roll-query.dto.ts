import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ResistanceRollQuery } from '../../../application/cqrs/queries/resistance-roll.query.js';
import { KeyValueDto } from '../../../../shared/interfaces/http/dto/key-value.dto.js';

@ApiSchema({ description: 'Data of a resistance roll to resolve.' })
export class ResistanceRollQueryDto {
  @ApiProperty({ description: 'Level of the attack resisted', examples: [5], required: true })
  @IsNumber()
  attackLevel: number;

  @ApiProperty({ description: 'Level of who resists', examples: [3], required: true })
  @IsNumber()
  targetLevel: number;

  @ApiProperty({
    description: 'Modifiers added to the roll, each with the key that names it',
    type: [KeyValueDto],
    examples: [[{ key: 'modifier1', value: 2 }]],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => KeyValueDto)
  @IsOptional()
  modifiers: KeyValueDto[] | null;

  @ApiProperty({ description: 'Roll of the dice, before modifiers', examples: [42], required: true })
  @IsNumber()
  roll: number;

  static toQuery(dto: ResistanceRollQueryDto, userId: string, roles: string[]): ResistanceRollQuery {
    return new ResistanceRollQuery(dto.attackLevel, dto.targetLevel, dto.modifiers, dto.roll, userId, roles);
  }
}
