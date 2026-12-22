from fastapi import FastAPI, Response
from pydantic import BaseModel
from typing import Any
from pathlib import Path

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
    """Заглушка: возвращает пример PNG."""

    return FileResponse(path='sir_example.png', media_type="image/png")


@app.post("/api/get_tex")
async def get_tex(model: ModelData) -> Response:
    """Заглушка: возвращает простое LaTeX уравнение."""
    tex = "\\begin{equation}\n"
    for stage in model.stages:
        name = stage["name"]
        tex += f"    \\frac{{d{name}}}{{dt}} = 0 \\\\\n"
    tex += "\\end{equation}\n"
    return Response(content=tex, media_type="text/plain")
