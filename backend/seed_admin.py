"""
seed_admin.py — One-time admin account seeder for TracePilot.

Creates the sole ADMIN account: ajaykumarkr07@gmail.com / Ajay@1234
Safe to run multiple times — skips if account already exists.

Usage (from TracePilot/backend/ with venv activated):
    python seed_admin.py
"""

import asyncio
import sys

from sqlalchemy import select

from app.database.session import AsyncSessionLocal
from app.models.user import User, UserRole
from app.utils.security import hash_password

ADMIN_EMAIL    = "ajaykumarkr07@gmail.com"
ADMIN_PASSWORD = "Ajay@1234"
ADMIN_NAME     = "Ajay Kumar K R"


async def seed() -> None:
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email == ADMIN_EMAIL))
        existing = result.scalar_one_or_none()

        if existing is not None:
            print(f"[seed_admin] ✅ Admin already exists: {ADMIN_EMAIL}  (id={existing.id})")
            print("[seed_admin] No changes made.")
            return

        admin = User(
            full_name=ADMIN_NAME,
            email=ADMIN_EMAIL,
            password_hash=hash_password(ADMIN_PASSWORD),
            role=UserRole.ADMIN,
            is_active=True,
            is_email_verified=True,
        )
        db.add(admin)
        await db.commit()
        await db.refresh(admin)

        print(f"[seed_admin] 🎉 Admin account created!")
        print(f"             Email    : {ADMIN_EMAIL}")
        print(f"             Password : {ADMIN_PASSWORD}")
        print(f"             Role     : ADMIN")
        print(f"             ID       : {admin.id}")


if __name__ == "__main__":
    try:
        asyncio.run(seed())
    except Exception as exc:
        print(f"[seed_admin] ❌ Error: {exc}", file=sys.stderr)
        sys.exit(1)
