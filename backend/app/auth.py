"""Signing in, and finding out who is calling.

Supabase checks the password and gives back a token. The browser sends that token
with every call, and we ask Supabase whose token it is.
"""

from typing import Annotated

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

from app.config import settings
from app.database import read_as_user
from app.demo_users import DEMO_USERS, Role


class User(BaseModel):
    id: str
    name: str
    role: Role


def sign_in_demo_user(role: Role) -> str:
    """Sign in the demo user with this role and return their token."""
    response = httpx.post(
        f"{settings.supabase_url}/auth/v1/token",
        params={"grant_type": "password"},
        headers={"apikey": settings.supabase_publishable_key},
        json={"email": DEMO_USERS[role].email, "password": settings.demo_password},
    )
    if response.status_code == 400:
        raise HTTPException(401, "This demo user can't sign in. Were the demo users created?")
    response.raise_for_status()
    return response.json()["access_token"]


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(HTTPBearer())],
) -> User:
    """Turn the token of a call into a user, or refuse the call."""
    response = httpx.get(
        f"{settings.supabase_url}/auth/v1/user",
        headers={
            "apikey": settings.supabase_publishable_key,
            "Authorization": f"Bearer {credentials.credentials}",
        },
    )
    if response.status_code in (401, 403):
        raise HTTPException(401, "Please sign in again.")
    response.raise_for_status()
    user_id = response.json()["id"]

    with read_as_user(user_id) as connection:
        row = connection.execute(
            "select id::text, name, role from users where id = %s", [user_id]
        ).fetchone()
    if row is None:
        raise HTTPException(403, "This user has no role in the staffing tool.")
    return User(**row)


# Write `user: CurrentUser` in an endpoint to require a login.
CurrentUser = Annotated[User, Depends(get_current_user)]
