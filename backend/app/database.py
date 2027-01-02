"""The two ways to reach the database.

read_as_user  for everything a screen shows. RLS filters the rows, and writing is impossible.
full_access   for changes and for the search. RLS doesn't apply, so the Python function
              that uses it must check the role and the rules itself.
"""

import json
from collections.abc import Iterator
from contextlib import contextmanager

import psycopg
from psycopg.rows import dict_row

from app.config import settings


@contextmanager
def full_access() -> Iterator[psycopg.Connection]:
    """One transaction: saved at the end of the block, or undone if there is an error."""
    with psycopg.connect(settings.database_url, row_factory=dict_row) as connection:
        yield connection


@contextmanager
def read_as_user(user_id: str) -> Iterator[psycopg.Connection]:
    """A read-only connection that sees only what this user may see."""
    with psycopg.connect(settings.database_url, row_factory=dict_row) as connection:
        connection.read_only = True
        act_as_user(connection, user_id)
        yield connection


def act_as_user(connection: psycopg.Connection, user_id: str) -> None:
    """Apply RLS for this user until the end of the transaction.

    This is what Supabase's own web API does for each call: it switches to the "authenticated"
    role and stores the user's id where auth.uid(), used in our RLS rules, looks for it.
    """
    claims = json.dumps({"sub": str(user_id)})
    connection.execute("select set_config('request.jwt.claims', %s, true)", [claims])
    connection.execute("set local role authenticated")
