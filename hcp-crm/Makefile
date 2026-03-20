.PHONY: setup backend frontend seed db install

# Default target
help:
	@echo "HCP CRM Makefile"
	@echo "================"
	@echo ""
	@echo "Available targets:"
	@echo "  setup     - Run the complete setup script"
	@echo "  backend   - Start the backend server on port 8000"
	@echo "  frontend  - Start the frontend development server"
	@echo "  seed      - Seed the database with demo data"
	@echo "  db        - Create the PostgreSQL database"
	@echo "  install   - Install Python and Node.js dependencies"
	@echo ""
	@echo "Usage: make <target>"

# Run the setup script
setup:
	@echo "🚀 Running setup script..."
	@./setup.sh

# Start backend server
backend:
	@echo "🔧 Starting backend server..."
	@cd backend && source venv/bin/activate && uvicorn app.main:app --reload --port 8000

# Start frontend development server
frontend:
	@echo "🎨 Starting frontend development server..."
	@cd frontend && npm start

# Seed database with demo data
seed:
	@echo "🌱 Seeding database with demo data..."
	@cd backend && source venv/bin/activate && python seed.py

# Create PostgreSQL database
db:
	@echo "📊 Creating PostgreSQL database 'hcp_crm'..."
	@createdb hcp_crm 2>/dev/null && echo "✅ Database created" || echo "ℹ️  Database already exists"

# Install dependencies
install:
	@echo "📦 Installing Python dependencies..."
	@cd backend && source venv/bin/activate && pip install -r requirements.txt
	@echo "📦 Installing Node.js dependencies..."
	@cd frontend && npm install
	@echo "✅ All dependencies installed"