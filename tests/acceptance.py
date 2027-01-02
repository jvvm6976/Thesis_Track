from pathlib import Path
from tempfile import TemporaryDirectory
import os
from docx import Document
from playwright.sync_api import sync_playwright, expect

env = dict(line.split("=", 1) for line in Path(".env").read_text(encoding="utf-8").splitlines()
           if line and not line.startswith("#"))
url = "http://127.0.0.1:" + os.getenv("TEST_PORT", "15173")


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def login(browser, who):
    page = browser.new_page(viewport={"width": 1360, "height": 840})
    page.set_default_timeout(12000)
    page.on("pageerror", lambda e: print("Browser error:", e))
    page.goto(url)
    page.fill("#email", who + "@thesis.local")
    page.fill("#password", env["DEMO_PASSWORD"])
    button(page, "Đăng nhập").click()
    page.locator(".app-account").wait_for()
    return page


def confirm(page, action, note=""):
    button(page, action).click()
    dialog = page.get_by_role("dialog")
    if note:
        dialog.locator("textarea").fill(note)
    button(dialog, action).click()
    expect(dialog).to_have_count(0)


def add(page, name):
    button(page, "Thêm công việc").click()
    dialog = page.get_by_role("dialog")
    dialog.locator("input[name=name]").fill(name)
    dialog.locator("input[name=weight]").fill("50")
    dialog.locator("input[name=deadline]").fill("2030-02-15")
    dialog.locator("button[type=submit]").click()
    expect(dialog).to_have_count(0)


def make_files(browser, folder):
    doc = Document()
    doc.add_paragraph("Kết quả bước đầu")
    for n in range(70):
        doc.add_paragraph(f"Dòng {n} trong báo cáo.")
    p = doc.add_table(1, 1).cell(0, 0).paragraphs[0]
    p.add_run("Kết quả ").bold = True
    p.add_run("bước đầu")
    word = folder / "Báo cáo.docx"
    doc.save(word)
    pdf = folder / "Báo cáo.pdf"
    page = browser.new_page()
    page.set_content("<p>Trang đầu</p><p style='break-before:page'>Phương pháp đánh giá</p>")
    page.pdf(path=pdf)
    page.close()
    return word, pdf


def annotate(teacher, student, target, message):
    target.wait_for()
    target.evaluate("el => el.scrollIntoView({block:'center'})")
    teacher.wait_for_timeout(450)
    target.evaluate("""el => {
        const selection = window.getSelection()
        selection.selectAllChildren(el)
        el.dispatchEvent(new PointerEvent('pointerup', {bubbles:true}))
    }""")
    teacher.locator(".rv-quote-btn").click()
    teacher.locator(".rv-compose textarea").fill(message)
    button(teacher, "Gửi nhận xét").click()
    teacher.locator(".rv-thread").get_by_text(message).wait_for()
    student.reload()
    student.locator(".rv-highlight").first.wait_for()
    button(student, "Phóng to").click()
    student.locator(".rv-excerpt").first.click()
    student.wait_for_function("document.querySelector('.rv-scroll').scrollTop > 300")
    expect(student.locator(".rv-highlight").first).to_be_in_viewport()
    expect(student.locator(".rv-highlight").first).to_have_attribute("data-active", "true")


def run(browser, folder):
    word, pdf = make_files(browser, folder)
    sv = login(browser, "sv2")
    gv = login(browser, "gv")
    expect(sv.locator(".tt-empty")).to_be_visible()
    picker = sv.locator("input[aria-label='Chọn tệp kế hoạch tham khảo']")
    for ref in [word, pdf]:
        picker.set_input_files(ref)
        expect(sv.locator(".tt-attachment")).to_have_attribute("title", "Kế hoạch tham khảo – " + ref.name)
    gv.locator(".tt-project").filter(has_text="Gia Huy").click()
    gv.wait_for_url("**/topics/*")
    gv.reload()
    gv.locator(".tt-attachment").click()
    with gv.expect_download() as plan:
        gv.get_by_role("menuitem", name="Tải xuống").click()
    assert plan.value.path().read_bytes() == pdf.read_bytes()
    gv.goto(url)
    add(sv, "Bản nháp")
    sv.locator("button[title='Xóa']").click()
    sv.locator(".tt-dialog button[type=submit]").click()
    expect(sv.locator(".tt-empty")).to_be_visible()
    add(sv, "Báo cáo")
    sv.locator("button[title='Chỉnh sửa']").click()
    sv.fill("input[name=weight]", "100")
    button(sv, "Lưu thay đổi").click()
    expect(sv.locator(".tt-weight")).to_have_text("100%")
    sv.locator(".tt-name a").click()
    sv.locator("input[aria-label='Chọn tài liệu']").set_input_files(word)
    confirm(sv, "Gửi duyệt")
    expect(sv.locator(".rv-status")).to_have_text("Chờ duyệt")
    headers = {"Authorization": "Bearer " + sv.evaluate("sessionStorage.getItem('thesis.session')")}
    topic = sv.request.get(url + "/api/topics", headers=headers).json()[0]
    task = topic["tasks"][0]
    doc_id = task["submittedDocumentId"]
    assert topic["progress"] == 0
    assert sv.request.post(url + f"/api/tasks/{task['id']}/review", headers=headers,
                           data={"documentId": doc_id, "decision": "APPROVED"}).status == 403
    outside = sv.request.post(url + "/api/auth/login", data={
        "email": "sv@thesis.local", "password": env["DEMO_PASSWORD"]
    }).json()["token"]
    for path in [f"documents/{doc_id}/file", f"documents/{doc_id}/comments", f"topics/{topic['id']}/plan/file"]:
        assert sv.request.get(url + "/api/" + path, headers={"Authorization": "Bearer " + outside}).status == 403
    divider = sv.get_by_role("separator", name="Độ rộng vùng tài liệu")
    divider.press("ArrowLeft")
    expect(divider).to_have_attribute("aria-valuenow", "65")
    divider.press("Enter")
    expect(divider).to_have_attribute("aria-valuenow", "70")
    gv.locator(".tt-project").filter(has_text="Gia Huy").click()
    gv.wait_for_url("**/topics/*")
    gv.reload()
    gv.locator(".tt-name a").click()
    target = gv.frame_locator("iframe").locator("td p").last
    annotate(gv, sv, target, "Giải thích thêm kết quả")
    button(sv, "Trả lời").click()
    sv.locator(".rv-compose textarea").fill("Em sẽ bổ sung")
    button(sv, "Gửi nhận xét").click()
    gv.get_by_text("Em sẽ bổ sung").wait_for()
    button(gv, "Giải quyết").click()
    button(gv, "Mở lại").wait_for()
    confirm(gv, "Yêu cầu sửa", "Bổ sung kết quả")
    sv.reload()
    button(sv, "Tải bản mới").wait_for()
    sv.locator("input[aria-label='Chọn tài liệu']").set_input_files(pdf)
    sv.locator(".rv-filename").get_by_text(pdf.name).wait_for()
    confirm(sv, "Gửi duyệt")
    gv.reload()
    button(gv, "Xem bản mới nhất").click()
    gv.locator(".rv-page[data-page='2']").scroll_into_view_if_needed()
    target = gv.locator(".react-pdf__Page__textContent span").filter(has_text="Phương pháp").first
    annotate(gv, sv, target, "Đã đủ nội dung")
    with sv.expect_download() as download:
        button(sv, "Tải xuống").click()
    assert download.value.path().read_bytes() == pdf.read_bytes()
    sv.locator(".rv-version select").select_option(label="Phiên bản 1")
    sv.reload()
    sv.get_by_text("Em sẽ bổ sung").wait_for()
    sv.locator(".rv-highlight[data-resolved=true]").first.wait_for()
    expect(sv.get_by_text("Đã đủ nội dung")).to_have_count(0)
    confirm(gv, "Phê duyệt")
    expect(gv.locator(".rv-status")).to_have_text("Hoàn thành")
    button(gv, "Tài khoản").click()
    gv.get_by_role("menuitem", name="Đăng xuất").click()
    gv.locator("#email").wait_for()
    sv.goto(url)
    expect(sv.get_by_role("progressbar")).to_have_attribute("aria-valuenow", "100")
    print("PASS: plan, CRUD, DOCX, PDF, divider, review, highlights, scroll, zoom, replies, versions, progress, logout")


if __name__ == "__main__":
    with sync_playwright() as pw, TemporaryDirectory() as temp:
        browser = pw.chromium.launch(channel="chrome")
        try:
            run(browser, Path(temp))
        except Exception:
            for i, context in enumerate(browser.contexts):
                for page in context.pages:
                    print(page.url, page.locator("body").inner_text()[:800])
            raise
        finally:
            browser.close()
