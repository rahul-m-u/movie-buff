from io import BytesIO
from pathlib import Path
import datetime
from PIL import Image, ImageOps


class Picture:

    def __init__(
        self,
        filename:str,
        upload_to:Path,
        quality:int | None=None,
        size:tuple[int, int] | None=None
    ):

        self.filename = self.generate_picture(filename)
        self.upload_to = upload_to
        self.quality = quality
        self.size = size


    @staticmethod
    def generate_picture(filename:str) -> str:
        today = datetime.datetime.now()
        string_date = today.strftime("%Y%m%d%H%M%S")
        return f"{filename}_{string_date}"

    def process_image(self, image_bytes) -> str:

        with Image.open(BytesIO(image_bytes)) as image:
            img = ImageOps.exif_transpose(image)

            if self.size is not None:
                img = ImageOps.fit(img, self.size, method=Image.Resampling.LANCZOS)

            if img.mode in ("RGBA", "LA", "P"):
                img = img.convert("RGB")

            self.upload_to.mkdir(parents=True, exist_ok=True)

            filepath = self.upload_to / f"{self.filename}.jpg"

            if self.quality is not None:
                img.save(filepath, "JPEG", quality=85, optimize=True)
            else:
                img.save(filepath, "JPEG")

        return f"{self.filename}.jpg"

    def delete_picture(self, filename) -> None:
        if filename is None:
            return

        filepath = self.upload_to / filename
        if filepath.exists():
            filepath.unlink()


