/**
 * Remove All Access Roles Script
 * This script will remove ALL access roles from the database
 * 
 * ⚠️⚠️⚠️ CRITICAL WARNING ⚠️⚠️⚠️
 * This will delete ALL access roles!
 * Make a backup before running this script!
 */

const mongoose = require('mongoose');
const AccessRole = require('./server/accessRole/accessRole.model');
const Staff = require('./server/staff/staff.model');

// Connect to your database
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function removeAllAccessRoles() {
  console.log('🔧 Starting removal of ALL access roles...\n');
  console.log('⚠️⚠️⚠️ CRITICAL WARNING ⚠️⚠️⚠️');
  console.log('This will delete ALL access roles!\n');

  try {
    // 1. Check if any staff still exists
    console.log('1️⃣ Checking for existing staff...');
    
    const staffCount = await Staff.countDocuments({});
    console.log(`   ℹ️  Found ${staffCount} staff member(s)\n`);

    if (staffCount > 0) {
      console.log('⚠️  WARNING: Staff members still exist!');
      console.log('   Removing access roles will break staff permissions.');
      console.log('   Consider removing staff first.\n');
    }

    // 2. Get all access roles
    console.log('2️⃣ Finding all access roles...');
    
    const roles = await AccessRole.find({})
      .select('name isActive permissions createdAt');

    console.log(`   ℹ️  Found ${roles.length} access role(s)\n`);

    if (roles.length === 0) {
      console.log('✅ No access roles found. Nothing to remove.\n');
      return;
    }

    // Display all roles that will be removed
    console.log('📋 Access roles to be removed:\n');
    for (let i = 0; i < roles.length; i++) {
      const role = roles[i];
      const permissionCount = role.permissions ? role.permissions.size : 0;
      
      console.log(`   ${i + 1}. ${role.name}`);
      console.log(`      Active: ${role.isActive}`);
      console.log(`      Permissions: ${permissionCount} module(s)`);
      console.log(`      Created: ${role.createdAt}`);
      console.log('');
    }

    // 3. Remove all access roles
    console.log('3️⃣ Removing all access roles...');
    
    const deleteResult = await AccessRole.deleteMany({});
    console.log(`   ✅ Removed ${deleteResult.deletedCount} access role(s)\n`);

    // 4. Verify removal
    console.log('4️⃣ Verifying removal...');
    
    const remainingRoles = await AccessRole.countDocuments({});
    console.log(`   ℹ️  Remaining access roles: ${remainingRoles}\n`);

    // 5. Summary
    console.log('\n📊 REMOVAL SUMMARY:');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`Total access roles removed: ${deleteResult.deletedCount}`);
    console.log(`Remaining access roles: ${remainingRoles}`);
    console.log(`Staff members affected: ${staffCount}`);
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('✅ All access roles removed successfully!\n');
    console.log('📝 Removed roles:');
    roles.forEach((role, i) => {
      console.log(`   ${i + 1}. ${role.name}`);
    });
    console.log('');

    console.log('⚠️  Important Notes:');
    console.log('   • All access roles have been deleted');
    console.log('   • Staff members (if any) will have no permissions');
    console.log('   • You can create new access roles later');
    console.log('   • Admin accounts are NOT affected\n');

  } catch (error) {
    console.error('❌ Error during removal:', error);
    console.error(error.stack);
  } finally {
    mongoose.connection.close();
    console.log('✅ Database connection closed.');
  }
}

// Confirmation prompt
console.log('═══════════════════════════════════════════════════════════');
console.log('⚠️⚠️⚠️ REMOVE ALL ACCESS ROLES SCRIPT ⚠️⚠️⚠️');
console.log('═══════════════════════════════════════════════════════════');
console.log('This script will:');
console.log('  • Remove ALL access roles');
console.log('  • Delete all permission configurations');
console.log('  • NOT affect admin accounts');
console.log('  • Break staff permissions (if staff exists)');
console.log('');
console.log('⚠️⚠️⚠️ MAKE SURE YOU HAVE A DATABASE BACKUP! ⚠️⚠️⚠️');
console.log('═══════════════════════════════════════════════════════════\n');

// Run the script
removeAllAccessRoles();
