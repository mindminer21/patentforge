"""
Seed script to create test data for PatentForge.
Run with: uv run python -m app.seed
"""
import sys
from pathlib import Path

# Ensure package is importable
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlmodel import Session

from app.db import engine, create_db
from app.models.component import Component
from app.models.invention import Invention, InventionComponent


def seed():
    create_db()

    with Session(engine) as session:
        # Check if seed data already exists
        from sqlmodel import select
        existing = session.exec(select(Component)).first()
        if existing:
            print("Seed data already exists. Skipping.")
            return

        # ─── Components ──────────────────────────────────────────────────────
        c1 = Component(
            name="Smart Temperature Control",
            problem=(
                "Existing beverage containers cannot maintain optimal drinking temperature, "
                "causing beverages to become too hot or too cold"
            ),
            solution=(
                "A temperature sensing and feedback control system that dynamically adjusts "
                "heating/cooling elements to maintain a user-selected target temperature"
            ),
        )

        c2 = Component(
            name="Predictive Thermal Model",
            problem=(
                "Reactive temperature control systems overshoot the target temperature because "
                "they respond to changes after they occur"
            ),
            solution=(
                "A predictive algorithm that models the thermal dynamics of the container and "
                "beverage to anticipate temperature changes before they happen, enabling "
                "preemptive adjustments"
            ),
        )

        c3 = Component(
            name="Gesture-Based Interface",
            problem=(
                "Physical buttons on beverage containers are prone to accidental activation, "
                "liquid ingress, and mechanical failure"
            ),
            solution=(
                "A capacitive touch surface with gesture recognition that allows the user to "
                "set temperature by swiping along the container surface, with haptic feedback confirmation"
            ),
        )

        session.add(c1)
        session.add(c2)
        session.add(c3)
        session.commit()
        session.refresh(c1)
        session.refresh(c2)
        session.refresh(c3)

        # ─── Invention ────────────────────────────────────────────────────────
        inv = Invention(
            name="Intelligent Beverage Temperature Management System",
            hashtags=["consumer-electronics", "iot", "beverage", "wearable-adjacent", "machine-learning"],
            status="draft",
        )
        session.add(inv)
        session.commit()
        session.refresh(inv)

        # Link components to invention
        for idx, comp in enumerate([c1, c2, c3]):
            link = InventionComponent(
                invention_id=inv.id,
                component_id=comp.id,
                order_index=idx,
            )
            session.add(link)
        session.commit()

        print(f"✓ Created 3 components")
        print(f"✓ Created invention: {inv.name} (id: {inv.id})")
        print(f"  Components: {c1.id}, {c2.id}, {c3.id}")
        print()
        print("To generate a patent application:")
        print(f"  POST /api/inventions/{inv.id}/synthesize")
        print(f"  POST /api/inventions/{inv.id}/generate")


if __name__ == "__main__":
    seed()
