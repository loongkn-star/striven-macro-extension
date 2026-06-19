# Striven WO Date Fixer - Chrome Extension

Automates checking and fixing work order dates between cleanings in Striven.

## Features

✅ Navigates to "Open WO by State" report  
✅ Iterates through all work order rows  
✅ Clicks on each customer name  
✅ Checks service intervals and last service dates  
✅ Calculates expected next service dates  
✅ Automatically fixes incorrect dates  
✅ Real-time progress tracking and logging  

## Installation

1. Extract the ZIP file
2. Open Chrome and go to `chrome://extensions/`
3. Toggle "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the striven-macro-extension folder
6. Done! ✅

## Usage

1. Log into Striven
2. Go to Reports → "Open WO by State"
3. Click the extension icon
4. Click "Start Date Check & Fix"
5. Watch the logs for progress

## How It Works

- Finds "Open WO by State" report
- Processes each customer work order
- Extracts last service date
- Gets service interval (e.g., 7 days, 14 days)
- Calculates expected next service date
- Compares with current next service date
- Updates if incorrect
- Returns to report and processes next WO

## Support

If you encounter issues:
- Check the logs in the extension popup
- Open DevTools (F12) and check the Console tab
- Verify selectors match your Striven UI

## License

Personal use - Created for Striven automation
