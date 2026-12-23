from fastapi import FastAPI, Response
from pydantic import BaseModel
from typing import Any

app = FastAPI(title="Epidemic Model API (Stub)")


class ModelData(BaseModel):
    """Принимает JSON-структуру модели от фронтенда."""
    name: str
    stages: list[dict[str, Any]]
    factors: list[dict[str, Any]]
    flows: list[dict[str, Any]]
    duration: int


class VerificationResult(BaseModel):
    passed: bool
    errors: list[str]


class CSVResponse(BaseModel):
    csv_data: str


@app.post("/api/verify")
async def verify_model(model: ModelData) -> VerificationResult:
    """Заглушка верификации. Возвращает успех без ошибок."""
    return VerificationResult(
        passed=True,
        errors=[]
    )


@app.post("/api/compute")
async def compute_model(model: ModelData) -> CSVResponse:
    print(model)
    """Заглушка вычисления. Возвращает CSV со столбцом step + столбцы стадий."""
    stage_names = [s["name"] for s in model.stages]
    stage_nums = {s["name"]: s.get("num", 0.0) for s in model.stages}
    lines = ["step," + ",".join(stage_names)]
    for step in range(1, model.duration + 1):
        values = [str(stage_nums.get(name, 0.0) ** step) for name in stage_names]
        lines.append(f"{step}," + ",".join(values))
    return CSVResponse(csv_data="\n".join(lines))


@app.post("/api/get_png")
async def get_png(model: ModelData) -> Response:
    """Заглушка: возвращает минимальный валидный PNG."""
    # Минимальный 1x1 красный PNG
    png_data = bytes([
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
        0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41,
        0x54, 0x08, 0xD7, 0x63, 0xF8, 0xCF, 0xC0, 0x00,
        0x00, 0x00, 0x02, 0x00, 0x01, 0xE2, 0x21, 0xBC,
        0x33, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E,
        0x44, 0xAE, 0x42, 0x60, 0x82
    ])
    return Response(content=png_data, media_type="image/png")


@app.post("/api/get_tex")
async def get_tex(model: ModelData) -> Response:
    """Заглушка: возвращает простое LaTeX уравнение."""
    tex = "\\begin{equation}\n"
    for stage in model.stages:
        name = stage["name"]
        tex += f"    \\frac{{d{name}}}{{dt}} = 0 \\\\\n"
    tex += "\\end{equation}\n"
    return Response(content=tex, media_type="text/plain")
