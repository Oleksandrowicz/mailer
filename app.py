"""Mailer-модуль: форма, імітація відправки e-mail та журнал «відправлених» листів.

Реальна відправка не виконується: лист зберігається в базі даних зі статусом
«sent», а подія записується в лог-файл.
"""
import logging
import os
import re
import sqlite3
import uuid
from contextlib import closing
from datetime import datetime, timezone
from logging.handlers import RotatingFileHandler

from dotenv import load_dotenv
from flask import Flask, current_app, flash, jsonify, redirect, render_template, request, url_for

load_dotenv()

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MAX_EMAIL = 254
MAX_SUBJECT = 200
MAX_BODY = 5000
PER_PAGE = 10


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.update(
        SECRET_KEY=os.environ.get("SECRET_KEY", "dev-only-change-me"),
        DATABASE_PATH=os.environ.get("DATABASE_PATH", "mailer.db"),
        LOG_FILE=os.environ.get("LOG_FILE", "logs/mailer.log"),
    )
    if test_config:
        app.config.update(test_config)

    setup_logging(app)
    init_db(app)
    register_routes(app)
    app.logger.info("Mailer-модуль запущено")
    return app


# ---------- логування ----------

def setup_logging(app):
    formatter = logging.Formatter("%(asctime)s %(levelname)s %(message)s")
    app.logger.handlers.clear()
    app.logger.setLevel(logging.INFO)

    console = logging.StreamHandler()
    console.setFormatter(formatter)
    app.logger.addHandler(console)

    log_file = app.config.get("LOG_FILE")
    if log_file:
        folder = os.path.dirname(log_file)
        if folder:
            os.makedirs(folder, exist_ok=True)
        file_handler = RotatingFileHandler(
            log_file, maxBytes=1_000_000, backupCount=3, encoding="utf-8"
        )
        file_handler.setFormatter(formatter)
        app.logger.addHandler(file_handler)


# ---------- база даних ----------

def db_connect():
    conn = sqlite3.connect(current_app.config["DATABASE_PATH"])
    conn.row_factory = sqlite3.Row
    return conn


def init_db(app):
    with app.app_context():
        with closing(db_connect()) as conn, conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS messages (
                    id TEXT PRIMARY KEY,
                    recipient TEXT NOT NULL,
                    subject TEXT NOT NULL,
                    body TEXT NOT NULL,
                    status TEXT NOT NULL,
                    sent_at TEXT NOT NULL
                )
                """
            )


# ---------- валідація ----------

def validate(recipient, subject, body):
    errors = []
    if not recipient:
        errors.append("Вкажіть e-mail отримувача.")
    elif len(recipient) > MAX_EMAIL or not EMAIL_RE.match(recipient):
        errors.append("E-mail отримувача має неправильний формат.")
    if not subject:
        errors.append("Вкажіть тему листа.")
    elif len(subject) > MAX_SUBJECT:
        errors.append(f"Тема не може бути довшою за {MAX_SUBJECT} символів.")
    if not body:
        errors.append("Напишіть текст листа.")
    elif len(body) > MAX_BODY:
        errors.append(f"Текст не може бути довшим за {MAX_BODY} символів.")
    return errors


# ---------- маршрути ----------

def register_routes(app):
    @app.route("/", methods=["GET", "POST"])
    def index():
        if request.method == "GET":
            return render_template("index.html", form={})

        form = {
            "recipient": request.form.get("recipient", "").strip(),
            "subject": request.form.get("subject", "").strip(),
            "body": request.form.get("body", "").strip(),
        }
        errors = validate(**form)
        if errors:
            for error in errors:
                flash(error, "error")
            app.logger.warning("Лист не прийнято: помилок валідації %d", len(errors))
            return render_template("index.html", form=form), 400

        message_id = str(uuid.uuid4())
        sent_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        try:
            with closing(db_connect()) as conn, conn:
                conn.execute(
                    "INSERT INTO messages (id, recipient, subject, body, status, sent_at) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (message_id, form["recipient"], form["subject"], form["body"], "sent", sent_at),
                )
        except sqlite3.Error:
            app.logger.exception("Помилка збереження листа")
            flash("Не вдалося зберегти лист. Спробуйте ще раз.", "error")
            return render_template("index.html", form=form), 500

        app.logger.info("Лист %s: імітацію відправки виконано", message_id)
        flash("Лист додано до журналу зі статусом «відправлено».", "success")
        return redirect(url_for("index"))

    @app.route("/messages")
    def messages():
        try:
            page = max(int(request.args.get("page", 1)), 1)
        except ValueError:
            page = 1
        with closing(db_connect()) as conn:
            total = conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0]
            rows = conn.execute(
                "SELECT id, recipient, subject, status, sent_at FROM messages "
                "ORDER BY sent_at DESC, rowid DESC LIMIT ? OFFSET ?",
                (PER_PAGE, (page - 1) * PER_PAGE),
            ).fetchall()
        pages = max((total + PER_PAGE - 1) // PER_PAGE, 1)
        return render_template("messages.html", rows=rows, page=page, pages=pages, total=total)

    @app.route("/messages/<message_id>")
    def message_detail(message_id):
        with closing(db_connect()) as conn:
            row = conn.execute(
                "SELECT * FROM messages WHERE id = ?", (message_id,)
            ).fetchone()
        if row is None:
            return render_template("not_found.html"), 404
        return render_template("message.html", m=row)

    @app.route("/health")
    def health():
        try:
            with closing(db_connect()) as conn:
                conn.execute("SELECT 1")
        except sqlite3.Error:
            app.logger.error("Перевірка стану: база даних недоступна")
            return jsonify(status="error"), 503
        return jsonify(status="ok")


if __name__ == "__main__":
    create_app().run(
        host="127.0.0.1",
        port=5000,
        debug=os.environ.get("FLASK_DEBUG") == "1",
    )
