"""
Core Primitive Algorithms
-------------------------
Low-level image processing algorithms. These operate directly on the ImageMatrix data structure.
All algorithms are implemented from scratch using pure Python (no NumPy/OpenCV).
"""
from typing import List, Tuple
from .math_utils import clamp

ImageMatrix = List[List[Tuple[int, int, int]]]