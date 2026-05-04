# Calls blur() + quantize() + sobel_edge_overlay()

from core.primitives import box_blur,gaussian_blur, quantize, sobel_edge_detection , convolve
from core.math_utils import clamp   
from typing import List, Tuple

ImageMatrix = List[List[Tuple[int, int, int]]]

def cartoon(image, blur_kernel_size=5, quantize_levels=8):
    """
    Applies a cartoon effect to the image by combining blurring, color quantization, and edge detection.
    Steps:
    1. Blur -> Quantize -> Detect edges and overlay them on the quantized image.
    """
    
    blurred_image = box_blur(image, blur_kernel_size)
    quantized_image = quantize(blurred_image, quantize_levels)
    edges = sobel_edge_detection(blurred_image)
    
    cartoon_image = []
    for i in range(len(image)):
        cartoon_row = []
        for j in range(len(image[0])):
            edge_pixel = edges[i][j]
            if edge_pixel != (0, 0, 0):  # If there's an edge, make it black
                cartoon_row.append((0, 0, 0))
            else:
                cartoon_row.append(quantized_image[i][j])
        cartoon_image.append(cartoon_row)
    
    return cartoon_image



# tseting another technique


"""
Cartoon / Comic Filter
----------------------
Heavy Blur -> Color Quantization: Flattens colors into distinct bands like a coloring book.
-> Edge Detection: Finds boundaries (Sobel) and overlays them as stark black lines.
"""

def apply(image: ImageMatrix) -> ImageMatrix:
    height, width = len(image), len(image[0])
    
    # Smooth to remove high-frequency noise/textures
    blurred = gaussian_blur(image, kernel_size=5)
    
    flat_colors = quantize(blurred, levels=6)
    edges = sobel_edge_detection(image)
    final_image = [[(0,0,0) for _ in range(width)] for _ in range(height)]
    edge_threshold = 50 
    
    for y in range(height):
        for x in range(width):
            edge_val = edges[y][x][0] # Grayscale, so R=G=B
            if edge_val > edge_threshold:
                final_image[y][x] = (0, 0, 0)
            else:
                final_image[y][x] = flat_colors[y][x]
                
    return final_image