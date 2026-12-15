"""Exercise configured enquiry delivery with a local Vite server and mocked requests only."""
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'analysis/scripts/.deps'))
from playwright.sync_api import expect, sync_playwright

BASE = 'http://127.0.0.1:5190'
ENDPOINT = 'https://api.web3forms.com/submit'
DUMMY_KEY = 'local-mock-only'
SUCCESS = 'Your enquiry has been sent to Techno World.'


def configure(route):
    """Replace the browser's key lookup without changing any source or environment file."""
    if not route.request.url.startswith(BASE + '/src/contactConfig.js'):
        return route.abort()
    response = route.fetch(max_redirects=0)
    source = response.text()
    key = 'import.meta.env.VITE_WEB3FORMS_ACCESS_KEY'
    assert response.ok and source.count(key) == 1, 'Expected the local Vite contact configuration'
    route.fulfill(response=response, body=source.replace(key, repr(DUMMY_KEY)))


def check_delivery(browser):
    context = browser.new_context(service_workers='block', reduced_motion='reduce')
    pending = []
    unexpected = []
    errors = []

    def intercept(route):
        request = route.request
        if request.url.startswith(BASE + '/') and request.method == 'GET':
            return route.continue_()
        if request.url == ENDPOINT and request.method == 'POST':
            # Keep the response pending until the test checks the UI and payload.
            pending.append(route)
            return
        unexpected.append((request.method, urlparse(request.url).hostname))
        route.abort()

    context.route('**/*', intercept)
    context.route_web_socket('**/*', lambda socket: None)
    page = context.new_page()
    page.route('**/src/contactConfig.js*', configure)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(15000)
    page.goto(BASE + '/contact?product=led-running-display')
    form = page.locator('#enquiry')
    submit = form.get_by_role('button', name='Send enquiry', exact=True)
    status = form.locator(':scope > [role="status"]')
    draft = form.get_by_label('Prepared enquiry')
    expect(submit).to_be_enabled()
    form.get_by_label('Your name').fill('Test customer')
    form.get_by_label('Mobile number').fill('0000000000')
    form.get_by_label('Email address').fill('sample@example.invalid')
    form.get_by_label('Size or dimensions').fill('6 x 2 ft')
    form.get_by_label('Quantity').fill('4')
    form.get_by_label('Requirements').fill('Outdoor sign for a shop')
    expected = '\n'.join([
        'Quotation request for Techno World', '', 'LED Running Display (2859248255312)',
        'Size: 6 x 2 ft', 'Quantity: 4', '', 'Outdoor sign for a shop', '',
        'Test customer', '0000000000', 'sample@example.invalid'
    ])
    for case in ('success', 'refused', 'server error', 'offline'):
        with page.expect_request(ENDPOINT):
            submit.click()
        expect(status).to_have_text('Sending enquiry…')
        expect(form.get_by_role('button', name='Sending…')).to_be_disabled()
        assert len(pending) == 1, 'Expected exactly one intercepted POST'
        route = pending.pop()
        payload = route.request.post_data_json
        assert payload['access_key'] == DUMMY_KEY, 'Expected only the test key'
        assert payload['name'] == 'Test customer'
        assert payload['contact'] == '0000000000'
        assert payload['email'] == 'sample@example.invalid'
        assert payload['subject'] == 'Techno World product enquiry'
        assert payload['message'] == expected
        if case == 'offline':
            route.abort('internetdisconnected')
        else:
            route.fulfill(status=503 if case == 'server error' else 200,
                          headers={'Access-Control-Allow-Origin': BASE},
                          json={'success': case != 'refused'})
        expect(submit).to_be_enabled()
        if case == 'success':
            expect(status).to_have_text(SUCCESS)
            expect(draft).to_have_count(0)
        else:
            expect(status).to_contain_text('could not confirm delivery')
            expect(form.get_by_text(SUCCESS, exact=True)).to_have_count(0)
            expect(draft).to_have_value(expected)
            link = form.get_by_role('link', name='Open email draft').get_attribute('href')
            assert parse_qs(urlparse(link).query)['body'] == [expected]
        expect(page.locator('a[href*="wa.me"], a[href*="whatsapp"]')).to_have_count(0)
        print('PASS mocked Web3Forms', case)
    assert not (pending or unexpected or errors), (len(pending), unexpected, errors)
    context.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=[
            '--disable-background-networking',
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
        ])
        try:
            check_delivery(browser)
        finally:
            browser.close()
