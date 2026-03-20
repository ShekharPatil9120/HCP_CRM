#!/bin/bash

echo "🚀 HCP CRM Setup Script"
echo "========================"

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Python 3.11+
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.11 or higher."
    exit 1
fi

PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
REQUIRED_VERSION="3.11"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$PYTHON_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "❌ Python $PYTHON_VERSION is installed, but Python $REQUIRED_VERSION or higher is required."
    exit 1
fi

echo "✅ Python $PYTHON_VERSION found"

# Check Node.js 18+
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js v$NODE_VERSION is installed, but Node.js 18 or higher is required."
    exit 1
fi

echo "✅ Node.js $(node -v) found"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL."
    exit 1
fi

echo "✅ PostgreSQL found"

echo "🎉 All prerequisites met!"
echo ""

# Backend setup
echo "🔧 Setting up backend..."
cd backend

echo "📦 Creating Python virtual environment..."
python3 -m venv venv

echo "🔄 Activating virtual environment..."
source venv/bin/activate

echo "📥 Installing Python dependencies..."
pip install -r requirements.txt

echo "⚙️  Setting up environment file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 Copied .env.example to .env"
    echo "⚠️  IMPORTANT: Please add your GROQ_API_KEY to the .env file"
else
    echo "ℹ️  .env file already exists, skipping copy"
fi

echo "✅ Backend setup complete!"
echo ""

# Database setup
echo "🗄️  Setting up database..."

echo "📊 Creating PostgreSQL database 'hcp_crm'..."
createdb hcp_crm 2>/dev/null && echo "✅ Database created" || echo "ℹ️  Database already exists"

echo "🌱 Seeding database with demo data..."
python seed.py

echo "✅ Database setup complete!"
echo ""

# Frontend setup
echo "🎨 Setting up frontend..."
cd ../frontend

echo "📦 Installing Node.js dependencies..."
npm install

echo "✅ Frontend setup complete!"
echo ""

# Success message
echo "🎊 Setup complete! Your HCP CRM is ready to run."
echo ""
echo "📋 To start the application:"
echo ""
echo "Backend:  cd backend && source venv/bin/activate && uvicorn app.main:app --reload --port 8000"
echo "Frontend: cd frontend && npm start"
echo ""
echo "🌐 URLs:"
echo "API Docs: http://localhost:8000/docs"
echo "App URL:  http://localhost:3000"
echo ""
echo "Happy coding! 🏥💊🤖"