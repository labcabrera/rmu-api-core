import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import type { RealmTraitQueryPort } from '../../application/ports/realm-trait-query.port.js';
import type { WarbandFlawCatalogEntry } from '../../domain/value-objects/warband-flaw-table.vo.js';

interface TraitRecord {
  _id: string;
  isTalent?: boolean;
  isTierBased?: boolean;
  maxTier?: number | null;
  specialization?: string | null;
}

/** Reads the `traits` collection without depending on the traits module code. */
@Injectable()
export class MongoRealmTraitQueryAdapter implements RealmTraitQueryPort {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  async findTraits(ids: string[]): Promise<WarbandFlawCatalogEntry[]> {
    if (ids.length === 0) return [];
    const docs = await this.connection
      .collection<TraitRecord>('traits')
      .find({ _id: { $in: ids } }, { projection: { isTalent: 1, isTierBased: 1, maxTier: 1, specialization: 1 } })
      .toArray();
    return docs.map(doc => ({
      id: doc._id,
      isTalent: !!doc.isTalent,
      isTierBased: !!doc.isTierBased,
      maxTier: doc.maxTier ?? null,
      specialization: doc.specialization ?? null,
    }));
  }
}
