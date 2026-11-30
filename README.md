# Mazdoori Ledger

**A voice-first wage tracking app for India's daily-wage workers.**

Mazdoori Ledger helps construction workers and painters keep track of their daily wages, advances, and payments through a simple, Hindi-first interface.

Designed for workers who often rely on verbal payment agreements, the app provides an accessible way to record transactions, monitor outstanding balances, and maintain a personal wage history.

## Features

- **Voice-based entry:** Record wage transactions using Hindi or Hinglish voice commands.
- **Transaction tracking:** Log workdays, advances, and payments.
- **Balance tracking:** Keep track of pending wages and outstanding amounts.
- **Speech feedback:** Receive spoken responses through browser text-to-speech.
- **Offline support:** Access cached app files without an active internet connection.
- **Local data storage:** Save transaction records directly in the browser.
- **Simple interface:** Mobile-first design with large controls and Hindi-first labels.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Voice Recognition | Web Speech API |
| Speech Output | Browser Speech Synthesis API |
| Language Parsing | Rule-based Hinglish parser |
| Storage | Browser localStorage |
| Offline Support | Service Worker |
| Containerization | Docker, Docker Compose |
| Testing | Node.js |

## Project Structure

```text
mazdoori-ledger/
├── index.html
├── style.css
├── script.js
├── parser.js
├── service-worker.js
├── docker-compose.yml
└── test.js
```

## Getting Started

### Prerequisites

- Docker and Docker Compose
- Node.js (for parser tests)
- A modern browser with Web Speech API support

# Run Locally

Clone the repository:

```bash
git clone https://github.com/vivid-vanshika/mazdoori-ledger.git
```

Navigate to the project directory:

```bash
cd mazdoori-ledger
```

Start the application:

```bash
docker compose up
```

Open the application in your browser using the local address configured in `docker-compose.yml`.

### Run Parser Tests

```bash
node test.js
```

## How It Works

1. The worker enters a transaction using voice or the available interface.
2. The browser's Speech Recognition API captures the spoken input.
3. A rule-based Hinglish parser extracts relevant transaction details.
4. The app processes the transaction and updates the worker's wage records.
5. Transaction data is stored locally in the browser.

## Privacy & Data

- No account or login is required.
- No external AI API or API key is required.
- Transaction records are stored in browser localStorage.
- Data is stored locally on the device and is not automatically synced across devices.

## Limitations

- Voice recognition availability depends on browser support.
- Speech recognition may require an internet connection depending on the browser.
- Local data can be lost if browser storage is cleared.
- There is currently no cloud backup or multi-device synchronization.

## Built For

**WISPR Flow Hackathon 2026**

A project focused on making everyday wage tracking more accessible to India's informal workforce through voice-first technology.

---

*Making every day's work count.*
