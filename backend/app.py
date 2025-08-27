"""
KaraokeMaker UVR Backend API
Flask application for Ultimate Vocal Remover processing.
"""

import os
import uuid
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.exceptions import RequestEntityTooLarge
import logging

from file_handler import FileHandler
from uvr_processor import UVRProcessor

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create Flask app
app = Flask(__name__)
CORS(app)

# Configuration
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB max file size
app.config['UPLOAD_FOLDER'] = '/Users/ryanxiao/Documents/VS Code Projects/KaraokeMaker/uploads'
app.config['PROCESSED_FOLDER'] = '/Users/ryanxiao/Documents/VS Code Projects/KaraokeMaker/processed'

# Initialize processors
file_handler = FileHandler(app.config['UPLOAD_FOLDER'], app.config['PROCESSED_FOLDER'])

# Initialize UVR processor lazily to avoid startup issues
uvr_processor = None

def get_uvr_processor():
    global uvr_processor
    if uvr_processor is None:
        uvr_processor = UVRProcessor()
    return uvr_processor

def allowed_file(filename):
    """Check if the file extension is allowed."""
    ALLOWED_EXTENSIONS = {'mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg'}
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'message': 'KaraokeMaker UVR API is running',
        'technology': 'Ultimate Vocal Remover (UVR)',
        'python_version': '3.11+'
    })

@app.route('/api/models', methods=['GET'])
def list_models():
    """List available UVR models."""
    try:
        # Return static model list without initializing processor
        models = {
            # Top vocal models
            'vocals_mel_band_roformer.ckpt': 'Best Vocals (SDR 12.6) - MelBand Roformer',
            'melband_roformer_big_beta4.ckpt': 'Great Vocals (SDR 12.5) - Big Beta 4',
            'mel_band_roformer_kim_ft_unwa.ckpt': 'Excellent Vocals (SDR 12.4) - Kim FT',
            
            # Top instrumental models  
            '1_HP-UVR.pth': 'Best Instrumental (SDR 13.7) - HP-UVR',
            '2_HP-UVR.pth': 'Great Instrumental (SDR 13.5) - HP-UVR v2',
            '9_HP2-UVR.pth': 'Excellent Instrumental (SDR 13.7) - HP2-UVR',
            
            # Specialized models
            '6_HP-Karaoke-UVR.pth': 'Karaoke Optimized (SDR 13.0) - HP-Karaoke',
            '3_HP-Vocal-UVR.pth': 'Vocal Focused (SDR 8.2) - HP-Vocal'
        }
        return jsonify({
            'status': 'success',
            'models': models,
            'technology': 'Ultimate Vocal Remover (UVR)',
            'note': 'Models download automatically on first use'
        })
    except Exception as e:
        logger.error(f"Failed to list models: {str(e)}")
        return jsonify({'error': 'Failed to retrieve models'}), 500

@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Upload and process audio file with UVR."""
    try:
        # Check if file is present
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'File type not supported'}), 400
        
        # Use provided task ID or generate new one
        task_id = request.form.get('task_id', str(uuid.uuid4()))
        filename = secure_filename(file.filename)
        
        # Save uploaded file
        file_path = file_handler.save_upload(file, task_id, filename)
        
        # Get processing parameters
        quality = request.form.get('quality', 'balanced')
        model_name = request.form.get('model', 'vocals_mel_band_roformer.ckpt')
        
        # Create output paths
        instrumental_path, vocals_path = file_handler.create_processed_paths(task_id)
        
        # Initialize UVR with specified model if different from default
        if model_name != 'vocals_mel_band_roformer.ckpt':
            global uvr_processor
            uvr_processor = UVRProcessor(model_name=model_name)
        
        # Process with UVR
        logger.info(f"Starting UVR AI processing: {task_id} with model {model_name}")
        
        try:
            uvr_proc = get_uvr_processor()
            result = uvr_proc.process_file(file_path, instrumental_path, vocals_path, quality)
            
            if result['success']:
                logger.info(f"UVR AI processing completed: {task_id}")
                return jsonify({
                    'task_id': task_id,
                    'filename': filename,
                    'status': 'completed',
                    'message': f'Processing completed with {result["technology"]}!',
                    'duration': result['duration'],
                    'model_used': result['model_used'],
                    'technology': result['technology'],
                    'sdr_score': result.get('sdr_score', 'N/A'),
                    'quality_info': f"SDR Score: {result.get('sdr_score', 'N/A')} - Higher is better!"
                }), 200
            else:
                logger.error(f"UVR processing failed: {result['error']}")
                return jsonify({
                    'task_id': task_id,
                    'status': 'failed',
                    'error': result['error']
                }), 500
                
        except Exception as e:
            logger.error(f"UVR processing exception: {str(e)}")
            return jsonify({
                'task_id': task_id,
                'status': 'failed',
                'error': f"UVR processing failed: {str(e)}"
            }), 500
        
    except RequestEntityTooLarge:
        return jsonify({'error': 'File too large. Maximum size is 100MB.'}), 413
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        return jsonify({'error': 'Upload failed. Please try again.'}), 500

@app.route('/api/status/<task_id>', methods=['GET'])
def get_processing_status(task_id):
    """Get the processing status of a task."""
    try:
        # Build file paths without checking existence yet
        processed_dir = os.path.join(app.config['PROCESSED_FOLDER'], task_id)
        instrumental_path = os.path.join(processed_dir, 'instrumental.wav')
        vocals_path = os.path.join(processed_dir, 'vocals.wav')
        
        # Check if processing is completed
        if os.path.exists(instrumental_path) and os.path.exists(vocals_path):
            response = {
                'task_id': task_id,
                'status': 'completed',
                'progress': 100,
                'message': 'UVR processing completed successfully!',
                'technology': 'Ultimate Vocal Remover (UVR)'
            }
        else:
            # Check if upload file exists (indicates processing started)
            try:
                upload_path = file_handler.get_upload_path(task_id)
                if os.path.exists(upload_path):
                    response = {
                        'task_id': task_id,
                        'status': 'processing',
                        'progress': 50,
                        'message': 'AI model is separating vocals and instruments...',
                        'technology': 'Ultimate Vocal Remover (UVR)'
                    }
                else:
                    response = {
                        'task_id': task_id,
                        'status': 'not_found',
                        'progress': 0,
                        'message': 'Task not found'
                    }
            except FileNotFoundError:
                response = {
                    'task_id': task_id,
                    'status': 'not_found',
                    'progress': 0,
                    'message': 'Task not found'
                }
        
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"Status check error: {str(e)}")
        return jsonify({'error': 'Status check failed'}), 500

@app.route('/api/download/<task_id>/<track_type>', methods=['GET'])
def download_file(task_id, track_type):
    """Download processed audio file."""
    try:
        if track_type not in ['instrumental', 'vocals']:
            return jsonify({'error': 'Invalid track type'}), 400
        
        file_path = file_handler.get_processed_file_path(task_id, track_type)
        
        if not os.path.exists(file_path):
            return jsonify({'error': 'File not found'}), 404
        
        filename = f"UVR_{task_id}_{track_type}.wav"
        
        return send_file(
            file_path,
            as_attachment=True,
            download_name=filename,
            mimetype='audio/wav'
        )
        
    except Exception as e:
        logger.error(f"Download error: {str(e)}")
        return jsonify({'error': 'Download failed'}), 500

@app.route('/api/cleanup/<task_id>', methods=['DELETE'])
def cleanup_files(task_id):
    """Clean up uploaded and processed files for a task."""
    try:
        deleted_files = file_handler.cleanup_task_files(task_id)
        return jsonify({
            'status': 'success',
            'message': f'Cleaned up {deleted_files} files',
            'task_id': task_id
        })
    except Exception as e:
        logger.error(f"Cleanup error: {str(e)}")
        return jsonify({'error': 'Cleanup failed'}), 500

@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors."""
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(e):
    """Handle internal server errors."""
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Add multiprocessing support for UVR
    from multiprocessing import freeze_support
    freeze_support()
    
    # Ensure upload and processed directories exist
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    os.makedirs(app.config['PROCESSED_FOLDER'], exist_ok=True)
    
    # Run the development server
    print("🎵 Starting KaraokeMaker UVR API...")
    print("🔥 Using Ultimate Vocal Remover - State-of-the-art AI!")
    print("📊 SDR Scores: 12.6+ (vocals), 13.7+ (instrumental)")
    print("🚀 Ready for high-quality vocal separation!")
    
    app.run(debug=True, host='0.0.0.0', port=5001)  # Different port from Spleeter 