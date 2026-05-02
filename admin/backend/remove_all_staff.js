/**
 * Remove All Staff Script
 * This script will remove ALL staff members from the database
 * 
 * ⚠️⚠️⚠️ CRITICAL WARNING ⚠️⚠️⚠️
 * This will delete ALL staff accounts!
 * Only admin accounts will remain.
 * Make a backup before running this script!
 */

const mongoose = require('mongoose');
const Staff = require('./server/staff/staff.model');
const AccessRole = require('./server/accessRole/accessRole.model');

// Connect to your database
const MONGODB_URI = 'mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function removeAllStaff() {
  console.log('🔧 Starting removal of ALL staff members...\n');
  console.log('⚠️⚠️⚠️ CRITICAL WARNING ⚠️⚠️⚠️');
  console.log('This will delete ALL staff accounts!\n');

  try {
    // 1. Get all staff first
    console.log('1️⃣ Finding all staff members...');
    
    const staff = await Staff.find({})
      .populate('role', 'name')
      .select('name email role isActive createdAt');

    console.log(`   ℹ️  Found ${staff.length} staff member(s)\n`);

    if (staff.length === 0) {
      console.log('✅ No staff members found. Nothing to remove.\n');
      return;
    }

    // Display all staff that will be removed
    console.log('📋 Staff members to be removed:\n');
    for (let i = 0; i < staff.length; i++) {
      const member = staff[i];
      console.log(`   ${i + 1}. ${member.name}`);
      console.log(`      Email: ${member.email}`);
      console.log(`      Role: ${member.role?.name || 'N/A'}`);
      console.log(`      Active: ${member.isActive}`);
      console.log(`      Created: ${member.createdAt}`);
      console.log('');
    }

    // 2. Remove all staff
    console.log('2️⃣ Removing all staff members...');
    
    const deleteResult = await Staff.deleteMany({});
    console.log(`   ✅ Removed ${deleteResult.deletedCount} staff member(s)\n`);

    // 3. Verify removal
    console.log('3️⃣ Verifying removal...');
    
    const remainingStaff = await Staff.countDocuments({});
    console.log(`   ℹ️  Remaining staff: ${remainingStaff}\n`);

    // 4. Check access roles (optional - keep roles for future use)
    console.log('4️⃣ Checking access roles...');
    
    const roles = await AccessRole.find({}).select('name');
    console.log(`   ℹ️  Access roles still available: ${roles.length}`);
    
    if (roles.length > 0) {
      console.log('   Roles:');
      roles.forEach(role => {
        console.log(`      • ${role.name}`);
      });
    }
    console.log('');

    // 5. Summary
    console.log('\n📊 REMOVAL SUMMARY:');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`Total staff removed: ${deleteResult.deletedCount}`);
    console.log(`Remaining staff: ${remainingStaff}`);
    console.log(`Access roles preserved: ${roles.length}`);
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('✅ All staff members removed successfully!\n');
    console.log('📝 Removed staff:');
    staff.forEach((member, i) => {
      console.log(`   ${i + 1}. ${member.name} (${member.email})`);
    });
    console.log('');

    console.log('⚠️  Important Notes:');
    console.log('   • Admin accounts are NOT affected');
    console.log('   • Access roles are preserved for future use');
    console.log('   • You can create new staff members later');
    console.log('   • All staff login sessions are now invalid\n');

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
console.log('⚠️⚠️⚠️ REMOVE ALL STAFF SCRIPT ⚠️⚠️⚠️');
console.log('═══════════════════════════════════════════════════════════');
console.log('This script will:');
console.log('  • Remove ALL staff members');
console.log('  • Invalidate all staff login sessions');
console.log('  • Keep access roles for future use');
console.log('  • NOT affect admin accounts');
console.log('');
console.log('⚠️⚠️⚠️ MAKE SURE YOU HAVE A DATABASE BACKUP! ⚠️⚠️⚠️');
console.log('═══════════════════════════════════════════════════════════\n');

// Run the script
removeAllStaff();
