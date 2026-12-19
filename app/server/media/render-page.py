"""Render one page from the trusted, read-only course release."""
import sys
from pathlib import Path

import pypdfium2 as pdfium

source = Path.cwd() / "content" / "media" / (sys.argv[1] + ".pdf")
if source.resolve(strict=True) != source:
    raise ValueError("Unexpected media symlink")
with pdfium.PdfDocument(str(source)) as document:
    page = document[int(sys.argv[2]) - 1]
    width, height = page.get_size()
    bitmap = page.render(scale=min(1400 / width, 2300 / height))
    bitmap.to_pil().convert("RGB").save(sys.stdout.buffer, format="JPEG", quality=82)
