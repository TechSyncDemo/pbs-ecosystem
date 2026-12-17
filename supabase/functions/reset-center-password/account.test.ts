import { expect, test } from 'bun:test';
import { replaceCenterPassword } from './account';
function fixture({ linked = true, conflict = false, updateFails = false } = {}) {
  const updates: any[] = [], invites: string[] = [], writes: any[] = [];
  const admin: any = {
    from(table: string) {
      let field = '';
      const query: any = {
        select() { return query; }, eq(key: string) { field = key; return query; },
        maybeSingle: async () => ({ data: table === 'centers' ? { id: 'center', email: 'center@example.com', name: 'Center' } : { center_id: conflict ? 'other-center' : null } }),
        then(resolve: any) { return Promise.resolve({ data: table === 'profiles' ? (linked ? [{ id: 'existing' }] : []) : [] }).then(resolve); },
        upsert: async (value: any) => { writes.push({ table, value }); return { error: null }; },
      };
      return query;
    },
    auth: { admin: {
      listUsers: async () => ({ data: { users: conflict ? [{ id: 'other', email: 'center@example.com' }] : [], lastPage: 1 } }),
      inviteUserByEmail: async (email: string) => { invites.push(email); return { data: { user: { id: 'new' } } }; },
      updateUserById: async (id: string, values: any) => { updates.push({ id, ...values }); return { error: updateFails ? { message: 'Rejected password' } : null }; },
      deleteUser: async () => ({}),
    } },
  };
  return { admin, updates, invites, writes };
}
test('super-admin reset replaces the password on the existing account', async () => {
  const f = fixture();
  expect((await replaceCenterPassword(f.admin, 'center', 'replacement')).success).toBe(true);
  expect(f.updates).toEqual([{ id: 'existing', password: 'replacement' }]);
  expect(f.invites).toEqual([]);
});
test('missing account is invited, linked, granted center role, and assigned the replacement password', async () => {
  const f = fixture({ linked: false });
  const result = await replaceCenterPassword(f.admin, 'center', 'replacement');
  expect(f.invites).toEqual(['center@example.com']);
  expect(f.writes.find(w => w.table === 'profiles').value.center_id).toBe('center');
  expect(f.writes.find(w => w.table === 'user_roles').value).toEqual({ user_id: 'new', role: 'center_admin' });
  expect(f.updates).toEqual([{ id: 'new', password: 'replacement' }]);
  expect(result.message).toContain('activate');
});
test('an email linked to another center cannot have its password replaced', async () => {
  const f = fixture({ linked: false, conflict: true });
  await expect(replaceCenterPassword(f.admin, 'center', 'replacement')).rejects.toThrow('another account');
  expect(f.updates).toEqual([]);
  expect(f.writes).toEqual([]);
});
test('failed credential update never reports success', async () => {
  const f = fixture({ updateFails: true });
  await expect(replaceCenterPassword(f.admin, 'center', 'replacement')).rejects.toThrow('Rejected password');
});
