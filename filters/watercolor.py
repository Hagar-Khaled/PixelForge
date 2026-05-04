"""
Advanced Watercolor Filter
--------------------------
Simulates real watercolor paint through a 4-step pipeline:
1. Color Quantization: Groups similar colors into soft "blobs".
2. Gaussian Blur: Bleeds the colors together slightly.
3. Edge Darkening: Uses edge detection to find boundaries and darkens them 
   (simulating how watercolor paint pools and gets darker at the edges of a stroke).
4. Paper Texture: Adds subtle random noise to simulate the grain of watercolor paper.
"""

import random
from typing import List, Tuple
from core.primitives import gaussian_blur, quantize, sobel_edge_detection
from core.math_utils import clamp

ImageMatrix = List[List[Tuple[int, int, int]]]

def apply(image: ImageMatrix) -> ImageMatrix:
    height, width = len(image), len(image[0])
    blobs = quantize(image, levels=8)   # (Level 8 gives soft blobs without being too harsh)
    bled_colors = gaussian_blur(blobs, kernel_size=5)
    edges = sobel_edge_detection(image)# Edge Darkening (Paint Pooling)
    
    final_image = [[(0,0,0) for _ in range(width)] for _ in range(height)]
    
    for y in range(height):
        for x in range(width):
            r, g, b = bled_colors[y][x]
            edge_val = edges[y][x][0] # 0 to 255
            
            if edge_val > 30:
                # Calculate a darkening factor (e.g., reduce color by up to 25% on strong edges)
                dark_factor = 1.0 - (edge_val / 255) * 0.25 
                r = int(r * dark_factor)
                g = int(g * dark_factor)
                b = int(b * dark_factor)
            
            # Paper Texture (Grain): a tiny random offset to every channel to simulate paper fibers
            grain_amount = 12 # Strength of the texture
            noise = random.randint(-grain_amount, grain_amount)
            
            final_image[y][x] = (
                clamp(r + noise),
                clamp(g + noise),
                clamp(b + noise)
            )
            
    return final_image