"""Create the three demo users. Safe to run twice.

Run it from the backend folder:  python -m app.create_demo_users
"""

import httpx

from app.config import settings
from app.database import full_access
from app.demo_users import DEMO_USERS


def create_demo_users() -> None:
    for role, user in DEMO_USERS.items():
        # 1. The login, kept by Supabase. Signing up is turned off, so this needs the secret key.
        response = httpx.post(
            f"{settings.supabase_url}/auth/v1/admin/users",
            headers={"apikey": settings.supabase_secret_key},
            json={
                "id": user.id,
                "email": user.email,
                "password": settings.demo_password,
                "email_confirm": True,
            },
        )
        already_exists = response.json().get("error_code") == "email_exists"
        if not already_exists:
            response.raise_for_status()

        # 2. The name and role, kept in our own table.
        with full_access() as connection:
            connection.execute(
                """
                insert into users (id, name, role) values (%s, %s, %s)
                on conflict (id) do update set name = excluded.name, role = excluded.role
                """,
                [user.id, user.name, role],
            )
        print(f"{'Already there' if already_exists else 'Created'}: {user.name} ({role})")


if __name__ == "__main__":
    create_demo_users()
