"""
Black & White Filter
--------------------
Not just a simple grayscale drop. We apply a contrast stretch to make the blacks deeper and the whites brighter, mimicking high-end B&W photography.
Calls primitives.grayscale() + contrast_stretch()
"""

from typing import List, Tuple

from core.primitives import grayscale

ImageMatrix = List[List[Tuple[int, int, int]]]

def apply(image: ImageMatrix) -> ImageMatrix:
    gray_img = grayscale(image)
    # Contrast Stretching
    min_val = 255
    max_val = 0
    for row in gray_img:
        for r, g, b in row:
            if r < min_val: min_val = r
            if r > max_val: max_val = r
            
    # Avoid division by zero if image is entirely one color
    if max_val == min_val:
        return gray_img

    new_image = []
    for row in gray_img:
        new_row = []
        for r, g, b in row:
            # Formula: new_val = ((old_val - min) / (max - min)) * 255
            stretched = int(((r - min_val) / (max_val - min_val)) * 255)
            new_row.append((stretched, stretched, stretched))
        new_image.append(new_row)
        
    return new_image