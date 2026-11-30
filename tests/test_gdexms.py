# test_gdexms.py

def test_import():
   import gdex_python_gdexms
   assert gdex_python_gdexms.__version__


def test_healthz():
   from gdex_python_gdexms.app import create_app
   client = create_app({"TESTING": True}).test_client()
   resp = client.get("/healthz")
   assert resp.status_code == 200
   assert resp.get_json()["status"] == "ok"


def test_security_headers():
   from gdex_python_gdexms.app import create_app
   client = create_app({"TESTING": True}).test_client()
   resp = client.get("/healthz")
   assert resp.headers["X-Frame-Options"] == "SAMEORIGIN"
   assert resp.headers["X-Content-Type-Options"] == "nosniff"
   assert resp.headers["Referrer-Policy"] == "same-origin"
   assert "Strict-Transport-Security" not in resp.headers          # plain http (local dev)
   resp = client.get("/healthz", headers={"X-Forwarded-Proto": "https"})   # behind the ingress
   assert resp.headers["Strict-Transport-Security"] == "max-age=31536000"
