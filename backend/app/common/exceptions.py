from fastapi import HTTPException, status


class BizError(HTTPException):
    def __init__(self, detail: str, code: int = status.HTTP_400_BAD_REQUEST):
        super().__init__(status_code=code, detail=detail)


def not_found(msg: str = "记录不存在") -> BizError:
    return BizError(msg, status.HTTP_404_NOT_FOUND)


def forbidden(msg: str = "无权限操作") -> BizError:
    return BizError(msg, status.HTTP_403_FORBIDDEN)


def conflict(msg: str = "数据冲突") -> BizError:
    return BizError(msg, status.HTTP_409_CONFLICT)
