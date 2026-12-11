"""Background worker entry point: `python -m app.workers.run`."""

import logging
import signal
import time

from app.config import get_settings
from app.database.session import get_sessionmaker
from app.modules.designs import generation  # noqa: F401  (registers job handlers)
from app.workers import queue

log = logging.getLogger("worker")
_running = True


def _stop(*_: object) -> None:
    global _running
    _running = False


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    signal.signal(signal.SIGTERM, _stop)
    signal.signal(signal.SIGINT, _stop)
    settings = get_settings()
    sessions = get_sessionmaker()
    log.info("worker started (handlers: %s)", ", ".join(sorted(queue.HANDLERS)))
    last_recovery = 0.0
    while _running:
        if time.monotonic() - last_recovery > 60:
            with sessions() as db:
                if recovered := queue.recover_stale(db):
                    log.warning("requeued %d stale jobs", recovered)
                db.commit()
            last_recovery = time.monotonic()
        try:
            worked = queue.run_once(sessions)
        except Exception:
            log.exception("worker loop error")
            worked = False
        if not worked:
            time.sleep(settings.job_poll_interval_seconds)
    log.info("worker stopped")


if __name__ == "__main__":
    main()
