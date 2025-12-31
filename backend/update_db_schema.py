from app import app, db
from sqlalchemy import text

def update_schema():
    with app.app_context():
        # Check if columns exist before adding (simple try-except or check for exceptions)
        try:
            with db.engine.connect() as conn:
                # Add cgpa column
                try:
                    conn.execute(text("ALTER TABLE users ADD COLUMN cgpa FLOAT"))
                    print("Added cgpa column")
                except Exception as e:
                    print(f"Skipping cgpa: {e}")

                # Add salary column
                try:
                    conn.execute(text("ALTER TABLE users ADD COLUMN salary VARCHAR(50)"))
                    print("Added salary column")
                except Exception as e:
                    print(f"Skipping salary: {e}")
                
                conn.commit()
                print("Database update complete.")
        except Exception as e:
            print(f"Error accessing DB: {e}")

if __name__ == "__main__":
    update_schema()
