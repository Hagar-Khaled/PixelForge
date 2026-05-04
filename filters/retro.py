"""
Retro / Vintage Filter
----------------------
Simulates old film photography
Calls grayscale() + sepia_matrix() + vignette()(darkened corners) 
calculated using Euclidean distance.
"""

import math
from typing import List, Tuple

from core.primitives import grayscale
from core.math_utils import clamp

ImageMatrix = List[List[Tuple[int, int, int]]]

def apply(image: ImageMatrix) -> ImageMatrix:
    height, width = len(image), len(image[0])
    gray_img = grayscale(image)
    
    cx, cy = width / 2, height / 2
    max_dist = math.sqrt(cx**2 + cy**2) 
    
    new_image = []
    for y in range(height):
        row = []
        for x in range(width):
            r, g, b = gray_img[y][x]
            
            # 1. Sepia Tone Matrix Multiplication
            # Standard mathematical formula for sepia tinting
            sepia_r = clamp(int(r * 0.393 + g * 0.769 + b * 0.189))
            sepia_g = clamp(int(r * 0.349 + g * 0.686 + b * 0.168))
            sepia_b = clamp(int(r * 0.272 + g * 0.534 + b * 0.131))
            
            # 2. Vignette Effect
            dist = math.sqrt((x - cx)**2 + (y - cy)**2)
            # Normalize distance (0.0 at center, 1.0 at corners)
            normalized_dist = dist / max_dist
        
            # Darken factor: 1.0 (no darkening) down to 0.3 (heavy darkening)
            darken_factor = 1.0 - (normalized_dist * 0.7)
            
            final_r = clamp(int(sepia_r * darken_factor))
            final_g = clamp(int(sepia_g * darken_factor))
            final_b = clamp(int(sepia_b * darken_factor))
            
            row.append((final_r, final_g, final_b))
        new_image.append(row)
        
    return new_image