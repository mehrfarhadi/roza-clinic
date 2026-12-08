import base64
import hmac
import io
import os
from contextlib import asynccontextmanager
from typing import Literal

from fastapi import FastAPI, Header, HTTPException, Response
from PIL import Image, ImageOps
from pydantic import BaseModel, Field

from models import load_editor

PROMPTS = {
    "co2": "Make the facial skin texture slightly smoother and soften fine lines while keeping pores, eyes, identity, pose, and lighting the same.",
    "facial": "Subtly reduce visible facial acne spots and dark blemishes. Keep natural skin color, identity, pose, and lighting the same.",
    "mesogel": "Give the face a subtle hydrated and refreshed appearance. Keep natural skin texture, identity, pose, and lighting the same.",
    "lips": "Slightly increase natural lip fullness and subtly define the lip contour. Keep lip color, identity, pose, and lighting the same.",
    "hair": "Slightly increase the apparent density of existing scalp hair. Keep hair color, hairline shape, face, background, and lighting the same.",
}


@asynccontextmanager
async def lifespan(app):
    app.state.token = os.environ["AI_WORKER_TOKEN"]
    if not app.state.token:
        raise RuntimeError("AI_WORKER_TOKEN must be nonempty")
    app.state.editor = load_editor()
    yield


app = FastAPI(lifespan=lifespan)


class Edit(BaseModel):
    photo: str = Field(max_length=1_200_000)
    service: Literal["co2", "facial", "mesogel", "lips", "hair"]


@app.post("/edit")
def edit(request: Edit, authorization: str = Header(default="")):
    if not hmac.compare_digest(authorization.encode(), f"Bearer {app.state.token}".encode()):
        raise HTTPException(401)
    try:
        image = ImageOps.exif_transpose(
            Image.open(io.BytesIO(base64.b64decode(request.photo, validate=True)))
        ).convert("RGB")
        image.thumbnail((768, 768))
        if min(image.size) < 64:
            raise ValueError("Image too small")
    except (OSError, ValueError):
        raise HTTPException(400, "Invalid image")
    output = app.state.editor(image, PROMPTS[request.service])
    if output is None:
        raise HTTPException(422, "Image unavailable")
    result = io.BytesIO()
    output.convert("RGB").save(result, format="JPEG", quality=89)
    return Response(result.getvalue(), media_type="image/jpeg")
