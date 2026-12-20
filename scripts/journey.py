"""Exercise the local mobile quotation flow without contacting an external service."""
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'analysis/scripts/.deps'))
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173'
assert urlparse(base).hostname in {'localhost', '127.0.0.1', '::1'}

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    page.set_default_timeout(20000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda route: (
        route.continue_() if route.request.url.startswith(base + '/') else route.abort()
    ))

    def prepare_message():
        form = page.locator('#enquiry')
        form.get_by_label('Your name').fill('Preview')
        form.get_by_label('Mobile number').fill('12')
        button = form.get_by_role('button', name='Prepare enquiry', exact=True)
        button.click()
        assert not form.get_by_label('Mobile number').evaluate('(field) => field.validity.valid')
        form.get_by_label('Mobile number').fill('9123456789')
        form.get_by_label('Email address').fill('preview@example.com')
        button.click()
        assert 'Nothing has been sent' in form.locator('p[role=status]').first.inner_text()
        assert page.locator('a[href*="wa.me"]').count() == 0
        message = form.get_by_label('Prepared enquiry').input_value()
        mail = urlparse(form.get_by_role('link', name='Open email draft').get_attribute('href'))
        assert mail.scheme == 'mailto' and mail.path == 'technoworld8961@gmail.com'
        assert parse_qs(mail.query)['body'] == [message]
        return message

    page.goto(base + '/products')
    page.locator('#catalog-search').fill('LED Running Display')
    page.get_by_role('button', name='Quick view LED Running Display', exact=True).click()
    page.get_by_role('dialog').get_by_role('button', name='Add to quote basket', exact=True).click()
    page.keyboard.press('Escape')
    page.goto(base + '/quote')
    page.get_by_role('button', name='Remove LED Running Display', exact=True).wait_for()
    page.get_by_label('Add a product to your basket').select_option('reception-logo-signage')
    page.get_by_role('button', name='Remove Reception Logo Signage', exact=True).wait_for()
    page.locator('input[name="sizeled-running-display"]').fill('8 x 2 ft')
    page.locator('input[name="quantityreception-logo-signage"]').fill('3')
    ready = prepare_message()
    assert all(t in ready for t in ['LED Running Display', '8 x 2 ft', 'Reception Logo Signage', 'Quantity: 3'])
    page.get_by_role('button', name='Remove Reception Logo Signage', exact=True).click()
    assert page.get_by_label('Prepared enquiry').count() == 0

    page.goto(base + '/contact?product=reception-logo-signage')
    page.get_by_role('button', name='Remove Reception Logo Signage', exact=True).wait_for()
    ready = prepare_message()
    assert 'Reception Logo Signage' in ready and 'LED Running Display' not in ready

    page.goto(base + '/simulator')
    page.get_by_label('Display message').fill('OPEN TODAY')
    page.get_by_label('Pixel pitch').select_option('6')
    page.get_by_role('button', name='Green', exact=True).click()
    page.get_by_label('Direction').select_option('right')
    page.get_by_role('button', name='Request this board').click()
    page.wait_for_url('**/contact?board=*')
    preview = page.locator('textarea[name=requirement]').input_value()
    assert 'OPEN TODAY' in preview, preview
    page.get_by_label('Include saved products').check()
    ready = prepare_message()
    assert all(t in ready for t in ['P6', 'OPEN TODAY', 'Green', 'right', 'LED Running Display'])
    page.get_by_role('button', name='Dark mode', exact=True).click()
    selected = page.locator('html').get_attribute('data-theme')
    assert selected == 'dark'
    page.reload()
    page.get_by_role('button', name='Light mode', exact=True).wait_for()
    assert selected == page.locator('html').get_attribute('data-theme')
    assert not errors, errors
    browser.close()
    print('PASS mobile catalogue, quick view, saved and direct quotes, validation, simulator transfer and theme.')
