@echo off
echo 🚀 HCP CRM Setup Script
echo =========================
echo.

REM Check prerequisites
echo 📋 Checking prerequisites...

REM Check Python 3.11+
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python 3 is not installed. Please install Python 3.11 or higher.
    exit /b 1
)

for /f "tokens=2" %%i in ('python --version 2^>^&1') do set PYTHON_VERSION=%%i
set PYTHON_VERSION=%PYTHON_VERSION:~7%
for /f "tokens=1,2 delims=." %%a in ("%PYTHON_VERSION%") do (
    set MAJOR=%%a
    set MINOR=%%b
)

if %MAJOR% lss 3 (
    echo ❌ Python %PYTHON_VERSION% is installed, but Python 3.11 or higher is required.
    exit /b 1
)
if %MAJOR% equ 3 if %MINOR% lss 11 (
    echo ❌ Python %PYTHON_VERSION% is installed, but Python 3.11 or higher is required.
    exit /b 1
)

echo ✅ Python %PYTHON_VERSION% found

REM Check Node.js 18+
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18 or higher.
    exit /b 1
)

for /f "tokens=1 delims=v" %%i in ('node --version') do set NODE_VERSION=%%i
for /f "tokens=1 delims=." %%a in ("%NODE_VERSION%") do set NODE_MAJOR=%%a

if %NODE_MAJOR% lss 18 (
    echo ❌ Node.js v%NODE_VERSION% is installed, but Node.js 18 or higher is required.
    exit /b 1
)

echo ✅ Node.js %NODE_VERSION% found

REM Check PostgreSQL
psql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PostgreSQL is not installed. Please install PostgreSQL.
    exit /b 1
)

echo ✅ PostgreSQL found

echo 🎉 All prerequisites met!
echo.

REM Backend setup
echo 🔧 Setting up backend...
cd backend

echo 📦 Creating Python virtual environment...
python -m venv venv

echo 🔄 Activating virtual environment...
call venv\Scripts\activate.bat

echo 📥 Installing Python dependencies...
pip install -r requirements.txt

echo ⚙️  Setting up environment file...
if not exist .env (
    copy .env.example .env
    echo 📝 Copied .env.example to .env
    echo ⚠️  IMPORTANT: Please add your GROQ_API_KEY to the .env file
) else (
    echo ℹ️  .env file already exists, skipping copy
)

echo ✅ Backend setup complete!
echo.

REM Database setup
echo 🗄️  Setting up database...

echo 📊 Creating PostgreSQL database 'hcp_crm'...
createdb hcp_crm 2>nul && echo ✅ Database created || echo ℹ️  Database already exists

echo 🌱 Seeding database with demo data...
python seed.py

echo ✅ Database setup complete!
echo.

REM Frontend setup
echo 🎨 Setting up frontend...
cd ..\frontend

echo 📦 Installing Node.js dependencies...
npm install

echo ✅ Frontend setup complete!
echo.

REM Success message
echo 🎊 Setup complete! Your HCP CRM is ready to run.
echo.
echo 📋 To start the application:
echo.
echo Backend:  cd backend && venv\Scripts\activate.bat && uvicorn app.main:app --reload --port 8000
echo Frontend: cd frontend && npm start
echo.
echo 🌐 URLs:
echo API Docs: http://localhost:8000/docs
echo App URL:  http://localhost:3000
echo.
echo Happy coding! 🏥💊🤖
pause