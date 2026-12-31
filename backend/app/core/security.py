from functools import lru_cache
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import jwt, jwk, JWTError
import httpx
from app.core.config import get_settings


bearer = HTTPBearer(auto_error=True)


@lru_cache
def get_jwks() -> dict:
    url = get_settings().supabase_jwks_url
    if not url:
        raise HTTPException(status_code=503, detail="Authentication is not configured.")
    response = httpx.get(url, timeout=10)
    response.raise_for_status()
    return response.json()


def verify_supabase_token(credentials: HTTPAuthorizationCredentials = Depends(bearer)) -> str:
    settings = get_settings()
    if not settings.supabase_jwks_url:
        raise HTTPException(status_code=503, detail="Authentication is not configured.")
    try:
        header = jwt.get_unverified_header(credentials.credentials)
        keys = get_jwks().get("keys", [])
        key = next((item for item in keys if item.get("kid") == header.get("kid")), None)
        if not key:
            get_jwks.cache_clear()
            key = next((item for item in get_jwks().get("keys", []) if item.get("kid") == header.get("kid")), None)
        if not key:
            raise HTTPException(status_code=401, detail="Invalid token.")
        payload = jwt.decode(
            credentials.credentials,
            key,
            algorithms=[header.get("alg", "RS256")],
            audience=settings.supabase_jwt_audience,
            issuer=settings.supabase_jwt_issuer or None,
        )
        if payload.get("role") not in ("authenticated", "service_role"):
            raise HTTPException(status_code=401, detail="Invalid authentication context.")
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token subject.")
        return user_id
    except HTTPException:
        raise
    except JWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired token.") from exc
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Token validation failed.") from exc
