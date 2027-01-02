"""Small made-up data for the tests.

The tests use the real local database, because RLS only exists there. Everything happens
in one transaction that is undone at the end, so nothing is left behind.
"""

from types import SimpleNamespace

import psycopg
import pytest
from psycopg.rows import dict_row

from app.config import settings


@pytest.fixture
def connection():
    connection = psycopg.connect(settings.database_url, row_factory=dict_row)
    yield connection
    connection.rollback()
    connection.close()


@pytest.fixture
def data(connection):
    """Two leads with one project each. Ana is booked on the first project, Ben on the second."""

    def insert(table: str, **values) -> str:
        columns = ", ".join(values)
        placeholders = ", ".join(["%s"] * len(values))
        row = connection.execute(
            f"insert into {table} ({columns}) values ({placeholders}) returning *",
            list(values.values()),
        ).fetchone()
        return row.get("id")

    def add_user(name: str, role: str) -> str:
        user_id = connection.execute(
            "insert into auth.users (id) values (gen_random_uuid()) returning id"
        ).fetchone()["id"]
        return insert("users", id=user_id, name=name, role=role)

    lead = add_user("First lead", "account_lead")
    other_lead = add_user("Other lead", "account_lead")
    manager = add_user("Manager", "staffing_manager")
    leadership = add_user("Leadership", "leadership")
    skill = insert("skills", name="Test skill", group_name="Test group")

    def add_booked_project(customer: str, lead_id: str, person_name: str) -> SimpleNamespace:
        """A project with a message and a request, and one person booked on it."""
        project = insert("projects", customer=customer, region="France", account_lead_id=lead_id)
        insert("messages", project_id=project, author="lead", text="Hello")
        request = insert("requests", project_id=project, type="delivery")
        version = insert(
            "request_versions",
            request_id=request,
            version_number=1,
            status="agreed",
            main_skill_id=skill,
            number_of_people=1,
            accepted_levels=["senior"],
            earliest_start="2027-03-01",
            latest_start="2027-03-01",
            end_date="2027-04-30",
            share_of_time=100,
            accepted_locations=["France"],
            submitted_at="2027-01-06",
        )
        person = insert("people", name=person_name, region="France", city="Paris")
        insert("person_skills", person_id=person, skill_id=skill, level="senior")
        insert("time_off", person_id=person, start_date="2027-03-08", end_date="2027-03-12")
        insert(
            "bookings",
            request_version_id=version,
            position=1,
            person_id=person,
            start_date="2027-03-01",
            end_date="2027-04-30",
            share_of_time=100,
            status="confirmed",
            approved_by=manager,
        )
        return SimpleNamespace(project=project, request=request, version=version, person=person)

    return SimpleNamespace(
        lead=lead,
        other_lead=other_lead,
        manager=manager,
        leadership=leadership,
        mine=add_booked_project("Customer X", lead, "Ana"),
        theirs=add_booked_project("Customer Y", other_lead, "Ben"),
    )
