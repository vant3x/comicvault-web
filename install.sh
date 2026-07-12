#!/bin/bash

echo "🎭 Installing ComicVault..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js found: $(node -v)"

# Check for DATABASE_URL (Supabase) or local PostgreSQL client
echo "📦 Checking database configuration..."
if [ -n "$DATABASE_URL" ]; then
    echo "✅ DATABASE_URL detected — assuming remote DB (Supabase or other)."
    echo "ℹ️  If you intend to run migrations locally instead, unset DATABASE_URL or set a local connection string."
else
    echo "📦 No DATABASE_URL detected. Checking PostgreSQL client..."
    if command -v psql &> /dev/null; then
        echo "✅ PostgreSQL client found"
    else
        echo "⚠️  PostgreSQL client not found. Make sure PostgreSQL is installed and running, or set DATABASE_URL to a remote database."
    fi
fi

echo ""
echo "📦 Installing dependencies..."

# Choose package manager (prefer pnpm if available)
PKG_MANAGER="npm"
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
elif command -v yarn &> /dev/null; then
    PKG_MANAGER="yarn"
fi
echo "Using package manager: $PKG_MANAGER"

# Install root dependencies
if [ "$PKG_MANAGER" = "pnpm" ]; then
    pnpm install
elif [ "$PKG_MANAGER" = "yarn" ]; then
    yarn install
else
    npm install
fi

# Install server dependencies
cd server
if [ "$PKG_MANAGER" = "pnpm" ]; then
    pnpm install
elif [ "$PKG_MANAGER" = "yarn" ]; then
    yarn install
else
    npm install
fi

# Install client dependencies
cd ../client
if [ "$PKG_MANAGER" = "pnpm" ]; then
    pnpm install
elif [ "$PKG_MANAGER" = "yarn" ]; then
    yarn install
else
    npm install
fi

cd ..

echo ""
echo "🗄️  Setting up database..."

# Generate Prisma client and run migrations
cd server
npx prisma generate

# If using Supabase (DATABASE_URL pointing to supabase), run deploy; otherwise run migrate dev
if echo "$DATABASE_URL" | grep -q "supabase.co" 2>/dev/null; then
    echo "Detected Supabase in DATABASE_URL — running 'prisma migrate deploy'"
    npx prisma migrate deploy
else
    npx prisma migrate dev --name init
fi

# Seed database
npx prisma db seed

cd ..

echo ""
echo "✅ Installation complete!"
echo ""
echo "🚀 To start ComicVault:"
echo "   npm run dev"
echo ""
echo "📖 The app will be available at:"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:3001"
echo ""
echo "📚 Upload some CBR or CBZ files to get started!"
