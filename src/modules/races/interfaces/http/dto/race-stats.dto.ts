import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

@ApiSchema({ description: 'Bonuses of a race to each stat.' })
export class RaceStatsDto {
  @ApiProperty({ description: 'Agility bonus', examples: [5] })
  @IsNumber()
  ag: number;

  @ApiProperty({ description: 'Constitution bonus', examples: [0] })
  @IsNumber()
  co: number;

  @ApiProperty({ description: 'Empathy bonus', examples: [0] })
  @IsNumber()
  em: number;

  @ApiProperty({ description: 'Intuition bonus', examples: [5] })
  @IsNumber()
  in: number;

  @ApiProperty({ description: 'Memory bonus', examples: [0] })
  @IsNumber()
  me: number;

  @ApiProperty({ description: 'Presence bonus', examples: [5] })
  @IsNumber()
  pr: number;

  @ApiProperty({ description: 'Quickness bonus', examples: [5] })
  @IsNumber()
  qu: number;

  @ApiProperty({ description: 'Reasoning bonus', examples: [5] })
  @IsNumber()
  re: number;

  @ApiProperty({ description: 'Self discipline bonus', examples: [5] })
  @IsNumber()
  sd: number;

  @ApiProperty({ description: 'Strength bonus', examples: [5] })
  @IsNumber()
  st: number;

  static fromEntity(entity: RaceStatsDto): RaceStatsDto {
    const dto = new RaceStatsDto();
    dto.ag = entity.ag;
    dto.co = entity.co;
    dto.em = entity.em;
    dto.in = entity.in;
    dto.me = entity.me;
    dto.pr = entity.pr;
    dto.qu = entity.qu;
    dto.re = entity.re;
    dto.sd = entity.sd;
    dto.st = entity.st;
    return dto;
  }
}
