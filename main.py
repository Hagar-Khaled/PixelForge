import base64
import os
from typing import Any, Callable, Dict, Optional

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from api.routers import auth, health, images, profiles, settings, users
from core.io_handler import base64_to_matrix, matrix_to_base64
from database import Base, engine
from filters import ascii_art, black_and_white, cartoon, pop_art, retro, watercolor

app = FastAPI(title="CV Filters API")


def _get_cors_origins() -> list[str]:
	origins = os.getenv("CORS_ORIGINS")
	if origins:
		return [origin.strip() for origin in origins.split(",") if origin.strip()]
	return [
		"http://localhost:5173",
		"http://127.0.0.1:5173",
		"http://localhost:4173",
		"http://127.0.0.1:4173",
	]


app.add_middleware(
	CORSMiddleware,
	allow_origins=_get_cors_origins(),
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

PROJECT_ROOT = os.path.dirname(__file__)
STATIC_DIR = os.path.join(PROJECT_ROOT, "static")
INDEX_PATH = os.path.join(STATIC_DIR, "index.html")

if os.path.isdir(STATIC_DIR):
	app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(profiles.router)
app.include_router(settings.router)
app.include_router(images.router)


class ApplyRequest(BaseModel):
	image_b64: str
	filter: str
	options: Optional[Dict[str, Any]] = None


class ApplyResponse(BaseModel):
	filter: str
	output_type: str
	image_b64: Optional[str] = None
	ascii: Optional[str] = None


FilterFunc = Callable[[Any], Any]


def _normalize_base64(data: str) -> str:
	if "," in data and data.strip().startswith("data:"):
		return data.split(",", 1)[1]
	return data


def _get_filters() -> Dict[str, FilterFunc]:
	filters: Dict[str, FilterFunc] = {
		"ascii_art": ascii_art.apply,
		"black_and_white": black_and_white.apply,
		"cartoon": cartoon.apply,
		"pop_art": pop_art.apply,
		"retro": retro.apply,
		"watercolor": watercolor.apply,
	}

	# Optional filter that may not be implemented yet.
	try:
		from filters import pencil_sketch

		if hasattr(pencil_sketch, "apply"):
			filters["pencil_sketch"] = pencil_sketch.apply
	except Exception:
		pass

	return filters


def _apply_filter(filter_name: str, image_matrix, options: Optional[Dict[str, Any]]) -> ApplyResponse:
	filters = _get_filters()
	if filter_name not in filters:
		raise HTTPException(status_code=404, detail=f"Unknown filter: {filter_name}")

	if filter_name == "ascii_art":
		width = 100
		if options and isinstance(options.get("new_width"), int):
			width = options["new_width"]
		ascii_str = ascii_art.apply(image_matrix, new_width=width)
		return ApplyResponse(filter=filter_name, output_type="text", ascii=ascii_str)

	image_out = filters[filter_name](image_matrix)
	image_b64 = matrix_to_base64(image_out)
	return ApplyResponse(filter=filter_name, output_type="image", image_b64=image_b64)


@app.get("/")
def root():
	if os.path.isfile(INDEX_PATH):
		return FileResponse(INDEX_PATH)
	return {"status": "ok", "message": "CV Filters API"}


@app.get("/filters")
def list_filters():
	return {"filters": sorted(_get_filters().keys())}


@app.post("/apply", response_model=ApplyResponse)
def apply_filter(payload: ApplyRequest):
	image_b64 = _normalize_base64(payload.image_b64)
	image_matrix = base64_to_matrix(image_b64, max_width=0)
	return _apply_filter(payload.filter, image_matrix, payload.options)


@app.post("/apply-file", response_model=ApplyResponse)
async def apply_filter_file(filter: str, file: UploadFile = File(...), new_width: Optional[int] = None):
	file_bytes = await file.read()
	image_b64 = base64.b64encode(file_bytes).decode("utf-8")
	image_matrix = base64_to_matrix(image_b64, max_width=0)
	options = {"new_width": new_width} if new_width is not None else None
	return _apply_filter(filter, image_matrix, options)
