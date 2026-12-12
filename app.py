
from flask import Flask, render_template, request, url_for, redirect
import sqlite3
import os

app = Flask(__name__)


def get_db():
    conn = sqlite3.connect("lifeos.db", timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()

    try:
        with open("schema.sql", "r", encoding="utf-8") as f:
            conn.executescript(f.read())

        with open("sample_data.sql", "r", encoding="utf-8") as f:
            conn.executescript(f.read())

        conn.commit()

    finally:
        conn.close()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


@app.route("/goals")
def goals():
    return render_template("Goals.html")


@app.route("/study")
def study():
    return render_template("Study.html")


@app.route("/Task")
def tasks():
    conn = get_db()

    try:
        tasks = conn.execute(
            "SELECT * FROM Task_Table"
        ).fetchall()

        print("Tasks retrieved:", len(tasks))

    finally:
        conn.close()

    return render_template("Task.html", tasks=tasks)


@app.route("/update_task", methods=["POST"])
def update_task():
    data = request.get_json()

    task_id = data.get("task_id")
    is_completed = data.get("is_completed")

    if task_id is None or is_completed is None:
        return {"error": "Missing task information"}, 400

    conn = get_db()

    try:
        cursor = conn.execute(
            "UPDATE Task_Table SET is_completed = ? WHERE id = ?",
            (is_completed, task_id)
        )

        if cursor.rowcount == 0:
            return {"error": "Task not found"}, 404

        conn.commit()

        return {"success": True}, 200

    except sqlite3.Error as e:
        conn.rollback()
        return {"error": str(e)}, 500

    finally:
        conn.close()


@app.route("/add_task", methods=["POST"])
def add_task():
    data = request.get_json()

    title = data.get("title")
    description_task = data.get("description_task")
    due_date = data.get("due_date")
    start_time = data.get("start_time")

    if not title:
        return {"error": "Task title is required"}, 400

    conn = get_db()

    try:
        conn.execute(
            """INSERT INTO Task_Table
            (title, description_task, due_date, start_time)
            VALUES (?, ?, ?, ?)""",
            (title, description_task, due_date, start_time)
        )

        conn.commit()

        return {
            "success": True,
            "message": "Task added successfully"
        }, 201

    except sqlite3.Error as e:
        conn.rollback()
        return {"error": str(e)}, 500

    finally:
        conn.close()


@app.route("/delete_task", methods=["POST"])
def delete_task():
    data = request.get_json()

    if not data:
        return {"error": "Invalid request"}, 400

    task_id = data.get("task_id")

    if task_id is None:
        return {"error": "Task ID is missing"}, 400

    conn = get_db()

    try:
        cursor = conn.execute(
            "DELETE FROM Task_Table WHERE id = ?",
            (task_id,)
        )

        if cursor.rowcount == 0:
            return {"error": "Task not found"}, 404

        conn.commit()

        return {
            "success": True,
            "message": "Task deleted successfully"
        }, 200

    except sqlite3.Error as e:
        conn.rollback()
        return {"error": str(e)}, 500

    finally:
        conn.close()


if __name__ == "__main__":

    if not os.path.exists("lifeos.db"):
        init_db()

    app.run(debug=True)
