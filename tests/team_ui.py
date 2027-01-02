"""Exercise lecturer and student sessions in the isolated acceptance stack."""
import secrets

from acceptance import button, expect, login, sync_playwright, url


def run(browser):
    teacher = login(browser, "gv")
    dialog = teacher.get_by_role("dialog")
    code = secrets.token_hex(5)
    title = f"Điều phối vận tải thông minh {code}"
    password = secrets.token_urlsafe(14)

    def email(n):
        return f"sv-{code}-{n}@thesis.local"

    def account(n):
        dialog.get_by_label("Họ và tên").fill(f"Nguyễn Ánh Mai {n}")
        dialog.get_by_label("Email", exact=True).fill(email(n))
        dialog.get_by_label("Mật khẩu", exact=True).fill(password)
        button(dialog, "Tạo tài khoản").click()

    def select(n):
        dialog.get_by_label("Tìm sinh viên").fill(email(n))
        choice = dialog.get_by_role("checkbox")
        expect(choice).to_have_count(1)
        choice.press("Space")
        expect(choice).to_be_checked()

    for n in [1, 2, 3, 4]:
        button(teacher, "Tạo tài khoản sinh viên").click()
        expect(dialog.get_by_label("Họ và tên")).to_be_focused()
        account(n)
        expect(dialog).to_have_count(0)

    student = browser.new_page()
    student.goto(url)
    student.fill("#email", email(3))
    student.fill("#password", password)
    button(student, "Đăng nhập").click()
    expect(student.get_by_text("Bạn chưa được phân công đề tài.")).to_be_visible()

    button(teacher, "Tạo đề tài").click()
    name = dialog.get_by_label("Tên đề tài")
    name.fill(title)
    expect(button(dialog, "Tạo đề tài")).to_be_disabled()
    select(1)
    button(dialog, "Tạo tài khoản sinh viên").click()
    account(5)
    expect(name).to_have_value(title)
    expect(dialog.get_by_role("checkbox", checked=True)).to_have_count(2)
    button(dialog, "Tạo đề tài").click()
    expect(dialog).to_have_count(0)
    row = teacher.locator(".tt-project-row").filter(has_text=title)
    expect(row).to_contain_text("2/4")
    teacher.set_viewport_size({"width": 375, "height": 812})
    row.get_by_role("button").click()
    dialog.get_by_label("Tìm sinh viên").fill(email(1))
    expect(dialog.get_by_role("checkbox")).to_have_count(0)
    select(2)
    button(dialog, "Thêm sinh viên").click()
    expect(row).to_contain_text("3/4")
    row.get_by_role("link").click()
    button(teacher, "Thêm sinh viên").click()
    select(3)
    dialog.get_by_label("Tìm sinh viên").fill(email(4))
    expect(dialog.get_by_role("checkbox")).to_be_disabled()
    button(dialog, "Thêm sinh viên").click()
    expect(dialog).to_have_count(0)
    expect(teacher.locator(".tt-members li")).to_have_count(4)
    expect(button(teacher, "Thêm sinh viên")).to_have_count(0)
    student.reload()
    expect(student.get_by_role("heading", name=title)).to_be_visible()
    expect(student.locator(".tt-members li")).to_have_count(4)
    expect(button(student, "Thêm sinh viên")).to_have_count(0)
    expect(button(student, "Thêm công việc")).to_be_visible()
    teacher.goto(url)
    teacher.get_by_label("Tìm đề tài, sinh viên").fill(email(3))
    expect(row).to_contain_text("4/4")
    expect(row.get_by_role("button")).to_have_count(0)
    print("PASS: account, inline creation, 1–4 selections, roster, mobile, student sign-in and search")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        try:
            run(browser)
        finally:
            browser.close()
