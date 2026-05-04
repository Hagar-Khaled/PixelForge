"""
Image I/O Handler
-----------------
Handles the translation between Web Data (Base64) <-> PIL (Files) <-> Pure Python Data Structures.
PIL is STRICTLY used only for file decoding/encoding and resizing. NO image processing is done here.
"""

import base64
import io
from PIL import Image
from typing import List, Tuple

ImageMatrix = List[List[Tuple[int, int, int]]]

def base64_to_matrix(image_b64: str, max_width: int = 600) -> ImageMatrix:
    image_data = base64.b64decode(image_b64)
    image = Image.open(io.BytesIO(image_data)).convert('RGB')
    # Resize (maintaining aspect ratio)
    if image.width > max_width:
        ratio = max_width / image.width
        new_height = int(image.height * ratio)
        image = image.resize((max_width, new_height), Image.Resampling.LANCZOS)
    
    matrix = []
    width,height = image.size
    for y in range(height):
        row = []
        for x in range(width):
            row.append(image.getpixel((x, y)))
        matrix.append(row)
    return matrix

def matrix_to_base64(image_matrix: ImageMatrix) -> str:
    height = len(image_matrix)
    width = len(image_matrix[0]) if height > 0 else 0
    image = Image.new('RGB', (width, height))
    for y in range(height):
        for x in range(width):
            image.putpixel((x, y), image_matrix[y][x])
    buffered = io.BytesIO()
    image.save(buffered, format="JPEG") #to reduce base64 payload sent to the frontend
    return base64.b64encode(buffered.getvalue()).decode('utf-8')