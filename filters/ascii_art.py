"""
ASCII Art Filter
----------------
Converts an image into a grid of ASCII characters based on pixel brightness.
Dense characters (like '@') represent dark pixels, sparse characters (like '.') represent light pixels.
"""

from typing import List, Tuple
from core.primitives import grayscale

ImageMatrix = List[List[Tuple[int, int, int]]]

# Characters ordered from darkest to lightest
ASCII_CHARS = "@%#*+=-:. "

def apply(image: ImageMatrix, new_width: int = 100) -> str:
    
    gray_img = grayscale(image)
    height, width = len(gray_img), len(gray_img[0])
    
    # Calculate aspect ratio to prevent ASCII stretching
    # Characters are usually twice as tall as they are wide
    aspect_ratio = height / width
    new_height = int(aspect_ratio * new_width * 0.5) 
    
    ascii_str = ""

    for y in range(new_height):
        # Map the new ASCII height to the actual image height
        y_ratio = y / new_height
        img_y = int(y_ratio * height)
        
        for x in range(new_width):
            x_ratio = x / new_width
            img_x = int(x_ratio * width)
            
            brightness = gray_img[img_y][img_x][0]
            
            # Map brightness to ASCII character index
            # 255 (white) -> index 0 ('@' is actually darkest, so we invert)
            char_index = int((brightness / 255) * (len(ASCII_CHARS) - 1))
            char = ASCII_CHARS[len(ASCII_CHARS) - 1 - char_index]
            ascii_str += char
            
        ascii_str += "\n"
        
    return ascii_str