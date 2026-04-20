# Result Analysis Software

A full-stack data analysis platform with AI-powered insights, predictive analytics, and interactive visualizations.

## Features

1. **Universal File Upload** - CSV, Excel, JSON with drag-and-drop
2. **Automatic Data Summary** - Rows, columns, missing values, statistics
3. **AI-Based Insights** - Trends, anomalies, and pattern detection
4. **Smart Data Cleaning** - Missing values, duplicates, format suggestions
5. **Dynamic Visualizations** - Auto-generated bar, line, pie charts
6. **Correlation Analysis** - Heatmap visualization of variable relationships
7. **Predictive Analytics** - Linear regression with feature importance
8. **Outlier Detection** - IQR and Z-Score methods
9. **Multi-Dataset Management** - Upload and manage multiple datasets
10. **Interactive Dashboard** - Filter, sort, and explore data
11. **Real-Time Processing Status** - Upload and analysis progress indicators
12. **AI Recommendations** - Data-driven improvement suggestions
13. **Data Preview** - View first rows before processing
14. **File Validation** - Size, format, and structure validation
15. **Export Reports** - PDF and CSV export
16. **Historical Data Tracking** - Past uploads and analysis results
17. **Custom Query Analysis** - Pandas-style query filtering
18. **Error Handling** - Clear error messages throughout
19. **Drag-and-Drop Upload** - Intuitive file upload interface
20. **Scalable Processing** - Handles large datasets via Python ML service

## Tech Stack

- **Frontend**: React 18, Tailwind CSS, Recharts, Framer Motion
- **Backend**: Node.js, Express, Mongoose
- **Database**: MongoDB Atlas
- **ML Service**: Python, Flask, scikit-learn, pandas, scipy

## Setup & Run in VS Code

### Prerequisites
- Node.js 18+ (https://nodejs.org)
- Python 3.9+ (https://python.org)
- MongoDB Atlas account (https://mongodb.com/atlas)

### Step 1: MongoDB Atlas Setup
1. Go to https://mongodb.com/atlas and create a free cluster
2. Create a database user (username + password)
3. Add your IP to the Network Access whitelist (or 0.0.0.0/0 for dev)
4. Click "Connect" → "Connect your application" → Copy the connection string

### Step 2: Configure Environment
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and paste your MongoDB connection string:
```
MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/result-analysis?retryWrites=true&w=majority
JWT_SECRET=any-secret-string-here
```

### Step 3: Start the ML Service (Terminal 1)
```bash
cd ml-service
pip install -r requirements.txt
python app.py
```
Runs on http://localhost:5001

### Step 4: Start the Backend (Terminal 2)
```bash
cd server
npm install
npm run dev
```
Runs on http://localhost:5000

### Step 5: Start the Frontend (Terminal 3)
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173

### VS Code Tips
- Open 3 terminals using the `+` button in the terminal panel
- Install "Thunder Client" extension to test API endpoints
- Install "Tailwind CSS IntelliSense" for CSS autocompletion
