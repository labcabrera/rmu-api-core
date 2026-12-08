import request from 'supertest';
import { type E2eApp, ids, startApp, takeTopics, type UserName } from './support/app.js';
import { raceBody, realmBody, traitBody } from './support/fixtures.js';

describe('Realms (e2e)', () => {
  let e2e: E2eApp;

  beforeAll(async () => {
    e2e = await startApp();
  });

  afterAll(async () => {
    await e2e?.stop();
  });

  const create = async (user: UserName, overrides: Record<string, unknown> = {}) => {
    const res = await request(e2e.server).post('/v1/realms').set('Authorization', e2e.auth(user)).send(realmBody(overrides)).expect(201);
    // The address of the new realm, relative to the one of the request.
    expect(res.headers.location).toBe(`realms/${(res.body as { id: string }).id}`);
    return res.body as { id: string; name: string };
  };

  describe('CRUD', () => {
    it('creates, reads, lists, updates and deletes a realm, publishing its events', async () => {
      const auth = e2e.auth('owner');
      takeTopics(e2e.events);

      const created = await create('owner', { name: 'Kulthea' });
      expect(created).toMatchObject({ name: 'Kulthea', owner: 'e2e-owner', accessType: 'private', magicPresence: 'limited' });

      const found = await request(e2e.server).get(`/v1/realms/${created.id}`).set('Authorization', auth).expect(200);
      expect(found.body).toMatchObject({ id: created.id, name: 'Kulthea' });

      const listed = await request(e2e.server).get('/v1/realms?q=name==Kulthea').set('Authorization', auth).expect(200);
      expect(ids(listed.body)).toEqual([created.id]);
      expect(listed.body).toMatchObject({ pagination: { page: 0, size: 10, totalElements: 1 } });

      const updated = await request(e2e.server)
        .patch(`/v1/realms/${created.id}`)
        .set('Authorization', auth)
        .send({ name: 'Shadow World', magicPresence: 'unlimited' })
        .expect(200);
      expect(updated.body).toMatchObject({ name: 'Shadow World', magicPresence: 'unlimited' });

      await request(e2e.server).delete(`/v1/realms/${created.id}`).set('Authorization', auth).expect(204);
      await request(e2e.server).get(`/v1/realms/${created.id}`).set('Authorization', auth).expect(404);
      await request(e2e.server).delete(`/v1/realms/${created.id}`).set('Authorization', auth).expect(404);

      expect(takeTopics(e2e.events)).toEqual([
        'internal.rmu-core.realm.created.v1',
        'internal.rmu-core.realm.updated.v1',
        'internal.rmu-core.realm.deleted.v1',
      ]);
    });

    it('stores the warband flaw table of a realm, checked against the trait catalog (workspace spec 117)', async () => {
      const auth = e2e.auth('owner');
      const trait = async (overrides: Record<string, unknown>) => {
        const res = await request(e2e.server).post('/v1/traits').set('Authorization', auth).send(traitBody(overrides)).expect(201);
        return (res.body as { id: string }).id;
      };
      const flaw = await trait({ name: 'Warband flaw', isTalent: false, isTierBased: true, maxTier: 2, adquisitionCost: -3, tierCost: -3 });
      const talent = await trait({ name: 'Warband talent', isTalent: true });
      const realm = await create('owner', { name: 'Warband realm' });
      expect(realm).toMatchObject({ warbandFlawTable: [] });
      const path = `/v1/realms/${realm.id}`;

      const updated = await request(e2e.server)
        .patch(path)
        .set('Authorization', auth)
        .send({ warbandFlawTable: [{ traitId: flaw, weight: 6 }] })
        .expect(200);
      expect(updated.body).toMatchObject({ warbandFlawTable: [{ traitId: flaw, weight: 6, maxTier: 2 }] });
      const found = await request(e2e.server).get(path).set('Authorization', auth).expect(200);
      expect(found.body).toMatchObject({ warbandFlawTable: [{ traitId: flaw, weight: 6, maxTier: 2 }] });

      for (const row of [
        { traitId: talent, weight: 1 },
        { traitId: 'missing-flaw', weight: 1 },
        { traitId: flaw, weight: 1, maxTier: 3 },
        { traitId: flaw, weight: 1, specialization: 'spiders' },
      ]) {
        const res = await request(e2e.server)
          .patch(path)
          .set('Authorization', auth)
          .send({ warbandFlawTable: [row] })
          .expect(400);
        expect(res.body).toMatchObject({ code: 'invalid-warband-flaw-table' });
      }
      await request(e2e.server)
        .patch(path)
        .set('Authorization', auth)
        .send({ warbandFlawTable: [{ traitId: flaw, weight: 0 }] })
        .expect(400);
      // Another change keeps the table; an empty list removes it
      const renamed = await request(e2e.server).patch(path).set('Authorization', auth).send({ name: 'Warband realm 2' }).expect(200);
      expect((renamed.body as { warbandFlawTable: unknown[] }).warbandFlawTable).toHaveLength(1);
      const cleared = await request(e2e.server).patch(path).set('Authorization', auth).send({ warbandFlawTable: [] }).expect(200);
      expect(cleared.body).toMatchObject({ warbandFlawTable: [] });
    });

    it('searches with RSQL and pages the results', async () => {
      const auth = e2e.auth('owner');
      for (const name of ['Search A', 'Search B', 'Search C']) await create('owner', { name });

      const page = await request(e2e.server).get('/v1/realms?q=name=re=search&size=2&page=1').set('Authorization', auth).expect(200);
      expect(page.body).toMatchObject({ pagination: { page: 1, size: 2, totalElements: 3 } });
      expect(ids(page.body)).toHaveLength(1);

      const none = await request(e2e.server).get('/v1/realms?q=name==Missing').set('Authorization', auth).expect(200);
      expect(ids(none.body)).toEqual([]);
    });

    it('clears the optional texts with an empty string or null', async () => {
      const auth = e2e.auth('owner');
      const realm = await create('owner', { shortDescription: 'Short', description: 'Long', imageUrl: 'https://example.test/a.png' });

      await request(e2e.server)
        .patch(`/v1/realms/${realm.id}`)
        .set('Authorization', auth)
        .send({ shortDescription: '', description: null })
        .expect(200);
      const found = await request(e2e.server).get(`/v1/realms/${realm.id}`).set('Authorization', auth).expect(200);
      expect(found.body).not.toHaveProperty('shortDescription');
      expect(found.body).not.toHaveProperty('description');
      expect(found.body).toMatchObject({ imageUrl: 'https://example.test/a.png' });
    });
  });

  describe('generic', () => {
    it('lets only an admin set or change generic, filters on it and carries it in the events', async () => {
      const plain = await create('owner', { name: 'Not generic' });
      expect(plain).toMatchObject({ generic: false });
      takeTopics(e2e.events);

      const forbidden = await request(e2e.server)
        .post('/v1/realms')
        .set('Authorization', e2e.auth('owner'))
        .send(realmBody({ generic: true }))
        .expect(403);
      expect(forbidden.body).toMatchObject({ statusCode: 403, code: 'forbidden' });
      await request(e2e.server).patch(`/v1/realms/${plain.id}`).set('Authorization', e2e.auth('owner')).send({ generic: true }).expect(403);
      // The stored value sent back by the form is not a change.
      await request(e2e.server)
        .patch(`/v1/realms/${plain.id}`)
        .set('Authorization', e2e.auth('owner'))
        .send({ generic: false })
        .expect(200);

      const generic = await create('admin', { name: 'Generic realm', accessType: 'public', generic: true });
      expect(generic).toMatchObject({ generic: true });
      const changed = await request(e2e.server)
        .patch(`/v1/realms/${plain.id}`)
        .set('Authorization', e2e.auth('admin'))
        .send({ generic: true })
        .expect(200);
      expect(changed.body).toMatchObject({ generic: true });

      const listed = await request(e2e.server)
        .get('/v1/realms?q=generic==true&size=100')
        .set('Authorization', e2e.auth('admin'))
        .expect(200);
      expect(ids(listed.body).sort()).toEqual([generic.id, plain.id].sort());
      const ofOther = await request(e2e.server)
        .get('/v1/realms?q=generic==true&size=100')
        .set('Authorization', e2e.auth('other'))
        .expect(200);
      expect(ids(ofOther.body)).toEqual([generic.id]);

      const published = e2e.events.splice(0).map(e => (e.message as { data: { generic: boolean } }).data.generic);
      expect(published).toEqual([true, true]);

      await request(e2e.server)
        .patch(`/v1/realms/${plain.id}`)
        .set('Authorization', e2e.auth('admin'))
        .send({ generic: 'yes' })
        .expect(400);
    });

    it('reads a document stored without generic as false', async () => {
      const realm = await create('owner', { name: 'Old realm' });
      await e2e.connection.collection('realms').updateOne({ _id: realm.id } as never, { $unset: { generic: '' } });

      const found = await request(e2e.server).get(`/v1/realms/${realm.id}`).set('Authorization', e2e.auth('owner')).expect(200);
      expect(found.body).toMatchObject({ generic: false });
    });
  });

  describe('validation', () => {
    it('rejects an access type other than public or private, on create and on update', async () => {
      const auth = e2e.auth('owner');
      const created = await request(e2e.server)
        .post('/v1/realms')
        .set('Authorization', auth)
        .send(realmBody({ accessType: 'wild' }))
        .expect(400);
      expect(created.body).toMatchObject({ statusCode: 400, error: 'BadRequestException' });
      await request(e2e.server)
        .patch(`/v1/realms/${(await create('owner')).id}`)
        .set('Authorization', auth)
        .send({ accessType: 'wild' })
        .expect(400);
    });

    it('rejects an empty body', async () => {
      const res = await request(e2e.server).post('/v1/realms').set('Authorization', e2e.auth('owner')).send({}).expect(400);
      expect(res.body).toMatchObject({ statusCode: 400, error: 'BadRequestException', path: '/v1/realms' });
      expect((res.body as { message: unknown }).message).toEqual(expect.arrayContaining([expect.any(String)]));
    });

    it('rejects an unknown magic presence and an empty name', async () => {
      const auth = e2e.auth('owner');
      await request(e2e.server)
        .post('/v1/realms')
        .set('Authorization', auth)
        .send(realmBody({ magicPresence: 'wild' }))
        .expect(400);
      const realm = await create('owner');
      await request(e2e.server).patch(`/v1/realms/${realm.id}`).set('Authorization', auth).send({ name: '' }).expect(400);
      await request(e2e.server).patch(`/v1/realms/${realm.id}`).set('Authorization', auth).send({ name: null }).expect(400);
    });

    it('drops unknown fields of the body', async () => {
      const realm = await create('owner', { owner: 'someone-else', unknown: 'value' });
      expect(realm).toMatchObject({ owner: 'e2e-owner' });
      expect(realm).not.toHaveProperty('unknown');
    });
  });

  describe('permissions', () => {
    it('lets players and admins create realms, but not a user without a role', async () => {
      await create('owner');
      await create('admin');
      await request(e2e.server).post('/v1/realms').set('Authorization', e2e.auth('noRole')).send(realmBody()).expect(403);
    });

    it('shows a private realm only to its owner and admins, and lets only them change it', async () => {
      const realm = await create('owner', { name: 'Private realm' });
      const path = `/v1/realms/${realm.id}`;

      await request(e2e.server).get(path).set('Authorization', e2e.auth('owner')).expect(200);
      await request(e2e.server).get(path).set('Authorization', e2e.auth('admin')).expect(200);
      await request(e2e.server).get(path).set('Authorization', e2e.auth('other')).expect(403);
      await request(e2e.server).patch(path).set('Authorization', e2e.auth('other')).send({ name: 'Taken' }).expect(403);
      await request(e2e.server).delete(path).set('Authorization', e2e.auth('other')).expect(403);
      await request(e2e.server).patch(path).set('Authorization', e2e.auth('admin')).send({ name: 'By admin' }).expect(200);

      const ofOther = await request(e2e.server).get('/v1/realms?size=100').set('Authorization', e2e.auth('other')).expect(200);
      expect(ids(ofOther.body)).not.toContain(realm.id);
      const ofAdmin = await request(e2e.server).get('/v1/realms?size=100').set('Authorization', e2e.auth('admin')).expect(200);
      expect(ids(ofAdmin.body)).toContain(realm.id);

      await request(e2e.server).delete(path).set('Authorization', e2e.auth('admin')).expect(204);
    });

    it('shows a public realm to everyone but lets only its owner and admins change it', async () => {
      const realm = await create('owner', { name: 'Public realm', accessType: 'public' });
      const path = `/v1/realms/${realm.id}`;

      await request(e2e.server).get(path).set('Authorization', e2e.auth('other')).expect(200);
      await request(e2e.server).get(path).set('Authorization', e2e.auth('noRole')).expect(200);
      const listed = await request(e2e.server).get('/v1/realms?size=100').set('Authorization', e2e.auth('other')).expect(200);
      expect(ids(listed.body)).toContain(realm.id);
      await request(e2e.server).patch(path).set('Authorization', e2e.auth('other')).send({ name: 'Taken' }).expect(403);
      await request(e2e.server).delete(path).set('Authorization', e2e.auth('other')).expect(403);
      await request(e2e.server).delete(path).set('Authorization', e2e.auth('owner')).expect(204);
    });

    it('answers 404 for a realm that does not exist', async () => {
      await request(e2e.server).get('/v1/realms/missing').set('Authorization', e2e.auth('admin')).expect(404);
      await request(e2e.server).patch('/v1/realms/missing').set('Authorization', e2e.auth('admin')).send({ name: 'X' }).expect(404);
    });
  });
  describe('realms with system races (spec 063)', () => {
    const createRace = async (user: UserName, realmId: string, name: string) => {
      const res = await request(e2e.server)
        .post('/v1/races')
        .set('Authorization', e2e.auth(user))
        .send(raceBody(realmId, { name }))
        .expect(201);
      return res.body as { id: string };
    };

    it('lets only an admin delete a realm with a system race', async () => {
      const realm = await create('owner', { name: 'Realm with rulebook races' });
      const path = `/v1/realms/${realm.id}`;
      await createRace('owner', realm.id, 'Homebrew race');
      const rulebook = await createRace('owner', realm.id, 'Rulebook race');
      await request(e2e.server)
        .patch(`/v1/races/${rulebook.id}`)
        .set('Authorization', e2e.auth('admin'))
        .send({ entitySource: 'system' })
        .expect(200);
      takeTopics(e2e.events);

      const res = await request(e2e.server).delete(path).set('Authorization', e2e.auth('owner')).expect(403);
      expect(res.body).toMatchObject({ statusCode: 403, code: 'system-entity-admin-only', path });
      await request(e2e.server).get(path).set('Authorization', e2e.auth('owner')).expect(200);
      expect(takeTopics(e2e.events)).toEqual([]);

      await request(e2e.server).delete(path).set('Authorization', e2e.auth('admin')).expect(204);
      expect(takeTopics(e2e.events)).toEqual(['internal.rmu-core.realm.deleted.v1']);
    });

    it('lets the owner delete a realm whose races are all user ones, also those stored without the field', async () => {
      const realm = await create('owner', { name: 'Realm with homebrew races' });
      await createRace('owner', realm.id, 'Homebrew race');
      const legacy = await createRace('owner', realm.id, 'Legacy race');
      await e2e.connection.collection('races').updateOne({ _id: legacy.id as never }, { $unset: { entitySource: '' } });

      await request(e2e.server).delete(`/v1/realms/${realm.id}`).set('Authorization', e2e.auth('owner')).expect(204);
    });
  });
});
