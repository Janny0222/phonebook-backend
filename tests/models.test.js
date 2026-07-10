// backend/tests/models.test.js
import { User }               from '../src/models/User.js';
import { Role }               from '../src/models/Role.js';
import { Contact }            from '../src/models/Contact.js';
import { ContactShare }       from '../src/models/ContactShare.js';
import { PasswordResetToken } from '../src/models/PasswordResetToken.js';
import { ActivityLog }        from '../src/models/ActivityLog.js';

describe('Mongoose models smoke test', () => {
  let userId;

  it('creates a User and hashes the password', async () => {
    const user = await User.create({
      firstName: 'Jan',
      lastName:  'Michael',
      email:     'jan@example.com',
      password:  'secret123',
    });
    userId = user._id;
    expect(user.password).toBeUndefined(); // select: false
    const withPw = await User.findById(userId).select('+password');
    expect(withPw.password).not.toBe('secret123');
    expect(await withPw.comparePassword('secret123')).toBe(true);
  });

  it('creates a Contact', async () => {
    const contact = await Contact.create({
      firstName: 'Alice', lastName: 'Smith',
      contactNumber: '09171234567', ownerId: userId,
    });
    expect(contact._id).toBeDefined();
    expect(contact.profilePhoto).toBe('');
  });

  it('creates a Role', async () => {
    const role = await Role.create({ name: 'admin' });
    expect(role.name).toBe('admin');
  });

  it('imports all models without error', () => {
    expect(ContactShare).toBeDefined();
    expect(PasswordResetToken).toBeDefined();
    expect(ActivityLog).toBeDefined();
  });
});
