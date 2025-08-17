# KaraokeMaker 🎤

A web application that uses AI to remove vocals from music files, creating high-quality karaoke tracks.

## Features

- **AI-Powered Vocal Removal**: Uses Ultimate Vocal Remover (UVR) for state-of-the-art vocal separation
- **High-Quality Output**: Professional-grade audio processing with configurable quality settings
- **Multiple Audio Formats**: Supports MP3, WAV, FLAC, M4A, AAC, and OGG files
- **RESTful API**: Clean API endpoints for upload, processing, and download
- **Real-time Processing**: Synchronous processing with immediate feedback

## Technology Stack

- **Backend**: Python Flask API with Ultimate Vocal Remover (UVR)
- **Audio Processing**: `audio-separator` library with AI models
- **File Handling**: Secure upload/download with automatic cleanup

## Setup Instructions

### Prerequisites

**For all systems:**
- Python 3.11+
- Git

**Platform-specific package managers:**
- **Mac**: Homebrew
- **Linux**: apt/yum/dnf (depending on distribution)
- **Windows**: Consider using WSL2 or Docker

### Quick Setup (Most Users)

1. **Clone and navigate to the project**:
   ```bash
   cd /path/to/your/KaraokeMaker/backend
   ```

2. **Create virtual environment**:
   ```bash
   python3.11 -m venv venv_uvr
   source venv_uvr/bin/activate  # On Windows: venv_uvr\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. **If step 3 succeeds, skip to [Running the Application](#running-the-application)**

### 🍎 Mac Users (Apple Silicon M1/M2/M3) - Special Setup Required

⚠️ **If you're on Apple Silicon Mac and the quick setup failed**, you need these extra steps due to `samplerate` library architecture issues:

#### Prerequisites for Mac
```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install pyenv for Python management
brew install pyenv

# Install Python 3.11
pyenv install 3.11.11
pyenv local 3.11.11
```

#### Fix samplerate Library (Apple Silicon Only)

1. **Ensure ARM Homebrew dependencies**:
   ```bash
   # Verify Homebrew location (should be /opt/homebrew/bin/brew)
   which brew
   
   # Install build dependencies
   brew install cmake pkg-config libsamplerate
   ```

2. **Activate virtual environment**:
   ```bash
   python -m venv venv_uvr
   source venv_uvr/bin/activate
   ```

3. **Clean existing samplerate**:
   ```bash
   pip uninstall -y samplerate
   pip cache remove samplerate
   ```

4. **Set build environment variables**:
   ```bash
   export CMAKE_PREFIX_PATH="/opt/homebrew"
   export PKG_CONFIG_PATH="/opt/homebrew/lib/pkgconfig:/opt/homebrew/share/pkgconfig"
   export LDFLAGS="-L/opt/homebrew/lib"
   export CPPFLAGS="-I/opt/homebrew/include"
   export CMAKE_ARGS="-DCMAKE_POLICY_VERSION_MINIMUM=3.5 -DCMAKE_OSX_ARCHITECTURES=arm64"
   ```

5. **Build from source**:
   ```bash
   pip install -U pip wheel setuptools pybind11
   pip install --no-binary :all: samplerate
   ```

6. **Verify installation**:
   ```bash
   python -c "import platform, samplerate; print('arch:', platform.machine()); print('samplerate works!')"
   ```
   Expected: `arch: arm64` and no errors

7. **Install remaining dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

### Running the Application

1. **Start the backend server**:
   ```bash
   source venv_uvr/bin/activate
   python app.py
   ```

2. **Verify the server is running**:
   ```bash
   curl -X GET http://localhost:5001/api/health
   ```

   Expected response:
   ```json
   {
     "message": "KaraokeMaker UVR API is running",
     "python_version": "3.11+",
     "status": "healthy",
     "technology": "Ultimate Vocal Remover (UVR)"
   }
   ```

## API Endpoints

### Health Check
```
GET /api/health
```

### Upload and Process Audio
```
POST /api/upload
Content-Type: multipart/form-data

Form Data:
- file: Audio file (MP3, WAV, FLAC, M4A, AAC, OGG)
- quality: "fast", "balanced", or "high" (optional, defaults to "balanced")
```

### Download Processed Audio
```
GET /api/download/{task_id}/instrumental
GET /api/download/{task_id}/vocals
```

### Get Available Models
```
GET /api/models
```

### Clean Up Files
```
DELETE /api/cleanup/{task_id}
```

## Testing with Postman

1. **Health Check**: `GET http://localhost:5001/api/health`

2. **Upload File**:
   - Method: `POST`
   - URL: `http://localhost:5001/api/upload`
   - Body Type: `form-data`
   - Form Data:
     - Key: `file` (Type: File) → Select your audio file
     - Key: `quality` (Type: Text) → Value: `high`

3. **Download Results**:
   - Instrumental: `GET http://localhost:5001/api/download/{task_id}/instrumental`
   - Vocals: `GET http://localhost:5001/api/download/{task_id}/vocals`

## Troubleshooting

### Common Issues

1. **Port already in use**: Kill any existing processes on port 5001
   ```bash
   lsof -ti:5001 | xargs kill -9
   ```

2. **samplerate import errors**: Follow the samplerate fixing steps above

3. **Permission errors**: Ensure your user has write permissions to the project directory

4. **Memory issues**: UVR requires significant RAM. Close other applications if processing fails.

### File Locations

- **Uploads**: `/Users/ryanxiao/Documents/VS Code Projects/KaraokeMaker/uploads`
- **Processed**: `/Users/ryanxiao/Documents/VS Code Projects/KaraokeMaker/processed`
- **Logs**: Console output shows processing status and any errors

## Project Structure

```
KaraokeMaker/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── uvr_processor.py       # UVR AI processing logic
│   ├── file_handler.py        # File upload/download management
│   ├── requirements.txt       # Python dependencies
│   ├── venv_uvr/             # Virtual environment
│   └── .python-version       # Python version specification
├── uploads/                   # Temporary upload storage
├── processed/                # Processed audio output
└── README.md                 # This file
```

## Dependencies

- **Flask**: Web framework
- **audio-separator**: Ultimate Vocal Remover library
- **torch**: PyTorch for AI models
- **librosa**: Audio processing
- **pydub**: Audio manipulation
- **scipy**: Scientific computing
- **numpy**: Numerical computing

## License

This project uses Ultimate Vocal Remover technology. Please respect the licensing terms of the underlying AI models and libraries.

---

**Note**: This application is designed for personal and educational use. Ensure you have the rights to process any audio files you upload. 