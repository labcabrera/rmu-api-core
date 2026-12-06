import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { RaceSkillBonus } from '../../../domain/value-objects/race-skill-bonus.vo.js';

@ApiSchema({ description: 'A bonus of a race to a skill.' })
export class RaceSkillBonusDto {
  @ApiProperty({ description: 'Skill identifier', required: true, examples: ['animal-handling'] })
  @IsString()
  skillId: string;

  @ApiProperty({
    type: String,
    description: 'Specialization of the skill the bonus applies to; missing applies to the whole skill',
    required: false,
    examples: ['cat'],
  })
  @IsString()
  @IsOptional()
  specialization: string | null;

  @ApiProperty({ description: 'Bonus the race adds to the skill', required: true, examples: [10] })
  @IsNumber()
  bonus: number;

  static fromEntity(entity: RaceSkillBonus): RaceSkillBonusDto {
    const dto = new RaceSkillBonusDto();
    dto.skillId = entity.skillId;
    dto.specialization = entity.specialization;
    dto.bonus = entity.bonus;
    return dto;
  }
}
