"""
Core Primitive Algorithms
-------------------------
Low-level image processing algorithms. These operate directly on the ImageMatrix data structure.
All algorithms are implemented from scratch using pure Python (no NumPy/OpenCV).
"""
from turtle import width
from typing import List, Tuple
from .math_utils import clamp

ImageMatrix = List[List[Tuple[int, int, int]]]

def grayscale(image: ImageMatrix) -> ImageMatrix:
    """
    Converts a color image to grayscale using the luminosity method.
    Formula: Gray = 0.299*R + 0.587*G + 0.114*B
    """
    grey_image = []
    for row in image:
        grey_row = []
        for pixel in row:
            gray_value = int(0.299 * pixel[0] + 0.587 * pixel[1] + 0.114 * pixel[2])
            grey_row.append((gray_value, gray_value, gray_value))
        grey_image.append(grey_row)
    return grey_image

def convolve(image: ImageMatrix, kernel: List[List[float]]) -> ImageMatrix:
    """
    Applies a convolution operation to the image using the provided kernel.
    Handles edge cases by clamping pixel values.
    """
    kernel_size = len(kernel)
    offset = kernel_size // 2
    height = len(image)
    width = len(image[0])
    
    output_image = [[(0, 0, 0) for _ in range(width)] for _ in range(height)]
    
    for i in range(height):
        for j in range(width):
            r_sum, g_sum, b_sum = 0.0, 0.0, 0.0
            for ky in range(kernel_size):
                for kx in range(kernel_size):
                    ni = i + ky - offset
                    nj = j + kx - offset
                    if 0 <= ni < height and 0 <= nj < width:
                        pixel = image[ni][nj]
                        weight = kernel[ky][kx]
                        r_sum += pixel[0] * weight
                        g_sum += pixel[1] * weight
                        b_sum += pixel[2] * weight
            output_image[i][j] = (
                clamp(int(r_sum)),
                clamp(int(g_sum)),
                clamp(int(b_sum))
            )
    
    return output_image

def quantize(image: ImageMatrix, levels: int) -> ImageMatrix:
    """
    Reduces the number of colors in an image (Color Quantization).
    Math: Divides the 0-255 range into 'levels' chunks, 
          then snaps each pixel to the center of its chunk.
    """
    height = len(image)
    width = len(image[0])
    step = 256 // levels
    quantized_image = []
    for row in image:
        quantized_row = []
        for pixel in row:
            r = (pixel[0] // step) * step + step // 2
            g = (pixel[1] // step) * step + step // 2
            b = (pixel[2] // step) * step + step // 2
            quantized_row.append((clamp(r), clamp(g), clamp(b)))
        quantized_image.append(quantized_row)
    return quantized_image


def sobel_edge_detection(image: ImageMatrix) -> ImageMatrix:
    """
    Applies the Sobel operator to detect edges in the image.
    Uses two 3x3 kernels (Gx and Gy) to compute the gradient magnitude.
    """
    Gx = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
    Gy = [[1, 2, 1], [0, 0, 0], [-1, -2, -1]]
    
    height = len(image)
    width = len(image[0])
    
    grey_image = grayscale(image)  # for accurate Edge detection 
    
    #apply convolutions
    gx_image = convolve(grey_image, Gx)
    gy_image = convolve(grey_image, Gy)
    
    edge_image = [[(0, 0, 0) for _ in range(width)] for _ in range(height)]
    
    #gradiant magnitudes
    for i in range(height):
        for j in range(width):
            gx_r = gx_image[i][j][0]
            gy_r = gy_image[i][j][0]
            magnitude = int((gx_r**2 + gy_r**2)**0.5)
            magnitude = clamp(magnitude)
            edge_image[i][j] = (magnitude, magnitude, magnitude)
    
    return edge_image



def box_blur(image: ImageMatrix, kernel_size: int = 5) -> ImageMatrix:
    """
    Applies a Box Blur (Averaging filter). 
    Every pixel in the kernel is weighted equally. Creates a uniform, soft blur.
    """
    # Generate a kernel_size x kernel_size matrix of 1s
    kernel = [[1 for _ in range(kernel_size)] for _ in range(kernel_size)]
    # Normalize the kernel so the image doesn't get brighter/darker
    weight = kernel_size * kernel_size
    normalized_kernel = [[val / weight for val in row] for row in kernel]
    
    return convolve(image, normalized_kernel)

def gaussian_blur(image: ImageMatrix, kernel_size: int = 5) -> ImageMatrix:
    """
    Applies a Gaussian Blur.
    Weights pixels in the center of the kernel higher than edges. 
    Preserves edges better than box blur while removing noise.
    """
    if kernel_size == 5:
        # Standard 5x5 Gaussian approximation kernel
        kernel = [
            [1,  4,  7,  4,  1],
            [4, 16, 26, 16,  4],
            [7, 26, 41, 26,  7],
            [4, 16, 26, 16,  4],
            [1,  4,  7,  4,  1]
        ]
        weight = 273.0
    else:
        # Fallback to box blur if a different size is requested
        return box_blur(image, kernel_size)
        
    normalized_kernel = [[val / weight for val in row] for row in kernel]
    return convolve(image, normalized_kernel)