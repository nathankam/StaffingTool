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


def test_an_end_that_does_not_move_must_be_after_the_latest_start(connection, data):
    with pytest.raises(psycopg.errors.CheckViolation, match="latest_start_is_before_a_fixed_end"):
        connection.execute(
            "update request_versions set latest_start = '2027-05-15', end_moves_with_start = false "
            "where id = %s",
            [data.mine.version],
        )


def test_a_two_day_workshop_any_time_in_march(connection, data):
    """The end is before the latest start, which is fine because the end moves with the start."""
    connection.execute(
        "update request_versions set earliest_start = '2027-03-01', latest_start = '2027-03-30', "
        "end_date = '2027-03-02', end_moves_with_start = true where id = %s",
        [data.mine.version],
    )


def test_an_extra_skill_is_either_required_or_preferred(connection, data):
    skill = connection.execute("select main_skill_id from request_versions").fetchone()
    skills = [skill["main_skill_id"]]

    with pytest.raises(psycopg.errors.CheckViolation, match="required_or_preferred"):
        connection.execute(
            "update request_versions set required_skill_ids = %s, preferred_skill_ids = %s "
            "where id = %s",
            [skills, skills, data.mine.version],
        )
