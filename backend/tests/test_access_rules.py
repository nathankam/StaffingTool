"""Who can read what. These rules are in supabase/migrations/..._access_rules.sql."""

import psycopg
import pytest

from app.database import act_as_user

ALL_TABLES = [
    "people", "skills", "person_skills", "time_off", "users",
    "projects", "messages", "requests", "request_versions", "bookings",
]  # fmt: skip


def ids(connection, table: str) -> set:
    return {row["id"] for row in connection.execute(f"select id from {table}").fetchall()}


def count(connection, table: str) -> int:
    return connection.execute(f"select count(*) as n from {table}").fetchone()["n"]


def test_a_lead_sees_only_their_own_projects(connection, data):
    act_as_user(connection, data.lead)

    assert ids(connection, "projects") == {data.mine.project}


def test_a_lead_sees_only_what_is_inside_their_own_projects(connection, data):
    act_as_user(connection, data.lead)

    assert count(connection, "messages") == 1
    assert ids(connection, "requests") == {data.mine.request}
    assert ids(connection, "request_versions") == {data.mine.version}
    assert count(connection, "bookings") == 1


def test_a_lead_sees_only_the_people_booked_on_their_projects(connection, data):
    act_as_user(connection, data.lead)

    assert ids(connection, "people") == {data.mine.person}


@pytest.mark.parametrize("status", ["refused", "cancelled"])
def test_a_lead_still_sees_a_person_after_the_booking_ended(connection, data, status):
    connection.execute(
        "update bookings set status = %s where person_id = %s", [status, data.mine.person]
    )
    act_as_user(connection, data.lead)

    assert ids(connection, "people") == {data.mine.person}


def test_a_lead_sees_the_levels_of_only_the_people_booked_on_their_projects(connection, data):
    act_as_user(connection, data.lead)

    rows = connection.execute("select person_id, level from person_skills").fetchall()
    assert rows == [{"person_id": data.mine.person, "level": "senior"}]


def test_a_lead_cannot_see_time_off(connection, data):
    act_as_user(connection, data.lead)

    assert count(connection, "time_off") == 0


@pytest.mark.parametrize("role", ["manager", "leadership"])
def test_the_manager_and_leadership_see_everything(connection, data, role):
    act_as_user(connection, getattr(data, role))

    assert {data.mine.project, data.theirs.project} <= ids(connection, "projects")
    assert {data.mine.person, data.theirs.person} <= ids(connection, "people")
    assert count(connection, "time_off") >= 2


@pytest.mark.parametrize("role", ["lead", "manager", "leadership"])
def test_nobody_can_write_directly(connection, data, role):
    """Changes must go through a Python function, even for the manager."""
    act_as_user(connection, getattr(data, role))

    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        connection.execute("update projects set priority = 'high'")


@pytest.mark.parametrize("table", ALL_TABLES)
def test_someone_who_is_not_logged_in_sees_nothing(connection, table):
    connection.execute("set local role anon")

    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        connection.execute(f"select * from {table}")


def test_every_table_is_protected(connection):
    """Fails if someone adds a table and forgets its access rules."""
    rows = connection.execute(
        "select relname from pg_class where relnamespace = 'public'::regnamespace "
        "and relkind = 'r' and not relrowsecurity"
    ).fetchall()

    assert rows == []
