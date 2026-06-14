# Role-Based Access Control Implementation for User Management

## Overview
Implemented role-based access control (RBAC) to differentiate between Admin and Staff permissions in the user management section.

## Changes Made

### 1. UserDetail Page (`admin/frontend/src/pages/UserDetail.js`)

#### Added Permission Hook
- Imported `usePermission` hook to check user role
- Added `const { canEdit, isAdmin } = usePermission("admin/user");`

#### Field-Level Access Control
The following fields are now conditionally editable based on user role:

**For Admin Users (canEdit = true):**
- Can edit Username (inline editing with EdiText)
- Can edit Unique ID (inline editing with EdiText)
- Can edit Diamond amount (inline editing with EdiText)
- Can edit RCoin amount (inline editing with EdiText)

**For Staff Users (canEdit = false):**
- Can only VIEW all fields (read-only)
- Username, Unique ID, Diamond, and RCoin are displayed as plain text with red color
- No editing capabilities

### 2. User Table (`admin/frontend/src/component/table/User.js`)

#### isBlock Column Visibility
- The "isBlock" column is now conditionally rendered
- **Admin users**: Can see and toggle the isBlock switch
- **Staff users**: The entire isBlock column is HIDDEN from view

#### Implementation Details
- Table header: `{canEdit && <th>isBlock</th>}`
- Table body: Wrapped the isBlock cell in `{canEdit && (<td>...</td>)}`

## How It Works

### Permission Logic (from `usePermission` hook)
```javascript
// If staffInfo not found in sessionStorage → Admin → all permissions granted
// If staffInfo found → Staff → check role permissions

Admin: { canEdit: true, isAdmin: true }
Staff: { canEdit: false, isAdmin: false }
```

### User Roles
1. **Admin**: Full access - can view and edit all fields including isBlock
2. **Staff**: Read-only access - can view user details but cannot edit anything, isBlock section is completely hidden

## Testing
To test the implementation:

1. **As Admin** (no staffInfo in sessionStorage):
   - Login as admin
   - Navigate to User list
   - You should see the "isBlock" column
   - Click on user info to view details
   - All fields (Username, Unique ID, Diamond, RCoin) should be editable

2. **As Staff** (staffInfo exists in sessionStorage):
   - Login as staff
   - Navigate to User list
   - The "isBlock" column should be HIDDEN
   - Click on user info to view details
   - All fields should be read-only (displayed as plain text)

## Files Modified
1. `admin/frontend/src/pages/UserDetail.js` - Added permission checks for editing
2. `admin/frontend/src/component/table/User.js` - Conditionally hide isBlock column

## Benefits
- Enhanced security by restricting staff access
- Clear separation of admin and staff capabilities
- Maintains data integrity by preventing unauthorized edits
- Improved user experience with role-appropriate UI
