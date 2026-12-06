import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { RaceSkillBonus } from '../../../domain/value-objects/race-skill-bonus.vo.js';

export class RaceSkillBonusDto {
  @ApiProperty({ description: 'Skill identifier', required: true, examples: ['animal-handling'] })
  @IsString()
  skillId: string;

  @ApiProperty({ type: String, description: 'Skill specialziation', required: false, examples: ['cat'] })
  @IsString()
  @IsOptional()
  specialization: string | null;

  @ApiProperty({ description: 'Race bonus', required: true, examples: [10] })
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
