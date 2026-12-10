# Shivar app checks (Playwright)

Opens the Shivar app in a robot Android phone and a robot iPhone, logs in to
DEMO mode (9999999999 / PIN 1234) and checks:

1. Login works and home opens
2. Every screen opens with no errors (screenshots saved in shots/)
3. Title bars are centred and not oversized
4. Phone back button goes back instead of closing the app
5. Login is remembered after reopening
6. Nothing spills off the right edge of the phone
7. Icons, manifest, background photo and offline worker are live, and
   index.html and sw.js carry the same version (catches a half upload)

Demo mode only - it never touches real retailers, orders or the Google Sheets.

## Run on your Mac
    npm install
    npx playwright install
    npm test              # all checks, both phones (about 2 minutes)
    npm run test:watch    # watch it run in a visible browser
    npm run report        # open the results page
