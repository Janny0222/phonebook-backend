// backend/tests/contacts.test.js
import request  from 'supertest';
import app      from '../src/app.js';
import { User }         from '../src/models/User.js';
import { Contact }      from '../src/models/Contact.js';
import { ContactShare } from '../src/models/ContactShare.js';
import { createJWT }    from '../src/lib/token.js';

process.env.JWT_SECRET = 'test_secret_1234';

// No jest.mock needed — tests don't attach files so Cloudinary is never called

let counter = 0;
async function makeActiveUser(overrides = {}) {
  counter++;
  return User.create({
    firstName: 'User', lastName: 'Test',
    email: `u_${counter}_${Date.now()}@example.com`,
    password: 'pass1234', status: 'active', role: 'user',
    ...overrides,
  });
}

describe('POST /api/contacts', () => {
  it('creates a contact and sets ownerId', async () => {
    const user  = await makeActiveUser();
    const token = createJWT(user._id);

    const res = await request(app)
      .post('/api/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: 'Alice', lastName: 'Smith', contactNumber: '09171234567' });

    expect(res.status).toBe(201);
    expect(res.body.contact.ownerId.toString()).toBe(user._id.toString());
  });

  it('returns 400 when required fields are missing', async () => {
    const user  = await makeActiveUser();
    const token = createJWT(user._id);

    const res = await request(app)
      .post('/api/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: 'Alice' });

    expect(res.status).toBe(400);
  });
});

describe('PUT /api/contacts/:id — owner only', () => {
  it('owner can update contact', async () => {
    const owner = await makeActiveUser();
    const token = createJWT(owner._id);
    const contact = await Contact.create({
      firstName: 'Bob', lastName: 'Jones',
      contactNumber: '09179999999', ownerId: owner._id,
    });

    const res = await request(app)
      .put(`/api/contacts/${contact._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: 'Bobby', lastName: 'Jones', contactNumber: '09179999999' });

    expect(res.status).toBe(200);
    expect(res.body.contact.firstName).toBe('Bobby');
  });

  it('non-owner gets 403', async () => {
    const owner = await makeActiveUser();
    const other = await makeActiveUser();
    const token = createJWT(other._id);
    const contact = await Contact.create({
      firstName: 'Bob', lastName: 'Jones',
      contactNumber: '09179999998', ownerId: owner._id,
    });

    const res = await request(app)
      .put(`/api/contacts/${contact._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: 'Bobby', lastName: 'Jones', contactNumber: '09179999998' });

    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/contacts/:id — owner only', () => {
  it('owner can delete contact', async () => {
    const owner = await makeActiveUser();
    const token = createJWT(owner._id);
    const contact = await Contact.create({
      firstName: 'Del', lastName: 'Me',
      contactNumber: '09170000000', ownerId: owner._id,
    });

    const res = await request(app)
      .delete(`/api/contacts/${contact._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(await Contact.findById(contact._id)).toBeNull();
  });

  it('non-owner gets 403', async () => {
    const owner = await makeActiveUser();
    const other = await makeActiveUser();
    const token = createJWT(other._id);
    const contact = await Contact.create({
      firstName: 'Del', lastName: 'Me',
      contactNumber: '09170000001', ownerId: owner._id,
    });

    const res = await request(app)
      .delete(`/api/contacts/${contact._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});

describe('GET /api/contacts — own + shared', () => {
  it('returns own contacts and contacts shared to me', async () => {
    const owner  = await makeActiveUser();
    const viewer = await makeActiveUser();
    const viewerToken = createJWT(viewer._id);

    const contact = await Contact.create({
      firstName: 'Shared', lastName: 'Contact',
      contactNumber: '09171111111', ownerId: owner._id,
    });

    await ContactShare.create({
      contactId: contact._id, ownerId: owner._id, sharedToUserId: viewer._id,
    });

    const res = await request(app)
      .get('/api/contacts')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(res.status).toBe(200);
    const ids = res.body.contacts.map((c) => c._id.toString());
    expect(ids).toContain(contact._id.toString());
  });
});

describe('POST /api/contacts/:id/share', () => {
  it('owner can share a contact to another user', async () => {
    const owner  = await makeActiveUser();
    const target = await makeActiveUser();
    const token  = createJWT(owner._id);
    const contact = await Contact.create({
      firstName: 'Share', lastName: 'Me',
      contactNumber: '09172222222', ownerId: owner._id,
    });

    const res = await request(app)
      .post(`/api/contacts/${contact._id}/share`)
      .set('Authorization', `Bearer ${token}`)
      .send({ email: target.email });

    expect(res.status).toBe(201);
    expect(res.body.share.sharedToUserId.toString()).toBe(target._id.toString());
  });

  it('returns 409 if already shared', async () => {
    const owner  = await makeActiveUser();
    const target = await makeActiveUser();
    const token  = createJWT(owner._id);
    const contact = await Contact.create({
      firstName: 'Dupe', lastName: 'Share',
      contactNumber: '09173333333', ownerId: owner._id,
    });
    await ContactShare.create({
      contactId: contact._id, ownerId: owner._id, sharedToUserId: target._id,
    });

    const res = await request(app)
      .post(`/api/contacts/${contact._id}/share`)
      .set('Authorization', `Bearer ${token}`)
      .send({ email: target.email });

    expect(res.status).toBe(409);
  });
});
