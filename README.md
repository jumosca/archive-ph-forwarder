# Archive.ph Forwarder

A Chrome extension that quickly opens any webpage in archive.ph and automatically redirects to the most recent archived version.

## Features

- **One-click archiving**: Click the extension icon to open the current page in archive.ph
- **Auto-redirect**: Automatically redirects to the most recent archived snapshot when multiple versions exist
- **Minimal permissions**: Only requires access to the active tab

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder

## Usage

1. Navigate to any webpage you want to view in archive.ph
2. Click the extension icon in your toolbar
3. The extension opens archive.ph and automatically redirects to the most recent archived version if available

## How it works

- The background script listens for icon clicks and opens the current URL via `archive.ph/newest/{url}`
- The `newest/` shortcut is handled by archive.today itself, which server-side redirects straight to the most recent archived snapshot
- The content script remains as a fallback: if you do land on a results list, it parses it and redirects to the newest snapshot
