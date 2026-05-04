"""
Pop Art / Posterize Filter
---------------------------
Mimics Andy Warhol style art by drastically reducing the color palette 
(Quantization) and forcing colors to vibrant, extreme values.
"""

from typing import List, Tuple
from core.primitives import quantize

ImageMatrix = List[List[Tuple[int, int, int]]]

def apply(image: ImageMatrix) -> ImageMatrix:
    # By reducing to only 4 color levels per channel, 
    # we get harsh, blocky colors typical of 1960s pop art techniques.
    return quantize(image, levels=4)