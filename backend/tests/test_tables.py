"""The rules the database enforces by itself, whatever the Python code does."""

import psycopg
import pytest


def test_an_incomplete_request_cannot_be_submitted(connection, data):
    draft = connection.execute(
        "insert into request_versions (request_id, version_number) values (%s, 2) returning id",
        [data.mine.request],
    ).fetchone()

    with pytest.raises(psycopg.errors.CheckViolation):
        connection.execute(
            "update request_versions set status = 'submitted', submitted_at = now() where id = %s",
            [draft["id"]],
        )


def test_a_request_cannot_have_two_agreed_versions(connection, data):
    # Move the other request's agreed version onto this request.
    with pytest.raises(psycopg.errors.UniqueViolation):
        connection.execute(
            "update request_versions set request_id = %s, version_number = 2 where id = %s",
            [data.mine.request, data.theirs.version],
        )
