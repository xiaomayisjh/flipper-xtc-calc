# XTC Calculator - Flipper Zero Edition

A XTC verification code calculator tool running on Flipper Zero, ported from the web version.

## Features

- ✅ Supports ADB mode and Self-test mode
- ✅ Supports V1 algorithm (10-digit codes)
- ✅ Supports V2 algorithm (8-digit codes)
- ✅ Complete GUI interface (English)
- ✅ Real-time calculation results
- ✅ Input validation and error messages

## Installation

### Method 1: Via SD Card

1. Copy `xtc_calculator.js` to your Flipper Zero SD card
2. Recommended path: `/ext/apps/Scripts/xtc_calculator.js`
3. On Flipper Zero: `Apps` → `Scripts` → `xtc_calculator`

### Method 2: Via qFlipper

1. Connect Flipper Zero to computer
2. Open qFlipper application
3. Navigate to File Browser
4. Go to `SD Card/apps/Scripts/`
5. Upload `xtc_calculator.js`

### Method 3: Via CLI

```bash
# After connecting Flipper Zero
ufbt cli

# In CLI execute
storage write /ext/apps/Scripts/xtc_calculator.js xtc_calculator.js
```

## Usage Guide

### Starting the App

1. On Flipper Zero main menu select `Apps`
2. Go to `Scripts`
3. Select `xtc_calculator`

### Main Menu Options

- **Input Code**: Enter the verification code to calculate
- **Mode: ADB/Self-test**: Toggle between ADB and Self-test modes
- **About**: View application information
- **Exit**: Exit the application

### Calculation Process

1. Select "Input Code" from main menu
2. Enter verification code using Flipper Zero keyboard (digits only)
3. Press OK to confirm
4. View calculation result
5. Press Back to return to main menu

### Supported Code Formats

- **8 digits**: Uses V2 algorithm (e.g., 12345678)
- **10 digits**: Uses V1 algorithm (e.g., 1234567890)

### Mode Description

- **ADB Mode**: Calculate ADB debug verification code
- **Self-test Mode**: Calculate self-test verification code

## Important Notes

⚠️ **Important**:

1. If watch shows "Verifying" after entering code, it's V3 version
2. V3 verification codes cannot be calculated with this tool
3. For V3 version, please use QMMI method to enable ADB

## Technical Details

### Algorithm Implementation

This tool implements two XTC verification code algorithms:

**V1 Algorithm** (10 digits):
- Supports both ADB and Self-test modes
- Generates verification code through two rounds of XOR and addition operations

**V2 Algorithm** (8 digits):
- Uses key position and value for calculation
- Includes randomization to ensure result uniqueness

### Dependencies

- `event_loop`: Event loop management
- `gui`: GUI framework
- `gui/text_input`: Text input view
- `gui/submenu`: Submenu view
- `gui/text_box`: Text display view
- `gui/dialog`: Dialog view

## Development Info

- **Original Project**: XTCADBCode-Web
- **Platform**: Flipper Zero JavaScript
- **Environment**: Flipper Zero Firmware (JavaScript Engine)
- **Test Environment**: Authorized CTF testing environment

## License

This project is ported from the original XTC web calculator and is for authorized security testing and research purposes only.

## Changelog

### v1.0.0 (2026-01-17)
- ✅ Initial release
- ✅ Implemented V1 and V2 algorithms
- ✅ Complete GUI interface (English)
- ✅ Support for ADB and Self-test modes

## Troubleshooting

### Issue: App won't start
- Confirm JavaScript file is correctly copied to SD card
- Check file path is correct
- Confirm Flipper Zero firmware supports JavaScript

### Issue: Calculation result is empty
- Confirm input is digits only
- Check code length (8 or 10 digits)
- Try switching modes and recalculate

### Issue: Result shows "Verifying"
- This is V3 version characteristic
- Current tool doesn't support V3 algorithm
- Please use QMMI method

## Testing

A test script `test_algorithm.js` is included to verify the algorithm works correctly on your Flipper Zero.

## Contributing

Issues and improvement suggestions are welcome!

## Contact

For issues, please submit on GitHub repository.

---

**Disclaimer**: This tool is for authorized security testing environments only. Users are responsible for their own use.
