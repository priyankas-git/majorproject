import asyncio
import importlib.util
import logging
import sys

from sqlalchemy import text
from sqlalchemy.engine import URL, make_url
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import settings

logger = logging.getLogger(__name__)

engine = None
SessionLocal = None


def _asyncpg_available() -> bool:
    try:
        return importlib.util.find_spec("asyncpg") is not None
    except (ImportError, ValueError):
        return False


def normalize_database_url(database_url: str, driver_preference: str | None = None) -> URL:
    """Select an async PostgreSQL driver while preserving URL query parameters."""
    url = make_url(database_url)
    if url.drivername == "postgres":
        url = url.set(drivername="postgresql")
    if url.drivername not in {"postgresql", "postgresql+asyncpg", "postgresql+psycopg"}:
        return url

    preference = (driver_preference or settings.db_driver).casefold()
    if preference not in {"auto", "asyncpg", "psycopg"}:
        raise ValueError("DB_DRIVER must be 'auto', 'asyncpg', or 'psycopg'.")

    # An explicitly psycopg URL is authoritative, including when DB_DRIVER=asyncpg.
    if url.drivername == "postgresql+psycopg":
        return url

    if preference == "psycopg":
        selected_driver = "psycopg"
    elif preference == "asyncpg":
        selected_driver = "asyncpg"
    elif url.drivername == "postgresql+asyncpg" and _asyncpg_available():
        selected_driver = "asyncpg"
    else:
        selected_driver = "asyncpg" if _asyncpg_available() else "psycopg"

    if selected_driver == "asyncpg" and not _asyncpg_available():
        if preference == "auto":
            selected_driver = "psycopg"
        else:
            raise RuntimeError("DB_DRIVER=asyncpg was selected, but asyncpg is not installed.")

    return url.set(drivername=f"postgresql+{selected_driver}")


def prepare_database_url(database_url: str, driver_preference: str | None = None) -> tuple[URL, dict[str, object]]:
    """Normalize driver and SSL parameters for SQLAlchemy's async dialect."""
    url = normalize_database_url(database_url, driver_preference)
    query = dict(url.query)
    if url.drivername == "postgresql+psycopg":
        ssl_value = query.pop("ssl", None)
        if ssl_value is not None and "sslmode" not in query:
            query["sslmode"] = ssl_value
        if "sslmode" not in query:
            query["sslmode"] = "require"
        # libpq's channel_binding option is supported by psycopg and remains intact.
        return url.set(query=query), {}

    if url.drivername == "postgresql+asyncpg":
        sslmode_value = query.pop("sslmode", None)
        ssl_value = query.pop("ssl", None)
        ssl_value = sslmode_value or ssl_value or "require"
        query.pop("channel_binding", None)
        return url.set(query=query), {"ssl": ssl_value}

    return url, {}


def configure_windows_event_loop_policy(database_url: str | None = None) -> None:
    """Install the Selector policy before creating asyncio.run() loops on Windows."""
    if not sys.platform.startswith("win"):
        return
    configured_url = database_url or settings.database_url
    if not configured_url or normalize_database_url(configured_url).drivername != "postgresql+psycopg":
        return
    selector_policy = getattr(asyncio, "WindowsSelectorEventLoopPolicy", None)
    if selector_policy is not None and not isinstance(asyncio.get_event_loop_policy(), selector_policy):
        asyncio.set_event_loop_policy(selector_policy())


def uvicorn_loop_factory(use_subprocess: bool = False) -> asyncio.AbstractEventLoop:
    """Uvicorn loop factory for Windows installations using psycopg async."""
    if sys.platform.startswith("win"):
        selected_url = normalize_database_url(settings.database_url) if settings.database_url else None
        if use_subprocess or (selected_url is not None and selected_url.drivername == "postgresql+psycopg"):
            return asyncio.SelectorEventLoop()
        return asyncio.ProactorEventLoop()
    return asyncio.new_event_loop()


def initialize_database():
    global engine, SessionLocal

    if not settings.database_url:
        raise RuntimeError("DATABASE_URL is not configured.")

    url, connect_args = prepare_database_url(settings.database_url)
    if sys.platform.startswith("win") and url.drivername == "postgresql+psycopg":
        proactor_loop = getattr(asyncio, "ProactorEventLoop", None)
        if proactor_loop is not None and isinstance(asyncio.get_running_loop(), proactor_loop):
            raise RuntimeError(
                "psycopg async requires the Windows Selector event loop. "
                "Start Uvicorn with --reload or --loop app.database.postgres:uvicorn_loop_factory."
            )
    logger.info("Initializing async PostgreSQL engine with %s.", url.drivername)

    engine = create_async_engine(
        url,
        echo=False,
        pool_pre_ping=True,
        connect_args=connect_args,
    )

    SessionLocal = async_sessionmaker(
        engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )


async def check_database_connection() -> bool:
    if engine is None:
        logger.error("PostgreSQL engine has not been initialized.")
        return False

    try:
        async with engine.connect() as connection:
            await connection.execute(text("SELECT 1"))

        return True

    except Exception:
        logger.exception("PostgreSQL connection check failed.")
        return False


async def get_db():
    if SessionLocal is None:
        raise RuntimeError("Database has not been initialized.")

    async with SessionLocal() as session:
        yield session


async def close_database():
    global engine, SessionLocal

    if engine is not None:
        await engine.dispose()

    engine = None
    SessionLocal = None
