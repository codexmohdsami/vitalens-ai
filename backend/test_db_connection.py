
from pathlib import Path

from dotenv import dotenv_values
from sqlalchemy import create_engine, text

env_path = Path(__file__).parent / ".env"
config = dotenv_values(env_path)

database_url = config.get("DATABASE_URL")

if not database_url:
    raise ValueError("DATABASE_URL missing in backend/.env")

engine = create_engine(database_url, pool_pre_ping=True)

try:
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT current_database(), version()")
        )
        database_name, server_version = result.fetchone()

        print("Database connection successful!")
        print("Database:", database_name)
        print("Server:", server_version.split(",")[0])

except Exception as error:
    print("Database connection failed!")
    print(type(error).__name__, error)

finally:
    engine.dispose()
