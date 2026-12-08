import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Realm } from '../../../domain/aggregates/realm.js';
import { UpdateRealmCommand } from '../commands/update-realm.command.js';
import { REALM_REPOSITORY, type RealmRepository } from '../../ports/realm-repository.port.js';
import { NotFoundError } from '../../../../shared/domain/errors/errors.js';
import { REALM_GUARD, type RealmGuardPort } from '../../ports/realm-guard.port.js';
import { REALM_TRAIT_QUERY, type RealmTraitQueryPort } from '../../ports/realm-trait-query.port.js';
import { checkWarbandFlawTable, type WarbandFlawRow } from '../../../domain/value-objects/warband-flaw-table.vo.js';
import { DOMAIN_EVENT_PUBLISHER, type DomainEventPublisher } from '../../../../shared/application/ports/domain-event-publisher.port.js';

@CommandHandler(UpdateRealmCommand)
export class UpdateRealmHandler implements ICommandHandler<UpdateRealmCommand, Realm> {
  private readonly logger = new Logger(UpdateRealmHandler.name);

  constructor(
    @Inject(REALM_REPOSITORY) private readonly realmRepository: RealmRepository,
    @Inject(REALM_GUARD) private readonly realmGuard: RealmGuardPort,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
    @Inject(REALM_TRAIT_QUERY) private readonly traits: RealmTraitQueryPort,
  ) {}

  async execute(command: UpdateRealmCommand): Promise<Realm> {
    this.logger.log(`Updating realm ${command.id} for user ${command.userId}`);

    const realm = await this.realmRepository.findById(command.id);
    if (!realm) throw new NotFoundError('Realm', command.id);

    this.realmGuard.checkUpdate(realm, command.userId, command.roles);
    // A writer edits the realm, but its visibility stays with the owner and the admins (spec 069).
    if (command.accessType !== undefined && command.accessType !== realm.accessType) {
      this.realmGuard.checkManage(realm, command.userId, command.roles);
    }
    this.realmGuard.checkEntitySource(command.roles, command.entitySource);
    // Sending the stored value back is not a change: the front sends the whole form.
    if (command.generic !== undefined && command.generic !== realm.generic) this.realmGuard.checkGeneric(command.roles);

    realm.checkVersion(command.expectedVersion);
    const warbandFlawTable = command.warbandFlawTable ? await this.checkFlawTable(command.warbandFlawTable) : undefined;

    realm.update({
      name: command.name,
      magicPresence: command.magicPresence,
      shortDescription: command.shortDescription,
      description: command.description,
      imageUrl: command.imageUrl,
      accessType: command.accessType,
      generic: command.generic,
      entitySource: command.entitySource,
      warbandFlawTable,
    });
    // A change that leaves the state as it was neither writes nor publishes (spec 021, decision 9).
    if (!realm.hasChanges()) return realm;
    const updated = await this.realmRepository.update(realm);
    await this.events.publishChanges('realm', realm);
    return updated;
  }

  /** Workspace spec 117: the rows against the trait catalog (flaws, tiers and specializations). */
  private async checkFlawTable(rows: WarbandFlawRow[]): Promise<WarbandFlawRow[]> {
    const traits = await this.traits.findTraits([...new Set(rows.map(row => row.traitId))]);
    return checkWarbandFlawTable(rows, new Map(traits.map(trait => [trait.id, trait])));
  }
}
