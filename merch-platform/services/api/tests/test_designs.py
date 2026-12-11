import pytest
from sqlalchemy import text
from sqlalchemy.exc import DBAPIError

from app.modules.designs import print_area
from tests.conftest import auth, png_bytes


def upload(
    client, data=None, name="art.png", mime="image/png", rights=True, user="alice@example.com"
):
    return client.post(
        "/api/v1/designs/upload",
        files={"file": (name, data if data is not None else png_bytes(), mime)},
        data={"rights_confirmed": str(rights).lower(), "title": "My art"},
        headers=auth(user),
    )


def test_upload_png_and_jpeg(client):
    r = upload(client)
    assert r.status_code == 201, r.text
    d = r.json()
    assert d["source"] == "uploaded" and d["asset"]["has_transparency"]
    assert d["asset"]["width"] == 1200 and d["latest_version"] == 1

    r = upload(client, png_bytes(transparent=False, fmt="JPEG"), "a.jpg", "image/jpeg")
    assert r.status_code == 201 and r.json()["asset"]["mime_type"] == "image/jpeg"


def test_upload_requires_rights_confirmation(client):
    assert upload(client, rights=False).status_code == 422


def test_upload_rejects_unsupported_and_spoofed_files(client):
    assert upload(client, b"GIF89a....", "a.gif", "image/gif").status_code == 422
    # Text file claiming to be PNG: validated by content, not by declared type.
    assert upload(client, b"not an image at all", "evil.png").status_code == 422
    gif = png_bytes(fmt="GIF")
    assert upload(client, gif, "x.png").status_code == 422
    assert upload(client, png_bytes(size=(100, 100))).status_code == 422


def test_upload_size_limit(client, monkeypatch):
    from app.config import get_settings

    monkeypatch.setattr(get_settings(), "upload_max_bytes", 1000)
    r = upload(client)
    assert r.status_code == 422 and "limit" in r.json()["detail"]


def test_cross_user_access_prevented(client):
    design_id = upload(client).json()["id"]
    other = auth("mallory@example.com")
    assert client.get(f"/api/v1/designs/{design_id}", headers=other).status_code == 404
    assert (
        client.patch(f"/api/v1/designs/{design_id}", json={"title": "x"}, headers=other).status_code
        == 404
    )
    assert client.delete(f"/api/v1/designs/{design_id}", headers=other).status_code == 404
    assert client.get("/api/v1/designs", headers=other).json() == []


def test_update_list_delete(client):
    design_id = upload(client).json()["id"]
    r = client.patch(f"/api/v1/designs/{design_id}", json={"title": "Renamed"}, headers=auth())
    assert r.json()["title"] == "Renamed"
    assert (
        client.patch(
            f"/api/v1/designs/{design_id}", json={"title": "Nike swoosh"}, headers=auth()
        ).status_code
        == 422
    )
    assert len(client.get("/api/v1/designs", headers=auth()).json()) == 1
    assert client.delete(f"/api/v1/designs/{design_id}", headers=auth()).status_code == 204
    assert client.get(f"/api/v1/designs/{design_id}", headers=auth()).status_code == 404
    assert client.get("/api/v1/designs", headers=auth()).json() == []


def test_versions_are_sequential(client):
    design_id = upload(client).json()["id"]
    for n in (2, 3):
        r = client.post(
            f"/api/v1/designs/{design_id}/versions",
            json={"editor_state": {"text": [{"value": "hello", "size": 48}]}},
            headers=auth(),
        )
        assert r.status_code == 201 and r.json()["version_number"] == n
    versions = client.get(f"/api/v1/designs/{design_id}/versions", headers=auth()).json()
    assert [v["version_number"] for v in versions] == [1, 2, 3]


def test_signed_urls_cannot_be_forged(client):
    url = upload(client).json()["asset"]["url"].replace("http://localhost:8000", "")
    assert client.get(url).status_code == 200
    assert client.get(url[:-4] + "0000").status_code == 403
    path = url.split("?")[0]
    assert client.get(f"{path}?expires=1&sig=abc").status_code == 403


def test_validate_endpoint(client):
    design_id = upload(client).json()["id"]
    r = client.post(
        f"/api/v1/designs/{design_id}/validate", json={"category": "tshirt"}, headers=auth()
    )
    assert r.status_code == 200
    body = r.json()
    assert body["print_ready"] is False  # 1200px across a 12in print area is ~100 DPI
    assert any(i["code"] == "low_resolution" for i in body["issues"])


# ---- pure print-area rules ----


def test_print_area_resolution_bands():
    assert print_area.check(4800, 4800, True, "tshirt")["print_ready"]
    marginal = print_area.check(2000, 2000, True, "mug")
    assert marginal["print_ready"] and marginal["issues"] == []
    low = print_area.check(1024, 1024, True, "tshirt")
    assert not low["print_ready"] and low["effective_dpi"] == 91


def test_print_area_bounds():
    inside = print_area.check(4800, 4800, True, "tshirt", print_area.Placement(0.5, 0.5, 0.5))
    assert inside["print_ready"]
    outside = print_area.check(4800, 4800, True, "tshirt", print_area.Placement(0.5, 0.95, 0.5))
    assert any(i["code"] == "outside_print_area" for i in outside["issues"])
    edge = print_area.check(4800, 4800, True, "tshirt", print_area.Placement(0.5, 0.74, 0.5))
    assert any(i["code"] == "outside_safe_region" for i in edge["issues"])


def test_earnings_ledger_is_append_only(sessions):
    with sessions() as db:
        db.execute(
            text(
                "INSERT INTO users (auth_subject, email) VALUES ('s', 'l@example.com');"
                "INSERT INTO creator_profiles (user_id, display_name) "
                "SELECT id, 'C' FROM users WHERE email='l@example.com';"
                "INSERT INTO earnings_ledger (creator_id, entry_type, bucket, amount_minor) "
                "SELECT id, 'adjustment', 'pending', 400 FROM creator_profiles;"
            )
        )
        db.commit()
        with pytest.raises(DBAPIError, match="append-only"):
            db.execute(text("UPDATE earnings_ledger SET amount_minor = 0"))
        db.rollback()
        with pytest.raises(DBAPIError, match="append-only"):
            db.execute(text("DELETE FROM earnings_ledger"))
        db.rollback()
