[OPEN] host-lucky-seat

# Host Lucky Seat Debug

## Symptom
- Host view-te lucky gift pathale seat animation show hocche na.
- User bole duita device connected ase, logcat/runtime evidence collect kora jabe.

## Expected
- Host-ke lucky gift target korle host view-teo seat animation visible hobe.

## Hypotheses
- H1: Host view-te lucky gift receiver id thik ashche, kintu target view resolve hocche na.
- H2: `triggerLuckyGiftSeatEffect()` host side-e call hocche na, ba early return hocche.
- H3: Host side-e `giftAnimationContainer`/target view measured na thakar karone clone animation skip hocche.
- H4: Host sender/receiver self-check condition host path-e animation block kortese.
- H5: Host side socket payload-te host target id ek rokom, kintu local seat/host matcher onno rokom id expect kortese.

## Plan
- Instrument host gift receive path
- Instrument lucky trigger path
- Instrument host target resolution
- Collect logcat from 2 devices
- Confirm root cause from evidence

## Status
- Session initialized
- Runtime evidence collected

## Evidence
- Host log shows lucky trigger enters correctly:
  - `triggerLuckyGiftSeatEffect imageUrl=... receiverRaw=["6a1ee1f57cd8a8d1bde6f3f4"]`
- Parsed receiver still contains wrapped quotes:
  - `parsed receivers=["6a1ee1f57cd8a8d1bde6f3f4"]`
- Host matcher receives quoted id and misses target:
  - `getHostViewIfMatch userId="6a1ee1f57cd8a8d1bde6f3f4" ...`
  - `target uid="6a1ee1f57cd8a8d1bde6f3f4" targetNull=true`
- For non-host seat target, matching works:
  - `target uid=69e5de7418e55e3a6ce420ad targetNull=false`

## Conclusion
- H5 confirmed: `parseReceiverIds()` string fallback path keeps extra double quotes for values like `["id"]`.
- This breaks host target detection and can also break other lucky seat targets depending on payload shape.
