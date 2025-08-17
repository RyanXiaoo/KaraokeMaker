"""
Ultimate Vocal Remover (UVR) Audio Processing Module
Uses the latest UVR models for state-of-the-art vocal separation.
"""

import os
import logging
import tempfile
import shutil
from typing import Dict, Any, Tuple
from audio_separator.separator import Separator

logger = logging.getLogger(__name__)

class UVRProcessor:
    """Advanced audio processor using Ultimate Vocal Remover AI models."""
    
    def __init__(self, model_name: str = 'vocals_mel_band_roformer.ckpt'):
        """
        Initialize the UVR processor.
        
        Args:
            model_name: UVR model to use
                - 'vocals_mel_band_roformer.ckpt': Best vocals (SDR 12.6)
                - '1_HP-UVR.pth': Good instrumental (SDR 13.7)
                - 'melband_roformer_big_beta4.ckpt': Alternative vocals (SDR 12.5)
        """
        self.model_name = model_name
        self.separator = None
        self._initialize_separator()
        
    def _initialize_separator(self):
        """Initialize the audio separator."""
        try:
            logger.info(f"Initializing UVR model: {self.model_name}")
            
            # Initialize separator with basic settings
            self.separator = Separator(
                log_level=logging.INFO,
                output_format='WAV',  # High quality output
                normalization_threshold=0.9,
                amplification_threshold=0.0,
                output_dir=tempfile.mkdtemp()  # Temporary output dir
            )
            
            # Load the model
            self.separator.load_model(model_filename=self.model_name)
            logger.info("UVR model loaded successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize UVR: {str(e)}")
            raise Exception(f"UVR initialization failed: {str(e)}")
    
    def get_available_models(self) -> Dict[str, str]:
        """Get list of recommended UVR models with descriptions."""
        return {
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
    
    def process_file(self, input_path: str, output_instrumental: str, 
                    output_vocals: str, quality: str = 'balanced') -> Dict[str, Any]:
        """
        Complete processing pipeline using UVR.
        
        Args:
            input_path: Input audio file path
            output_instrumental: Output path for instrumental track
            output_vocals: Output path for vocal track
            quality: Processing quality setting ('fast', 'balanced', 'high')
            
        Returns:
            Dictionary with processing results and metadata
        """
        try:
            logger.info(f"Starting UVR processing: {quality} quality")
            
            # Adjust model based on quality if needed
            if quality == 'high' and 'roformer' not in self.model_name.lower():
                # Switch to high-quality roformer model for best results
                original_model = self.model_name
                self.model_name = 'vocals_mel_band_roformer.ckpt'
                self._initialize_separator()
                logger.info(f"Switched to high-quality model: {self.model_name}")
            
            # Check input file
            if not os.path.exists(input_path):
                raise Exception(f"Input file not found: {input_path}")
            
            file_size = os.path.getsize(input_path) / (1024 * 1024)  # MB
            logger.info(f"Processing file: {input_path} ({file_size:.1f}MB)")
            
            # Ensure output directories exist
            os.makedirs(os.path.dirname(output_instrumental), exist_ok=True)
            os.makedirs(os.path.dirname(output_vocals), exist_ok=True)
            
            # Process with UVR
            logger.info("Running UVR separation...")
            output_files = self.separator.separate(input_path)
            
            logger.info(f"UVR separation completed. Output files: {output_files}")
            
            # Convert relative paths to absolute paths if needed
            absolute_output_files = []
            for file_path in output_files:
                if os.path.isabs(file_path):
                    absolute_output_files.append(file_path)
                else:
                    # If relative, it's in the separator's output directory
                    abs_path = os.path.join(self.separator.output_dir, file_path)
                    absolute_output_files.append(abs_path)
                    logger.info(f"Converted relative path {file_path} to absolute: {abs_path}")
            
            logger.info(f"Absolute output files: {absolute_output_files}")
            
            # Move files to expected locations
            # UVR typically outputs files with specific naming patterns
            if len(absolute_output_files) >= 2:
                # Determine which file is vocals vs instrumental based on filename
                vocals_file = None
                instrumental_file = None
                
                for file_path in absolute_output_files:
                    filename = os.path.basename(file_path).lower()
                    logger.info(f"Checking file: {filename}")
                    if '(vocals)' in filename or 'vocals' in filename:
                        vocals_file = file_path
                        logger.info(f"Identified as vocals: {file_path}")
                    elif '(other)' in filename or 'other' in filename or 'instrumental' in filename or 'karaoke' in filename or 'music' in filename:
                        instrumental_file = file_path
                        logger.info(f"Identified as instrumental: {file_path}")
                
                # Fallback: assume first is vocals, second is instrumental
                if not vocals_file and not instrumental_file:
                    vocals_file = absolute_output_files[0]
                    instrumental_file = absolute_output_files[1] if len(absolute_output_files) > 1 else absolute_output_files[0]
                elif not vocals_file:
                    vocals_file = [f for f in absolute_output_files if f != instrumental_file][0]
                elif not instrumental_file:
                    instrumental_file = [f for f in absolute_output_files if f != vocals_file][0]
                
                # Move to expected output paths
                logger.info(f"Detected vocals file: {vocals_file}")
                logger.info(f"Detected instrumental file: {instrumental_file}")
                
                if vocals_file and os.path.exists(vocals_file):
                    logger.info(f"Moving vocals from {vocals_file} to {output_vocals}")
                    shutil.copy2(vocals_file, output_vocals)
                    logger.info(f"Vocals saved to: {output_vocals}")
                
                if instrumental_file and os.path.exists(instrumental_file):
                    logger.info(f"Moving instrumental from {instrumental_file} to {output_instrumental}")
                    shutil.copy2(instrumental_file, output_instrumental)
                    logger.info(f"Instrumental saved to: {output_instrumental}")
                
                # Calculate quality metrics
                vocal_size = os.path.getsize(output_vocals) if os.path.exists(output_vocals) else 0
                instrumental_size = os.path.getsize(output_instrumental) if os.path.exists(output_instrumental) else 0
                
                # Estimate duration (rough calculation)
                duration = file_size * 8 / 1.41  # Rough estimate based on file size
                
                result = {
                    'success': True,
                    'duration': duration,
                    'quality': quality,
                    'model_used': self.model_name,
                    'technology': 'Ultimate Vocal Remover (UVR)',
                    'sdr_score': self._get_model_sdr(),
                    'instrumental_path': output_instrumental,
                    'vocals_path': output_vocals,
                    'file_sizes': {
                        'instrumental': instrumental_size,
                        'vocals': vocal_size
                    }
                }
                
                logger.info(f"UVR processing completed successfully: {result}")
                return result
                
            else:
                raise Exception("UVR did not produce expected output files")
                
        except Exception as e:
            logger.error(f"UVR processing failed: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'model_used': self.model_name,
                'technology': 'Ultimate Vocal Remover (UVR)'
            }
    
    def _get_model_sdr(self) -> float:
        """Get the SDR score for the current model."""
        sdr_scores = {
            'vocals_mel_band_roformer.ckpt': 12.6,
            'melband_roformer_big_beta4.ckpt': 12.5,
            'mel_band_roformer_kim_ft_unwa.ckpt': 12.4,
            '1_HP-UVR.pth': 13.7,
            '2_HP-UVR.pth': 13.5,
            '9_HP2-UVR.pth': 13.7,
            '6_HP-Karaoke-UVR.pth': 13.0,
            '3_HP-Vocal-UVR.pth': 8.2
        }
        return sdr_scores.get(self.model_name, 10.0) 