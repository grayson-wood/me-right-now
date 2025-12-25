# Personal Snapshot Generator

A local, single-user web application for creating immutable personal snapshots — timestamped records capturing who you were in a specific moment.

## Core Concept

Create write-once snapshots that answer:
_"What was it like to be this person, in that exact moment?"_

Each snapshot captures:
- **Context**: Life circumstances (age, location, work, relationships, living situation)
- **Vitals**: Quantified metrics (energy, stress, optimism, loneliness, discipline, satisfaction)
- **Observations**: Reflective prompts about attention, growth, unfinished work, and self-perception

Snapshots are stored as clean, readable Markdown files with ISO timestamps.

## Hard Constraints

- Local-only (no cloud, no accounts)
- Single-user, no authentication
- Filesystem storage only (no database)
- Snapshots are **write-once** (cannot be edited or deleted)
- Markdown is the canonical output format
- Minimal, neutral UI with research-note aesthetic
- Light/dark theme toggle

## Setup

### Prerequisites

- Node.js (v14 or higher)

### Installation

1. Navigate to the project directory
2. Install dependencies:

```bash
npm install
```

## Running the Application

Start the server:

```bash
npm start
```

The application will:
- Start a local server at `http://localhost:3000`
- Automatically open in your default browser
- Create a `/snapshots` directory for storing snapshot files

To stop the application:
- Close the browser tab
- Press `Ctrl+C` in the terminal

## Usage

### Creating a Snapshot

1. Open the application (automatically opens when you run `npm start`)
2. Fill out the form with three sections:
   - **Context**: Prompted fields about your current life circumstances
   - **Vitals**: Slider ratings (1-10) for key dimensions
   - **Observations**: Text responses (max 500 characters each)
3. Optionally add links (URLs, one per line)
4. Click "Create Snapshot"

### Viewing Snapshots

1. Click the "History" tab
2. Click any snapshot to view its contents
3. Snapshots are listed newest-first

### Theme Toggle

Click the theme button (◐) in the header to switch between light and dark modes.
Your preference is saved locally.

## File Structure

```
/
├── server.js           # Express server
├── package.json        # Dependencies
├── snapshots/          # Generated snapshot files
└── public/
    ├── index.html      # Application UI
    ├── styles.css      # Styling (light/dark themes)
    └── app.js          # Frontend logic
```

## Snapshot Format

Each snapshot is saved as a Markdown file:

```
snapshots/snapshot-2025-12-24T21-14-33.md
```

Files are fully readable without the application and structured with:
- Personal Snapshot heading
- Context section (life details)
- Vitals table (1-10 ratings)
- Observations (reflective prompts)
- Links (optional)

## Technical Details

- **Stack**: Node.js, Express, vanilla JavaScript
- **Storage**: Filesystem (Markdown files)
- **Ports**: 3000 (configurable in server.js)
- **Browser**: Opens automatically on start

## Non-Goals

This is **not**:
- A habit tracker
- A productivity tool
- A mental health app
- A journaling platform
- A social or shareable product

It is a point on the line of a person's life — nothing more.
