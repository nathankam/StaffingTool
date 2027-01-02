"""The three demo users, one per role. The login page has one button for each."""

from typing import Literal

from pydantic import BaseModel

Role = Literal["account_lead", "staffing_manager", "leadership"]


class DemoUser(BaseModel):
    id: str
    name: str
    email: str


DEMO_USERS: dict[Role, DemoUser] = {
    "account_lead": DemoUser(
        id="00000000-0000-0000-0000-000000000001",
        name="Alex Martin",
        email="account.lead@example.com",
    ),
    "staffing_manager": DemoUser(
        id="00000000-0000-0000-0000-000000000002",
        name="Sam Taylor",
        email="staffing.manager@example.com",
    ),
    "leadership": DemoUser(
        id="00000000-0000-0000-0000-000000000003",
        name="Robin Weber",
        email="leadership@example.com",
    ),
}
