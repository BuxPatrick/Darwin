import psycopg
from datetime import timedelta

class QuotaExceeded(Exception):
    pass

class QuotaUnavailable(Exception):
    pass

class PostgresQuota:
    """A shared transaction caps every upstream attempt, including retries."""
    def __init__(self, url, daily=20, global_daily=100, minute=5):
        self.url, self.daily, self.global_daily, self.minute = url, daily, global_daily, minute

    def reserve(self, uid):
        if not self.url:
            raise QuotaUnavailable()
        try:
            with psycopg.connect(self.url, connect_timeout=5) as conn:
                conn.execute("SET LOCAL TIME ZONE 'UTC'")
                conn.execute("SELECT set_config('statement_timeout','5000',true)")
                # One short lock makes user/global checks atomic across Vercel workers.
                conn.execute('SELECT pg_advisory_xact_lock(81723109)')
                now = conn.execute('SELECT now()').fetchone()[0]
                midnight = now.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)
                checks = [('global:day', self.global_daily, midnight),
                          (f'user:{uid}:day', self.daily, midnight),
                          (f'user:{uid}:minute', self.minute, now + timedelta(minutes=1))]
                for bucket, limit, _ in checks:
                    row = conn.execute('SELECT used, reset_at FROM darwin_usage WHERE bucket=%s', (bucket,)).fetchone()
                    if row and row[1] > now and row[0] >= limit:
                        raise QuotaExceeded()
                remaining = self.daily
                for bucket, limit, reset_at in checks:
                    row = conn.execute('''INSERT INTO darwin_usage(bucket,used,reset_at) VALUES(%s,1,%s)
                        ON CONFLICT(bucket) DO UPDATE SET
                        used=CASE WHEN darwin_usage.reset_at<=now() THEN 1 ELSE darwin_usage.used+1 END,
                        reset_at=CASE WHEN darwin_usage.reset_at<=now() THEN EXCLUDED.reset_at ELSE darwin_usage.reset_at END
                        RETURNING used''', (bucket,reset_at)).fetchone()
                    if bucket == f'user:{uid}:day':
                        remaining = limit-row[0]
                return remaining
        except QuotaExceeded:
            raise
        except psycopg.Error:
            # Missing DB or schema is never a reason to allow unmetered calls.
            raise QuotaUnavailable() from None
