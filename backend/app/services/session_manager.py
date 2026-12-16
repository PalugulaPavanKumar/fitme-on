import secrets
import threading
from datetime import datetime, timedelta, timezone
from typing import Dict, Optional, Set

class Session:
    def __init__(self, session_id: str, ttl_minutes: int = 60):
        self.session_id: str = session_id
        self.created_at: datetime = datetime.now(timezone.utc)
        self.expires_at: datetime = self.created_at + timedelta(minutes=ttl_minutes)
        self.job_ids: Set[str] = set()

    def is_expired(self) -> bool:
        return datetime.now(timezone.utc) > self.expires_at

    def refresh(self, ttl_minutes: int = 60):
        self.expires_at = datetime.now(timezone.utc) + timedelta(minutes=ttl_minutes)

    def owns_job(self, job_id: str) -> bool:
        return job_id in self.job_ids

    def register_job(self, job_id: str):
        self.job_ids.add(job_id)

    def remove_job(self, job_id: str):
        self.job_ids.discard(job_id)


class SessionManager:
    def __init__(self, default_ttl_minutes: int = 60):
        self.default_ttl_minutes = default_ttl_minutes
        self._sessions: Dict[str, Session] = {}
        self._lock = threading.Lock()

    def get_or_create_session(self, token: Optional[str] = None) -> Session:
        with self._lock:
            self._cleanup_expired()

            if token and token in self._sessions:
                sess = self._sessions[token]
                if not sess.is_expired():
                    sess.refresh(self.default_ttl_minutes)
                    return sess
                else:
                    del self._sessions[token]

            # Generate unpredictable cryptographically secure token
            new_token = token if token and len(token) >= 16 else secrets.token_hex(24)
            sess = Session(session_id=new_token, ttl_minutes=self.default_ttl_minutes)
            self._sessions[new_token] = sess
            return sess

    def get_session(self, token: str) -> Optional[Session]:
        with self._lock:
            self._cleanup_expired()
            sess = self._sessions.get(token)
            if sess and not sess.is_expired():
                sess.refresh(self.default_ttl_minutes)
                return sess
            return None

    def purge_session(self, token: str) -> Optional[Set[str]]:
        with self._lock:
            sess = self._sessions.pop(token, None)
            if sess:
                return sess.job_ids
            return None

    def _cleanup_expired(self):
        now = datetime.now(timezone.utc)
        expired = [token for token, sess in self._sessions.items() if now > sess.expires_at]
        for token in expired:
            del self._sessions[token]

session_manager = SessionManager(default_ttl_minutes=60)
