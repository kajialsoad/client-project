/**
 * usePermission — Staff RBAC permission hook
 *
 * Usage:
 *   const { canList, canCreate, canEdit, canDelete } = usePermission('admin/banner');
 *
 * Logic:
 *   - If staffInfo not found in sessionStorage → user is Admin → all permissions granted
 *   - If staffInfo found → user is Staff → check their role permissions
 */
const usePermission = (modulePath) => {
  let staffPerms = null;

  try {
    const raw = sessionStorage.getItem('staffInfo');

    if (raw) {
      const info = JSON.parse(raw);
      staffPerms = info?.permissions || null;
    }
  } catch (err) {
    staffPerms = null;
  }

  // Admin: no staffInfo → all true
  if (!staffPerms) {
    return { canList: true, canCreate: true, canEdit: true, canDelete: true, isAdmin: true };
  }

  const perms = staffPerms[modulePath] || {};
  const result = {
    canList: perms.List === true,
    canCreate: perms.Create === true,
    canEdit: perms.Edit === true,
    canDelete: perms.Delete === true,
    isAdmin: false,
  };

  return result;
};

export default usePermission;
