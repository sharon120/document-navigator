import os
import shutil
from pypdf import PdfReader
from pypdf.errors import PdfReadError, PdfStreamError

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def save_pdf(file):
    file_path = os.path.join(UPLOAD_FOLDER, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return file_path


def read_pdf(file_path):
    try:
        reader = PdfReader(file_path)
    except (PdfReadError, PdfStreamError) as e:
        raise ValueError("Uploaded file is not a valid PDF or is corrupted") from e

    text = ""

    for page in reader.pages:
        page_text = page.extract_text()

        if page_text:
            text += page_text + "\n"

    return text