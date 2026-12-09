from typing import Any, Generic, Sequence, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    code: int = 0
    message: str = "ok"
    data: T | None = None


def ok(data: Any = None, message: str = "ok") -> ApiResponse[Any]:
    return ApiResponse(code=0, message=message, data=data)


def page(items: Sequence[T], total: int, page: int, size: int) -> dict:
    return {"items": list(items), "total": total, "page": page, "size": size}
