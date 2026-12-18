import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlparse
import pytest
import psycopg
from server.quota import PostgresQuota, QuotaExceeded

URL=os.getenv('TEST_DATABASE_URL','')
pytestmark=pytest.mark.skipif(not URL,reason='Set a dedicated TEST_DATABASE_URL for real Postgres quota checks.')

@pytest.fixture(autouse=True)
def isolated_db():
    if not URL:return
    assert urlparse(URL).path.endswith('_test'), 'Refusing to reset a non-test database'
    with psycopg.connect(URL) as conn:
        conn.execute(Path('scripts/001_usage.sql').read_text(encoding='utf-8-sig'))
        conn.execute('TRUNCATE darwin_usage')

def test_concurrent_workers_share_global_hard_cap():
    quota=PostgresQuota(URL,daily=20,global_daily=5,minute=10)
    def attempt(i):
        try:quota.reserve(f'user-{i}');return True
        except QuotaExceeded:return False
    with ThreadPoolExecutor(max_workers=8) as executor:
        assert sum(executor.map(attempt,range(16)))==5

def test_per_user_cap_and_other_user_independence():
    quota=PostgresQuota(URL,daily=2,global_daily=10,minute=10)
    assert quota.reserve('first')==1
    assert quota.reserve('first')==0
    with pytest.raises(QuotaExceeded):quota.reserve('first')
    assert quota.reserve('second')==1

def test_burst_cap_is_separate_from_daily_cap():
    quota=PostgresQuota(URL,daily=20,global_daily=100,minute=2)
    quota.reserve('first');quota.reserve('first')
    with pytest.raises(QuotaExceeded):quota.reserve('first')
