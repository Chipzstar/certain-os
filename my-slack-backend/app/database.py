import os
import psycopg2
from psycopg2 import pool
from dotenv import load_dotenv

load_dotenv()

# Initialize database pool as None
db_pool = None

def init_db_pool():
    """Initialize database connection pool if DATABASE_URL is available"""
    global db_pool
    database_url = os.getenv("DATABASE_URL")
    if database_url and database_url != "postgresql://your-connection-string-here":
        try:
            db_pool = psycopg2.pool.SimpleConnectionPool(
                2, 10,  # Min 2, max 10 connections
                database_url
            )
            print("Database connection pool initialized successfully")
        except Exception as e:
            print(f"Failed to initialize database pool: {e}")
            db_pool = None
    else:
        print("DATABASE_URL not configured, running without database")

def get_db_connection():
    """Get a database connection from the pool"""
    if db_pool is None:
        return None
    return db_pool.getconn()

def return_db_connection(conn):
    """Return a connection back to the pool"""
    if db_pool is not None and conn is not None:
        db_pool.putconn(conn)

# Initialize database on import
init_db_pool()
