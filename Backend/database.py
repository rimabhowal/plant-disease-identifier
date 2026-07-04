"""
database.py — SQLite setup for storing plant analysis results.
"""
import sqlite3

DB_NAME = "plants.db"


def init_db():
    """Create the plants table if it doesn't exist yet."""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS plants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_email TEXT NOT NULL,
            image_path TEXT NOT NULL,
            plant_name TEXT,
            disease TEXT,
            pests TEXT,
            health_status TEXT,
            treatment TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()


def save_plant(user_email, image_path, analysis):
    """Save a plant analysis result to the database. Returns the new plant's id."""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO plants (user_email, image_path, plant_name, disease, pests, health_status, treatment)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        user_email,
        image_path,
        analysis.get("plant_name", "Unknown"),
        analysis.get("disease", "Unknown"),
        analysis.get("pests", "None"),
        analysis.get("health_status", "Unknown"),
        analysis.get("treatment", "None"),
    ))
    conn.commit()
    plant_id = cursor.lastrowid
    conn.close()
    return plant_id


def get_plants(user_email):
    """Get all plants for a specific user, newest first."""
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row  # lets us access columns by name
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM plants WHERE user_email = ? ORDER BY created_at DESC", (user_email,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]
def get_plant_by_id(plant_id, user_email):
    """Get a single plant by id, but only if it belongs to this user."""
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM plants WHERE id = ? AND user_email = ?",
        (plant_id, user_email),
    )
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None
def delete_plant(plant_id, user_email):
    """Delete a plant by id, but only if it belongs to this user.
    Returns the deleted plant's image_path (so we can remove the file), or None."""
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    # First, find the plant (to get its image path and confirm ownership)
    cursor.execute(
        "SELECT * FROM plants WHERE id = ? AND user_email = ?",
        (plant_id, user_email),
    )
    row = cursor.fetchone()

    if row is None:
        conn.close()
        return None

    image_path = row["image_path"]

    # Now delete it
    cursor.execute(
        "DELETE FROM plants WHERE id = ? AND user_email = ?",
        (plant_id, user_email),
    )
    conn.commit()
    conn.close()
    return image_path