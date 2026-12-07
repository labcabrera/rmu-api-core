import { RaceTrait } from '../value-objects/race-trait.vo.js';
import { RaceCreatedEvent } from '../events/race-created.event.js';
import { randomUUID } from 'crypto';
import { RaceUpdatedEvent } from '../events/race-updated.event.js';
import { BaseAggregateRoot } from '../../../shared/domain/aggregates/base-aggregate.js';
import type { RaceProps } from './race-props.js';
import { RaceSkillBonus } from '../value-objects/race-skill-bonus.vo.js';
import { NotFoundError, ValidationError } from '../../../shared/domain/errors/errors.js';
import { toOptionalKey } from '../../../shared/domain/services/key.js';

/** Levels a warband recruits at (workspace spec 116). */
export const WARBAND_LEVELS = 5;

/** One cost per level, none negative; null removes them. */
const checkWarbandCosts = (costs: number[] | null): number[] | null => {
  if (costs === null) return null;
  if (costs.length !== WARBAND_LEVELS || costs.some(cost => !Number.isFinite(cost) || cost < 0)) {
    throw new ValidationError(`Warband costs are ${WARBAND_LEVELS} amounts of gold, none negative`, 'invalid-warband-costs');
  }
  return [...costs];
};

export class Race extends BaseAggregateRoot<RaceProps> {
  private constructor(props: RaceProps) {
    super(props);
  }

  get name() {
    return this.props.name;
  }

  get archetype() {
    return this.props.archetype;
  }

  get realmId() {
    return this.props.realmId;
  }

  get sizeId() {
    return this.props.sizeId;
  }

  get stats() {
    return this.props.stats;
  }

  get resistances() {
    return this.props.resistances;
  }

  get averageHeight() {
    return this.props.averageHeight;
  }

  get averageWeight() {
    return this.props.averageWeight;
  }

  get strideBonus() {
    return this.props.strideBonus;
  }

  get enduranceBonus() {
    return this.props.enduranceBonus;
  }

  get recoveryMultiplier() {
    return this.props.recoveryMultiplier;
  }

  get baseHits() {
    return this.props.baseHits;
  }

  get baseDevPoints() {
    return this.props.baseDevPoints;
  }

  get baseAt() {
    return this.props.baseAt;
  }

  get talents() {
    return this.props.talents;
  }

  get traits() {
    return this.props.traits;
  }

  get skillBonuses() {
    return this.props.skillBonuses;
  }

  get warbandCosts() {
    return this.props.warbandCosts ?? null;
  }

  get defaultLanguage() {
    return this.props.defaultLanguage;
  }

  get description() {
    return this.props.description;
  }

  get imageUrl() {
    return this.props.imageUrl;
  }

  get owner() {
    return this.props.owner;
  }

  get entitySource() {
    return this.props.entitySource;
  }

  get accessType() {
    return this.props.accessType;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  static create(props: Omit<RaceProps, 'id' | 'createdAt' | 'updatedAt'>) {
    const race = new Race({
      ...props,
      defaultLanguage: toOptionalKey(props.defaultLanguage),
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: null,
    });
    race.apply(new RaceCreatedEvent(race.getProps()));
    return race;
  }

  /**
   * A new race with all the data of this one (workspace spec 074): new ids for it and its traits, the given name, realm,
   * owner and access type, and always a user race, so who copies a rulebook race can change the copy.
   */
  copyTo(target: { name: string; realmId: string; owner: string; accessType: RaceProps['accessType'] }): Race {
    const props = this.getProps();
    return Race.create({
      archetype: props.archetype,
      sizeId: props.sizeId,
      stats: props.stats,
      resistances: props.resistances,
      averageHeight: props.averageHeight,
      averageWeight: props.averageWeight,
      strideBonus: props.strideBonus,
      enduranceBonus: props.enduranceBonus,
      recoveryMultiplier: props.recoveryMultiplier,
      baseHits: props.baseHits,
      baseDevPoints: props.baseDevPoints,
      baseAt: props.baseAt,
      defaultLanguage: props.defaultLanguage,
      description: props.description,
      imageUrl: props.imageUrl,
      ...target,
      traits: props.traits.map(
        trait => new RaceTrait(randomUUID(), trait.traitId, trait.specialization, trait.isTalent, trait.tier, trait.description),
      ),
      skillBonuses: props.skillBonuses.map(bonus => new RaceSkillBonus(bonus.skillId, bonus.specialization, bonus.bonus)),
      talents: [...props.talents],
      entitySource: 'user',
    });
  }

  // Sub-entity changes replace the arrays instead of mutating them, so earlier event snapshots keep their state.
  addTrait(
    traitId: string,
    specialization: string | undefined,
    isTalent: boolean,
    tier: number | undefined,
    description: string | undefined,
  ) {
    this.changed({ traits: [...this.props.traits, new RaceTrait(randomUUID(), traitId, specialization, isTalent, tier, description)] });
  }

  removeTrait(traitId: string) {
    if (!this.props.traits.some(trait => trait.id === traitId)) throw new NotFoundError('Race trait', traitId);
    this.changed({ traits: this.props.traits.filter(trait => trait.id !== traitId) });
  }

  /** Sets the bonus of a skill and specialization, adding the entry when the race does not have it. */
  addSkillBonus(skillId: string, rawSpecialization: string | null, bonus: number) {
    const specialization = toOptionalKey(rawSpecialization);
    const others = this.props.skillBonuses.filter(sb => !(sb.skillId === skillId && sb.specialization === specialization));
    const index = this.props.skillBonuses.findIndex(sb => sb.skillId === skillId && sb.specialization === specialization);
    const entry = new RaceSkillBonus(skillId, specialization, bonus);
    const skillBonuses = index === -1 ? [...others, entry] : [...others.slice(0, index), entry, ...others.slice(index)];
    this.changed({ skillBonuses });
  }

  removeSkillBonus(skillId: string, rawSpecialization: string | null) {
    const specialization = toOptionalKey(rawSpecialization);
    const matches = (sb: RaceSkillBonus) =>
      sb.skillId === skillId && (sb.specialization === specialization || (!sb.specialization && !specialization));
    if (!this.props.skillBonuses.some(matches)) throw new NotFoundError('Race skill bonus', skillId);
    this.changed({ skillBonuses: this.props.skillBonuses.filter(sb => !matches(sb)) });
  }

  private changed(changes: Partial<RaceProps>) {
    this.props = { ...this.props, ...changes, updatedAt: new Date() };
    this.apply(new RaceUpdatedEvent(this.getProps()));
  }

  static fromProps(props: RaceProps) {
    return new Race({ ...props });
  }

  update(props: Partial<Omit<RaceProps, 'id' | 'createdAt' | 'updatedAt' | 'owner'>>) {
    if (props.name) this.props.name = props.name;
    if (props.archetype) this.props.archetype = props.archetype;
    if (props.sizeId) this.props.sizeId = props.sizeId;
    if (props.stats) this.props.stats = props.stats;
    if (props.resistances) this.props.resistances = props.resistances;
    if (props.averageHeight) this.props.averageHeight = props.averageHeight;
    if (props.averageWeight) this.props.averageWeight = props.averageWeight;
    if (props.strideBonus !== undefined) this.props.strideBonus = props.strideBonus;
    if (props.enduranceBonus !== undefined) this.props.enduranceBonus = props.enduranceBonus;
    if (props.recoveryMultiplier !== undefined) this.props.recoveryMultiplier = props.recoveryMultiplier;
    if (props.baseHits !== undefined) this.props.baseHits = props.baseHits;
    if (props.baseDevPoints !== undefined) this.props.baseDevPoints = props.baseDevPoints;
    if (props.baseAt !== undefined) this.props.baseAt = props.baseAt;
    if (props.defaultLanguage !== undefined) this.props.defaultLanguage = toOptionalKey(props.defaultLanguage);
    if (props.talents) this.props.talents = props.talents;
    if (props.traits) this.props.traits = props.traits;
    if (props.description !== undefined) this.props.description = props.description;
    if (props.imageUrl !== undefined) this.props.imageUrl = props.imageUrl;
    if (props.entitySource !== undefined) this.props.entitySource = props.entitySource;
    if (props.warbandCosts !== undefined) this.props.warbandCosts = checkWarbandCosts(props.warbandCosts);
    // A change without effect keeps the stored updatedAt: the handler neither writes nor publishes it.
    if (this.hasChanges()) this.props.updatedAt = new Date();
    this.apply(new RaceUpdatedEvent(this.getProps()));
  }
}
