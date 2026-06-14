# Host Toggle Fix - Agency User to Host Dynamic Switching

## সমস্যা (Problem)

Agency user যখন একজন host user কে toggle করে deactivate করতো, তখন:
- `user.isBlock = true` হয়ে যেত
- User আর login করতে পারতো না (blocked message দেখাতো)
- User permanently block হয়ে যেত

## সমাধান (Solution)

এখন host user dynamically user এবং host এর মধ্যে switch করতে পারবে:
- **Host Deactivate করলে**: `isHost = false` হবে, কিন্তু `isBlock` unchanged থাকবে
- **User হিসেবে Login**: User normal user হিসেবে login করতে পারবে এবং app use করতে পারবে
- **Host হিসেবে Access**: Host deactivate থাকলে host panel access করতে পারবে না
- **Host Activate করলে**: আবার `isHost = true` হবে এবং host হিসেবে কাজ করতে পারবে

## পরিবর্তন (Changes Made)

### 1. Backend - Host Controller (`admin/backend/server/host/host.controller.js`)

**আগে (Before):**
```javascript
exports.blockUnblock = async (req, res) => {
  try {
    const host = await Host.findById(req.query.hostId);
    if (!host) return res.status(200).json({ status: false, message: "host does not Exist!" });

    host.isBlock = !host.isBlock;  // ❌ User কে block করে দিত
    await host.save();

    return res.status(200).json({ status: true, message: "Success!!", host });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};
```

**এখন (After):**
```javascript
exports.blockUnblock = async (req, res) => {
  try {
    const host = await Host.findById(req.query.hostId);
    if (!host) return res.status(200).json({ status: false, message: "host does not Exist!" });

    // Toggle isHost status instead of isBlock
    // This allows user to login as regular user even when host is deactivated
    host.isHost = !host.isHost;  // ✅ শুধু host status toggle করে
    
    // If deactivating host, clear host-related fields
    if (!host.isHost) {
      host.hostAgency = null;
      host.hostLoginString = "";
    }
    
    await host.save();

    return res.status(200).json({ status: true, message: "Success!!", host });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, error: error.message || "Server Error" });
  }
};
```

### 2. Frontend - Agency Admin Page (`agency/frontend/src/pages/Admin.js`)

**আগে (Before):**
```javascript
<input
  type="checkbox"
  checked={data?.isBlock}  // ❌ isBlock check করতো
  onChange={() => handleClick(data)}
/>
```

**এখন (After):**
```javascript
<input
  type="checkbox"
  checked={!data?.isHost}  // ✅ isHost check করে (inverted কারণ toggle off = host deactivated)
  onChange={() => handleClick(data)}
/>
```

### 3. Frontend - Redux Action (`agency/frontend/src/store/user/action.js`)

**আগে (Before):**
```javascript
Toast(
  "success",
  `${host.name} Is ${
    host.isBlock !== true ? "disable" : "UnDisable"
  } Successfully!`
);
```

**এখন (After):**
```javascript
Toast(
  "success",
  `${host.name} Is ${
    host.isHost === true ? "Deactivated" : "Activated"
  } Successfully!`
);
```

## কিভাবে কাজ করে (How It Works)

### Scenario 1: Host Deactivate করা
1. Agency admin toggle button off করে
2. Backend: `isHost = false` হয়, `hostAgency = null`, `hostLoginString = ""`
3. User এখনও `isBlock = false` থাকে
4. **Result**: User normal user হিসেবে login করতে পারে, কিন্তু host panel access করতে পারবে না

### Scenario 2: Host Activate করা
1. Agency admin toggle button on করে
2. Backend: `isHost = true` হয়
3. **Result**: User আবার host হিসেবে কাজ করতে পারবে

### Scenario 3: User Login Check
```javascript
// admin/backend/server/user/user.controller.js - loginSignup function
if (userQuery.isBlock) {
  console.log("user is blocked in loginSignup:  ", userQuery.isBlock);
  return res.status(200).json({ status: false, message: "You are blocked by admin!" });
}
```
- `isBlock` শুধু admin manually block করলেই true হবে
- Host toggle করলে `isBlock` unchanged থাকবে
- তাই user login করতে পারবে

### Scenario 4: Host Panel Access Check
```javascript
// admin/backend/server/host/host.controller.js - getProfile function
const host = await Host.findOne({ isHost: true, _id: req.query.hostId })
  .populate("hostAgency", "name image _id uniqueId");
  
if (!host) {
  return res.status(200).json({ status: false, message: "Host does not found." });
}
```
- Host panel access করতে `isHost: true` লাগবে
- Deactivated host (`isHost: false`) host panel access করতে পারবে না

## Testing Checklist

- [ ] Agency admin host toggle off করতে পারে
- [ ] Toggle off করার পর user normal login করতে পারে
- [ ] Toggle off করার পর host panel access করতে পারে না
- [ ] Toggle on করার পর আবার host হিসেবে কাজ করতে পারে
- [ ] Admin manually block করলে user login করতে পারে না
- [ ] Toast message সঠিক দেখায় ("Activated" / "Deactivated")

## Database Fields

### User Model (`admin/backend/server/user/user.model.js`)
```javascript
{
  isBlock: { type: Boolean, default: false },      // Admin manually blocks user
  isHost: { type: Boolean, default: false },       // User is a host
  hostAgency: { type: ObjectId, ref: "Agency" },   // Host's agency
  hostLoginString: { type: String, default: "" }   // Host login URL
}
```

## API Endpoints

### Toggle Host Status
- **Endpoint**: `PATCH /host/isBlock?hostId={hostId}`
- **Action**: Toggles `isHost` status (not `isBlock`)
- **Response**: Updated host object

### Get Host Profile
- **Endpoint**: `GET /host/profile?hostId={hostId}`
- **Check**: Requires `isHost: true`
- **Response**: Host profile with agency details

## Notes

1. **Backward Compatibility**: Existing blocked users (`isBlock: true`) এখনও blocked থাকবে
2. **Host Deactivation**: শুধু host functionality disable হবে, user access disable হবে না
3. **Agency Relationship**: Host deactivate করলে `hostAgency` clear হয়ে যায়
4. **Re-activation**: Host আবার activate করলে agency relationship restore করতে হবে

## Future Improvements

1. Host re-activate করার সময় previous agency relationship restore করা
2. Host deactivation history track করা
3. Deactivated host দের জন্য notification system
4. Bulk host activate/deactivate functionality
