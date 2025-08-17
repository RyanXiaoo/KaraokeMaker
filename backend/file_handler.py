"""
File Handler Module
Manages file uploads, downloads, and cleanup operations for the KaraokeMaker application.
"""

import os
import shutil
import logging
from typing import Optional, Tuple
from werkzeug.datastructures import FileStorage

logger = logging.getLogger(__name__)

class FileHandler:
    """Handles file operations for uploaded and processed audio files."""
    
    def __init__(self, upload_folder: str, processed_folder: str):
        """
        Initialize the file handler.
        
        Args:
            upload_folder: Directory for uploaded files
            processed_folder: Directory for processed files
        """
        self.upload_folder = os.path.abspath(upload_folder)
        self.processed_folder = os.path.abspath(processed_folder)
        
        # Create directories if they don't exist
        os.makedirs(self.upload_folder, exist_ok=True)
        os.makedirs(self.processed_folder, exist_ok=True)
        
        logger.info(f"FileHandler initialized - Upload: {self.upload_folder}, Processed: {self.processed_folder}")
    
    def save_upload(self, file: FileStorage, task_id: str, filename: str) -> str:
        """
        Save uploaded file to the upload directory.
        
        Args:
            file: Uploaded file object
            task_id: Unique task identifier
            filename: Secure filename
            
        Returns:
            Full path to saved file
        """
        try:
            # Create task-specific subdirectory
            task_dir = os.path.join(self.upload_folder, task_id)
            os.makedirs(task_dir, exist_ok=True)
            
            # Save file with original extension
            file_extension = os.path.splitext(filename)[1]
            file_path = os.path.join(task_dir, f"original{file_extension}")
            
            file.save(file_path)
            
            logger.info(f"File saved: {file_path}")
            return file_path
            
        except Exception as e:
            logger.error(f"Error saving upload: {str(e)}")
            raise Exception(f"Failed to save uploaded file: {str(e)}")
    
    def get_upload_path(self, task_id: str) -> str:
        """
        Get the path to uploaded file for a task.
        
        Args:
            task_id: Task identifier
            
        Returns:
            Path to uploaded file
        """
        task_dir = os.path.join(self.upload_folder, task_id)
        
        # Find the original file (could have different extensions)
        for file in os.listdir(task_dir):
            if file.startswith('original'):
                return os.path.join(task_dir, file)
        
        raise FileNotFoundError(f"Original file not found for task {task_id}")
    
    def create_processed_paths(self, task_id: str) -> Tuple[str, str]:
        """
        Create paths for processed output files.
        
        Args:
            task_id: Task identifier
            
        Returns:
            Tuple of (instrumental_path, vocals_path)
        """
        task_dir = os.path.join(self.processed_folder, task_id)
        os.makedirs(task_dir, exist_ok=True)
        
        instrumental_path = os.path.join(task_dir, "instrumental.wav")
        vocals_path = os.path.join(task_dir, "vocals.wav")
        
        return instrumental_path, vocals_path
    
    def get_processed_file_path(self, task_id: str, track_type: str) -> str:
        """
        Get path to a processed file.
        
        Args:
            task_id: Task identifier
            track_type: 'instrumental' or 'vocals'
            
        Returns:
            Path to processed file
        """
        if track_type not in ['instrumental', 'vocals']:
            raise ValueError("track_type must be 'instrumental' or 'vocals'")
        
        file_path = os.path.join(self.processed_folder, task_id, f"{track_type}.wav")
        
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Processed file not found: {file_path}")
        
        return file_path
    
    def cleanup_task_files(self, task_id: str) -> None:
        """
        Clean up all files associated with a task.
        
        Args:
            task_id: Task identifier
        """
        try:
            # Clean up upload directory
            upload_task_dir = os.path.join(self.upload_folder, task_id)
            if os.path.exists(upload_task_dir):
                shutil.rmtree(upload_task_dir)
                logger.info(f"Cleaned up upload directory: {upload_task_dir}")
            
            # Clean up processed directory
            processed_task_dir = os.path.join(self.processed_folder, task_id)
            if os.path.exists(processed_task_dir):
                shutil.rmtree(processed_task_dir)
                logger.info(f"Cleaned up processed directory: {processed_task_dir}")
            
        except Exception as e:
            logger.error(f"Error during cleanup for task {task_id}: {str(e)}")
            raise Exception(f"Cleanup failed: {str(e)}")
    
    def get_file_size(self, file_path: str) -> int:
        """
        Get file size in bytes.
        
        Args:
            file_path: Path to file
            
        Returns:
            File size in bytes
        """
        try:
            return os.path.getsize(file_path)
        except OSError:
            return 0
    
    def file_exists(self, file_path: str) -> bool:
        """
        Check if file exists.
        
        Args:
            file_path: Path to file
            
        Returns:
            True if file exists, False otherwise
        """
        return os.path.isfile(file_path)
    
    def list_task_files(self, task_id: str) -> dict:
        """
        List all files associated with a task.
        
        Args:
            task_id: Task identifier
            
        Returns:
            Dictionary with file information
        """
        result = {
            'task_id': task_id,
            'upload_files': [],
            'processed_files': []
        }
        
        # Check upload directory
        upload_dir = os.path.join(self.upload_folder, task_id)
        if os.path.exists(upload_dir):
            for file in os.listdir(upload_dir):
                file_path = os.path.join(upload_dir, file)
                result['upload_files'].append({
                    'filename': file,
                    'path': file_path,
                    'size': self.get_file_size(file_path)
                })
        
        # Check processed directory
        processed_dir = os.path.join(self.processed_folder, task_id)
        if os.path.exists(processed_dir):
            for file in os.listdir(processed_dir):
                file_path = os.path.join(processed_dir, file)
                result['processed_files'].append({
                    'filename': file,
                    'path': file_path,
                    'size': self.get_file_size(file_path)
                })
        
        return result
    
    def cleanup_old_files(self, max_age_hours: int = 24) -> int:
        """
        Clean up files older than specified age.
        
        Args:
            max_age_hours: Maximum age in hours
            
        Returns:
            Number of directories cleaned up
        """
        import time
        
        cleaned_count = 0
        current_time = time.time()
        max_age_seconds = max_age_hours * 3600
        
        # Clean upload directories
        for task_dir in os.listdir(self.upload_folder):
            dir_path = os.path.join(self.upload_folder, task_dir)
            if os.path.isdir(dir_path):
                dir_age = current_time - os.path.getctime(dir_path)
                if dir_age > max_age_seconds:
                    try:
                        shutil.rmtree(dir_path)
                        cleaned_count += 1
                        logger.info(f"Cleaned up old upload directory: {dir_path}")
                    except Exception as e:
                        logger.error(f"Error cleaning up {dir_path}: {str(e)}")
        
        # Clean processed directories
        for task_dir in os.listdir(self.processed_folder):
            dir_path = os.path.join(self.processed_folder, task_dir)
            if os.path.isdir(dir_path):
                dir_age = current_time - os.path.getctime(dir_path)
                if dir_age > max_age_seconds:
                    try:
                        shutil.rmtree(dir_path)
                        cleaned_count += 1
                        logger.info(f"Cleaned up old processed directory: {dir_path}")
                    except Exception as e:
                        logger.error(f"Error cleaning up {dir_path}: {str(e)}")
        
        logger.info(f"Cleanup completed. Removed {cleaned_count} old directories.")
        return cleaned_count 