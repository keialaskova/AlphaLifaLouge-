# AlphaLifaLouge V30

## V30 Settings improvements
- Updated backup export to include app records and appearance preferences in a dated JSON file.
- Added restore from a previously exported JSON backup. Restore asks for confirmation before replacing current browser data.
- Added a reset control that requires typing RESET before clearing app records from this browser.
- Reset preserves appearance preferences and does not delete downloaded backup files.
- Existing appearance controls remain: automatic/manual garden scene, color theme, and animation intensity.

## Storage and safety notes
- App records are stored locally in this browser/device. No cloud sync or account-based recovery is implemented.
- Export a backup before resetting or changing devices.
- Restoring replaces current local app data.
- Full browser/device QA has not been performed.
