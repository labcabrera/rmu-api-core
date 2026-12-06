import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import {
  FIGHTING_STYLE_SKILLS,
  type FightingStyleCatalog,
  type FightingStyleSkill,
  STYLE_ABILITY_TYPES,
  STYLE_CONDITION_KINDS,
  type StyleAbilityType,
  type StyleConditionKind,
} from '../../../domain/value-objects/fighting-styles.vo.js';

@ApiSchema({ description: 'A condition on the equipment of a character.' })
export class StyleConditionDto {
  @ApiProperty({ type: String, enum: STYLE_CONDITION_KINDS, examples: ['weapon-skill'], description: 'What the condition checks' })
  kind: StyleConditionKind;

  @ApiProperty({ required: false, description: 'Value of the condition', examples: ['melee-weapon@pole-arm'] })
  value?: string;
}

@ApiSchema({ description: 'An ability of the fighting styles.' })
export class StyleAbilityDto {
  @ApiProperty({ examples: ['lightning-reflexes'], description: 'Identifier of the ability' })
  id: string;

  @ApiProperty({ type: [String], enum: STYLE_ABILITY_TYPES, description: 'Style categories that may grant it' })
  types: StyleAbilityType[];

  @ApiProperty({ description: 'It can be selected several times' })
  repeatable: boolean;

  @ApiProperty({ type: Number, nullable: true, description: 'Times it can be selected; null is no limit' })
  maxTimes: number | null;

  @ApiProperty({ type: [String], description: 'Abilities of the style that must be selected first' })
  requiresAbilities: string[];

  @ApiProperty({ type: [String], description: 'Skills the character needs ranks in', examples: [['fortitude']] })
  requiresSkills: string[];

  @ApiProperty({ type: [String], description: 'Talents the character needs', examples: [['frenzy']] })
  requiresTraits: string[];

  @ApiProperty({
    description: 'Alternatives of equipment conditions (any alternative, every condition of it); empty is none',
    type: 'array',
    items: { type: 'array', items: { $ref: '#/components/schemas/StyleConditionDto' } },
  })
  equipment: StyleConditionDto[][];

  @ApiProperty({ type: String, nullable: true, description: 'Rule text of the ability (Markdown)' })
  description: string | null;
}

@ApiSchema({ description: 'An ability a fighting style offers, with its cost.' })
export class FightingStyleAbilityDto {
  @ApiProperty({ examples: ['off-hand-dagger'], description: 'Identifier of the ability the style offers' })
  abilityId: string;

  @ApiProperty({ description: 'Ranks of the style it costs', examples: [2] })
  cost: number;
}

@ApiSchema({ description: 'A fighting style, with the abilities it offers and what it requires.' })
export class FightingStyleDto {
  @ApiProperty({ description: 'Specialization of the style skill', examples: ['fencing'] })
  id: string;

  @ApiProperty({
    type: String,
    enum: FIGHTING_STYLE_SKILLS,
    examples: ['combat-styles'],
    description: 'Skill the style is a specialization of',
  })
  skillId: FightingStyleSkill;

  @ApiProperty({ type: [FightingStyleAbilityDto], description: 'Abilities the style offers, each with its cost' })
  abilities: FightingStyleAbilityDto[];

  @ApiProperty({ type: [String], description: 'Skills the character needs ranks in' })
  requiresSkills: string[];

  @ApiProperty({ type: [String], description: 'Talents the character needs' })
  requiresTraits: string[];

  @ApiProperty({
    description: 'Alternatives of equipment conditions (any alternative, every condition of it); empty is none',
    type: 'array',
    items: { type: 'array', items: { $ref: '#/components/schemas/StyleConditionDto' } },
  })
  equipment: StyleConditionDto[][];
}

@ApiSchema({ description: 'The fighting styles and their abilities.' })
export class FightingStylesDto {
  @ApiProperty({ type: [FightingStyleDto], description: 'Every fighting style' })
  styles: FightingStyleDto[];

  @ApiProperty({ type: [StyleAbilityDto], description: 'Every ability a fighting style can offer' })
  abilities: StyleAbilityDto[];

  static fromEntity(entity: FightingStyleCatalog): FightingStylesDto {
    return Object.assign(new FightingStylesDto(), entity);
  }
}
