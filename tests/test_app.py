import pytest

from app import create_app


@pytest.fixture
def client(tmp_path):
    app = create_app(
        {
            "TESTING": True,
            "DATABASE_PATH": str(tmp_path / "test.db"),
            "LOG_FILE": "",
            "SECRET_KEY": "test",
        }
    )
    return app.test_client()


def send(client, recipient="user@example.com", subject="Тема", body="Текст"):
    return client.post("/", data={"recipient": recipient, "subject": subject, "body": body})


def test_health_ok(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}


def test_form_page_opens(client):
    assert client.get("/").status_code == 200


def test_valid_letter_is_saved(client):
    response = send(client, subject="Привіт")
    assert response.status_code == 302
    journal = client.get("/messages")
    assert "Привіт".encode() in journal.data
    assert b"sent" in journal.data


@pytest.mark.parametrize(
    "recipient, subject, body",
    [
        ("not-an-email", "Тема", "Текст"),
        ("", "Тема", "Текст"),
        ("user@example.com", "", "Текст"),
        ("user@example.com", "Тема", ""),
        ("user@example.com", "x" * 201, "Текст"),
        ("user@example.com", "Тема", "x" * 5001),
    ],
)
def test_invalid_input_is_rejected(client, recipient, subject, body):
    response = send(client, recipient, subject, body)
    assert response.status_code == 400
    assert "У журналі ще немає листів".encode() in client.get("/messages").data


def test_html_is_escaped(client):
    send(client, subject="<script>alert(1)</script>")
    page = client.get("/messages").data
    assert b"<script>alert(1)</script>" not in page
    assert b"&lt;script&gt;" in page


def test_pagination(client):
    for i in range(12):
        send(client, subject=f"Лист {i}")
    assert client.get("/messages?page=2").status_code == 200
    assert "Сторінка 2 з 2".encode() in client.get("/messages?page=2").data


def test_bad_page_number_falls_back(client):
    assert client.get("/messages?page=abc").status_code == 200


def test_unknown_letter_returns_404(client):
    assert client.get("/messages/does-not-exist").status_code == 404
