# Cricket Pose Estimation - Backend

The robust backend engine for the Cricket Pose Estimation platform. It handles video processing, runs AI models for skeletal detection, and integrates with LLMs for biomechanical reporting.

## ⚙️ Core Features
- **Video Processing**: Uses OpenCV and ffmpeg-compatible codecs for web-ready video generation.
- **AI Analysis**: Runs YOLOv8-Pose for real-time skeletal tracking.
- **Biomechanical Logic**: Calculates elbow and knee extension angles frame-by-frame.
- **LLM Integration**: Connects with Groq API (Llama3) to generate professional coaching insights.
- **Database**: MongoDB storage for analysis metadata and status tracking.

## 🔄 Analysis Pipeline

```mermaid
sequenceDiagram
    participant Client
    participant Server
    participant Python
    participant Database
    participant GroqAPI

    Client->>Server: Upload Video
    Server->>Database: Create Record (Pending)
    Server->>Python: Spawn Analysis Script
    Python->>Python: YOLOv8 Pose Detection
    Python->>Python: Calculate Angles
    Python->>Server: Return CSV Data
    Server->>GroqAPI: Send Biomechanics Data
    GroqAPI->>Server: Return AI Report
    Server->>Database: Update Record (Completed)
    Server-->>Client: Analysis Ready
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python 3.8+ (with `ultralytics`, `opencv-python`, `pandas`, `numpy`)
- MongoDB (Local or Atlas)
- Groq API Key

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/ShreyashPatil530/Cricket-Pose-Estimation-Backend.git
   ```
2. Navigate to the directory:
   ```bash
   cd Cricket-Pose-Estimation-Backend
   ```
3. Install Node dependencies:
   ```bash
   npm install
   ```
4. Install Python dependencies:
   ```bash
   pip install ultralytics opencv-python pandas numpy
   ```

### Configuration
Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
```

### Running the Server
Start the backend server:
```bash
node src/server.js
```
The server will run on `http://localhost:5000`.

## 📂 Project Structure
```
src/
├── controllers/   # Logic for handling uploads and analysis
├── models/        # Mongoose schemas (Analysis)
├── routes/        # API endpoints
└── utils/         # Helper functions (Groq Client)
scripts/
└── pose_analysis.py # Core Python computer vision script
```
