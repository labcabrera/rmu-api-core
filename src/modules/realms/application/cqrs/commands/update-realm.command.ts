import { AuthenticatedCommand } from '../../../../shared/application/cqrs/authenticated-command.js';
import type { MagicPresence } from '../../../domain/value-objects/realm-magic-type.vo.js';
import type { AccessType } from '../../../../shared/domain/entities/access-type.js';
import type { EntitySource } from '../../../../shared/domain/entities/entity-source.js';
import type { WarbandFlawRow } from '../../../domain/value-objects/warband-flaw-table.vo.js';

export class UpdateRealmCommand extends AuthenticatedCommand {
  constructor(
    public readonly id: string,
    public readonly name: string | undefined,
    public readonly magicPresence: MagicPresence | undefined,
    public readonly shortDescription: string | null | undefined,
    public readonly description: string | null | undefined,
    public readonly imageUrl: string | null | undefined,
    public readonly accessType: AccessType | undefined,
    userId: string,
    roles: string[],
    /** The version the client read; undefined skips the concurrency check. */
    public readonly expectedVersion?: number,
    public readonly generic?: boolean,
    /** Spec 063: only an admin asks for `system`; undefined is `user` on create and no change on update. */
    public readonly entitySource?: EntitySource,
    /** Workspace spec 117: the whole table of random flaws of the warbands; undefined keeps it. */
    public readonly warbandFlawTable?: WarbandFlawRow[],
  ) {
    super(userId, roles);
  }
}
