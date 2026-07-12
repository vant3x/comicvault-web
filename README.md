# ComicVault - Personal Comic Library

A personal comic book reader and library manager built with React, Node.js, and PostgreSQL.

## Features

-  **Comic Library**: Upload, organize, and manage your comic collection
-  **Custom Reader**: Built-in comic viewer with page navigation and zoom
- **Folders & Tags**: Organize comics with folders and custom tags
-  **Search**: Find comics by title, author, series, or tags
-  **Cover Art**: Automatic cover extraction and thumbnail generation
- **Read Progress**: Track your reading progress across devices

## Supported Formats

- **CBZ** (Comic Book ZIP)
- **CBR** (Comic Book RAR)

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS
- Framer Motion (animations)
- Zustand (state management)
- React Router

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL
- JSZip (CBZ support)
- node-unrar-js (CBR support)
- Sharp (image processing)

## Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Quick Start

1. Clone the repository:
```bash
git clone <repository-url>
cd comicvault
```

2. Run the installation script:
```bash
./install.sh
```

Or manually:

3. Install dependencies:
```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

4. Set up the database:
```bash
cd server
cp ../.env.example .env
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

5. Start the development server:
```bash
npm run dev
```

6. Open http://localhost:5173

## Usage

### Uploading Comics

1. Click the "Upload" button in the library
2. Drag & drop CBR/CBZ files or click to browse
3. Comics will be processed and added to your library

### Reading Comics

1. Click on any comic in the library
2. Use arrow keys or swipe to navigate pages
3. Zoom in/out with +/- keys or toolbar buttons
4. Press F for fullscreen mode
5. Press G to show page thumbnails

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| ← / A | Previous page |
| → / D | Next page |
| F | Toggle fullscreen |
| G | Show thumbnails |
| + | Zoom in |
| - | Zoom out |
| 0 | Reset zoom |

### Organizing Comics

- **Folders**: Create folders in Settings to organize by publisher, genre, etc.
- **Tags**: Add custom tags to categorize comics
- **Search**: Use the search bar to find specific comics

## Project Structure

```
comicvault/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── store/          # Zustand store
│   │   └── utils/          # Utility functions
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── middleware/      # Express middleware
│   ├── prisma/             # Prisma schema & migrations
│   └── package.json
├── prisma/                 # Prisma schema
└── package.json            # Root package.json
```

## API Endpoints

### Comics
- `GET /api/comics` - List all comics
- `GET /api/comics/:id` - Get comic details
- `GET /api/comics/:id/pages` - Get comic pages
- `POST /api/comics/upload` - Upload comics
- `PUT /api/comics/:id` - Update comic
- `DELETE /api/comics/:id` - Delete comic

### Folders
- `GET /api/folders` - List all folders
- `POST /api/folders` - Create folder
- `PUT /api/folders/:id` - Update folder
- `DELETE /api/folders/:id` - Delete folder

### Tags
- `GET /api/tags` - List all tags
- `POST /api/tags` - Create tag
- `DELETE /api/tags/:id` - Delete tag

## License

MIT License
