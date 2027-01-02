"""Run with python tests/teams.py against the isolated tests/compose.yaml stack."""
import json
import secrets
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def api(token, path, body=None, expected=(200,), method=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    data = json.dumps(body).encode() if body is not None else None
    req = Request("http://127.0.0.1:15173/api" + path, data, headers, method=method)
    try:
        response = urlopen(req, timeout=15)
    except HTTPError as error:
        response = error
    with response:
        assert response.status in expected, f"{req.get_method()} {path}: {response.status}, expected {expected}"
        result = json.load(response)
        if response.status >= 400:
            assert result["message"]
        return result


def race(call, values):
    start = Barrier(2, timeout=5)

    def attempt(value):
        start.wait()
        return call(value)

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(attempt, values))
    assert sum("id" in result for result in results) == 1, "Expected exactly one successful allocation"


def members(topic):
    students = topic["students"]
    assert all(user["role"] == "STUDENT" for user in students)
    ids = {user["id"] for user in students}
    assert len(ids) == len(students)
    return ids


def run():
    password = next(line.split("=", 1)[1] for line in Path(".env").read_text(encoding="utf-8").splitlines()
                    if line.startswith("DEMO_PASSWORD="))
    session = api(None, "/auth/login", {"email": "gv@thesis.local", "password": password})
    lecturer = session["token"]
    teacher_id = session["user"]["id"]
    batch = secrets.token_hex(6)
    student_password = secrets.token_urlsafe(16)

    def account(i):
        return {"fullName": f"Sinh viên {i}", "email": f"{batch}-{i}@thesis.local", "password": student_password}

    def available():
        users = api(lecturer, "/students/available")
        assert all(u["role"] == "STUDENT" for u in users)
        return {u["id"] for u in users}

    def create(ids, expected=(201,)):
        return api(lecturer, "/topics", {"name": f"Đề tài {batch} {secrets.token_hex(3)}", "studentIds": ids}, expected)

    students = [api(lecturer, "/students", account(i), (201,)) for i in range(10)]
    assert all(set(s) == {"id", "fullName", "email", "role"} and s["role"] == "STUDENT" for s in students)
    ids = [s["id"] for s in students]
    assert len(set(ids)) == len(ids) and set(ids) <= available()
    api(lecturer, "/students", {**account(0), "email": account(0)["email"].upper()}, (409,))
    api(lecturer, "/students", {**account(10), "password": "short"}, (400,))
    student = api(None, "/auth/login", {"email": students[2]["email"], "password": student_password})["token"]
    assert api(student, "/topics") == []
    api(student, "/students/available", expected=(403,))
    api(student, "/students", account(10), (403,))
    api(student, "/topics", {"name": "Tự tạo", "studentIds": ids[:1]}, (403,))

    for invalid in ([], ids[:5], [ids[0], ids[0]], [ids[0], teacher_id]):
        create(invalid, (400,))
    group = create(ids[:1])
    assert members(group) == {ids[0]} and group["lecturer"]["id"] == teacher_id
    full = create(ids[5:9])
    assert members(full) == set(ids[5:9])
    path = f"/topics/{group['id']}"
    api(student, path, expected=(403,))
    api(student, path + "/students", {"studentIds": [ids[2]]}, (403,))
    create([ids[2], ids[0]], (409,))
    for invalid in ([], [ids[2], ids[2]], [ids[2], teacher_id], [ids[2], ids[0]], [ids[2], ids[5]], ids[1:5]):
        api(lecturer, path + "/students", {"studentIds": invalid}, (400, 409))
    assert members(api(lecturer, path)) == {ids[0]}
    assert set(ids) & available() == {ids[1], ids[2], ids[3], ids[4], ids[9]}

    # A newly added student gets the same rights as the original members.
    added = api(lecturer, path + "/students", {"studentIds": ids[1:3]})
    assert members(added) == set(ids[:3])
    assert [t["id"] for t in api(student, "/topics")] == [group["id"]]
    task = {"name": "Đề cương", "weight": 100, "deadline": "2030-04-01"}
    created = api(student, path + "/tasks", task, (201,))
    peer = api(None, "/auth/login", {"email": students[0]["email"], "password": student_password})["token"]
    api(peer, f"/tasks/{created['id']}", {**task, "name": "Báo cáo"}, method="PATCH")
    assert api(student, path)["tasks"][0]["name"] == "Báo cáo"
    api(student, f"/topics/{full['id']}/tasks", task, (403,))

    # Two requests compete for the last place, then two new topics compete for one student.
    race(lambda uid: api(lecturer, path + "/students", {"studentIds": [uid]}, (200, 400, 409)), ids[3:5])
    final = members(api(lecturer, path))
    assert len(final) == 4 and set(ids[:3]) < final <= set(ids[:5])
    remaining = set(ids[:5]) - final
    assert (set(ids) & available()) == remaining | {ids[9]}
    api(lecturer, path + "/students", {"studentIds": list(remaining)}, (400, 409))
    race(lambda uid: create([uid], (201, 409)), [ids[9], ids[9]])
    topics = [t for t in api(lecturer, "/topics") if batch in t["name"]]
    assert len(topics) == 3 and sum(ids[9] in members(t) for t in topics) == 1
    assert set(ids) & available() == remaining
    create(list(remaining))
    print("PASS: lecturer accounts, team permissions, capacity, atomic assignment and concurrent requests")


if __name__ == "__main__":
    run()
