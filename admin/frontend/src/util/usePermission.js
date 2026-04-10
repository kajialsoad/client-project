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
    console.log("🔑 usePermission called for:", modulePath);
    console.log("📦 Raw staffInfo:", raw);
    
    if (raw) {
      const info = JSON.parse(raw);
      console.log("✅ Parsed staffInfo:", info);
      console.log("🔐 Full permissions object:", info?.permissions);
      staffPerms = info?.permissions || null;
      
      // Check if the specific module exists
      if (staffPerms && staffPerms[modulePath]) {
        console.log(`✨ Found permissions for ${modulePath}:`, staffPerms[modulePath]);
      } else {
        console.log(`⚠️ No permissions found for ${modulePath}`);
      }
    } else {
      console.log("❌ No staffInfo in sessionStorage");
    }
  } catch (err) {
    console.error("❌ Error parsing staffInfo:", err);
    staffPerms = null;
  }

  // Admin: no staffInfo → all true
  if (!staffPerms) {
    console.log("👑 Admin detected - full permissions granted");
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
  
  console.log(`🎯 Final permissions for ${modulePath}:`, result);
  
  return result;
};

export default usePermission;
