from fastapi import HTTPException, Request, status

from auth_utils import ACCESS_COOKIE_NAME, CSRF_COOKIE_NAME, REFRESH_COOKIE_NAME


def csrf_protect(request: Request) -> None:
    has_cookie_auth = (
        request.cookies.get(ACCESS_COOKIE_NAME) is not None
        or request.cookies.get(REFRESH_COOKIE_NAME) is not None
    )
    if not has_cookie_auth:
        return

    csrf_header = request.headers.get("x-csrf-token")
    csrf_cookie = request.cookies.get(CSRF_COOKIE_NAME)
    if not csrf_header or not csrf_cookie or csrf_header != csrf_cookie:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="CSRF validation failed")
