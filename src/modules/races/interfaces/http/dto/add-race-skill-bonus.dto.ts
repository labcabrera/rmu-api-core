import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { AddRaceSkillBonusCommand } from '../../../application/cqrs/commands/add-race-skill-bonus.command.js';

export class AddRaceSkillBonusDto {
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

  static toCommand(raceId: string, dto: AddRaceSkillBonusDto, userId: string, userRoles: string[]) {
    return new AddRaceSkillBonusCommand(raceId, dto.skillId, dto.specialization, dto.bonus, userId, userRoles);
  }
}
