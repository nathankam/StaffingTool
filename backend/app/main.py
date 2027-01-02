"""The web API. Start it from the backend folder:  uvicorn app.main:app --reload"""

from fastapi import FastAPI
from pydantic import BaseModel

from app.auth import CurrentUser, User, sign_in_demo_user
from app.demo_users import Role

app = FastAPI(title="Staffing tool")


class LoginRequest(BaseModel):
    role: Role


class LoginResponse(BaseModel):
    token: str


@app.post("/api/login")
def login(request: LoginRequest) -> LoginResponse:
    """One button per role: no password to type, because all the data is fictional."""
    return LoginResponse(token=sign_in_demo_user(request.role))


@app.get("/api/me")
def me(user: CurrentUser) -> User:
    return user
