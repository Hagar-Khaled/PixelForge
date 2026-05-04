"""
Math Utilities for Image Processing
------------------------------------
basic mathematical helper functions for pixel manipulation.
"""

def clamp(value: int, min_val: int = 0, max_val: int = 255) -> int:
    if value < min_val: return min_val
    if value > max_val: return max_val
    return value

def euclidean_distance_color(c1: tuple, c2: tuple) -> float:
    return ((c1[0] - c2[0])**2 + (c1[1] - c2[1])**2 + (c1[2] - c2[2])**2)**0.5