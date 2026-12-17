// The privileged client is supplied only after the caller passes the super-admin check.
export async function replaceCenterPassword(admin: any, centerId: string, password: string) {
  const { data: center, error: centerError } = await admin.from('centers')
    .select('id,email,name,contact_person').eq('id', centerId).maybeSingle();
  if (centerError) throw new Error('Unable to load center details. Please try again.');
  if (!center) throw new Error('Center not found');
  const { data: linked, error: linkedError } = await admin.from('profiles')
    .select('id,email,center_id').eq('center_id', centerId);
  if (linkedError) throw new Error('Unable to load center accounts. Please try again.');
  if (linked.length > 1) throw new Error('Multiple accounts are linked to this center. Please resolve the account links first.');
  let userId = linked[0]?.id;
  let created = false;
  if (!userId) {
    if (!center.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(center.email)) {
      throw new Error('Add a valid center email before creating its login account.');
    }
    // Include orphaned auth accounts and paginate rather than silently missing older users.
    for (let page = 1; !userId; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
      if (error) throw new Error('Unable to check existing login accounts. Please try again.');
      userId = data.users.find((u: any) => u.email?.toLowerCase() === center.email.toLowerCase())?.id;
      if (!data.users.length || page >= data.lastPage) break;
    }
    if (userId) {
      const { data: profile, error } = await admin.from('profiles').select('center_id').eq('id', userId).maybeSingle();
      const { data: roles, error: roleError } = await admin.from('user_roles').select('role').eq('user_id', userId);
      if (error || roleError) throw new Error('Unable to verify the existing account. Please try again.');
      if ((profile?.center_id && profile.center_id !== centerId) || roles.some((r: any) => r.role !== 'center_admin')) {
        throw new Error('This email belongs to another account. Use a unique center email.');
      }
    } else {
      const { data, error } = await admin.auth.admin.inviteUserByEmail(center.email, {
        data: { full_name: center.contact_person || center.name },
      });
      if (error || !data.user) throw new Error(`Unable to send account activation email: ${error?.message || 'Please try again.'}`);
      userId = data.user.id;
      created = true;
    }
    const { error: profileError } = await admin.from('profiles').upsert({
      id: userId, email: center.email, center_id: centerId,
      full_name: center.contact_person || center.name,
    }, { onConflict: 'id' });
    const { error: roleError } = profileError ? { error: profileError } : await admin.from('user_roles')
      .upsert({ user_id: userId, role: 'center_admin' }, { onConflict: 'user_id,role' });
    if (profileError || roleError) {
      if (created) await admin.auth.admin.deleteUser(userId);
      throw new Error('Unable to link the center login account. Please try again.');
    }
  }
  const { error: updateError } = await admin.auth.admin.updateUserById(userId, { password });
  if (updateError) throw new Error(`Failed to update password: ${updateError.message}`);
  return { success: true, message: created
    ? 'Password set and activation email sent. The center must activate its account before signing in.'
    : 'Password updated successfully' };
}
