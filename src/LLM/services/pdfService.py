from playwright.sync_api import sync_playwright
from pathlib import Path
from playwright.sync_api import sync_playwright
from pathlib import Path


def html_to_pdf(html: str, doc_title: str, email):
    desktop_path = Path.home() / "Desktop"
    folder_path = desktop_path / f"Mango-AI-Documents-{email}"
    folder_path.mkdir(parents=True, exist_ok=True)

    safe_title = "".join(c for c in str(doc_title) if c.isalnum() or c in " _-").strip()
    if not safe_title:
        safe_title = "document"

    pdf_path = folder_path / f"{safe_title}.pdf"

    counter = 1
    while pdf_path.exists():
        pdf_path = folder_path / f"{safe_title}_{counter}.pdf"
        counter += 1

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=[
                "--disable-blink-features=AutomationControlled",
                "--no-sandbox"
            ]
        )

        context = browser.new_context(
            viewport={"width": 1280, "height": 720},
            device_scale_factor=2
        )

        page = context.new_page()
        page.emulate_media(media="print")
        page.set_content(html, wait_until="networkidle")
        page.wait_for_function("document.fonts && document.fonts.status === 'loaded'")
        page.wait_for_timeout(500)

        page.evaluate("""
            async () => {
                if (document.fonts) {
                    await document.fonts.ready;
                }
            }
        """)

        page.pdf(
            path=str(pdf_path),
            format="A4",
            print_background=True,
            prefer_css_page_size=True,
            scale=1,
            display_header_footer=False,
            margin={
                "top": "18mm",
                "bottom": "18mm",
                "left": "15mm",
                "right": "15mm"
            }
        )

        context.close()
        browser.close()

    return {
        "title": pdf_path.name,
        "path": str(pdf_path)
    }