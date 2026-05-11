# NovaCare Technology - Pill Pulse

Pill Pulse is a static product website and interactive app demo for NovaCare Technology's smart medication management ecosystem. The site presents the product, pricing, app workflow, device sync story, starter kit purchase flow, and a phone-style app simulation for demos.

## Live Pages

- Homepage: `index.html`
- Interactive app demo: `app-demo.html`

## What Is Included

- Premium healthcare-tech landing page
- Product and adherence system sections
- DFMA/product engineering explanation
- INR pricing and starter kit purchase preview
- Support/contact form interaction
- Interactive Pill Pulse app simulator
- Dark/light app demo mode
- Reminder modal with sound triggers
- Device pairing, schedule, reports, alerts, caregiver, and settings screens

## Tech Stack

This project is intentionally lightweight:

- HTML
- CSS
- JavaScript
- Static assets

No build step, package manager, or framework is required.

## Run Locally

From the project folder:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:8080/
```

For the app simulation:

```text
http://127.0.0.1:8080/app-demo.html
```

## Project Structure

```text
.
├── index.html
├── styles.css
├── script.js
├── app-demo.html
├── app-demo.css
├── app-demo.js
└── assets/
    ├── novacare-pill-pulse-logo-cropped.png
    ├── novacare-pill-pulse-logo-reverse.png
    ├── novacare-pill-pulse-logo-transparent.png
    ├── novacare-pill-pulse-mark-transparent.png
    └── pill-pulse-hero.png
```

## Deployment

Because this is a static website, it can be deployed on:

- GitHub Pages
- Vercel
- Netlify
- Any static hosting provider

For GitHub Pages, set the source branch to `main` and root folder `/`.

## Brand Notes

Primary brand direction:

- Clean healthcare interface
- High contrast readability
- Elderly-friendly information hierarchy
- White, navy, blue, and green visual system
- Professional product startup feel

## Roadmap Ideas

- Connect checkout to Razorpay or Stripe
- Add real form handling
- Add app store links and QR code
- Replace mock device states with backend-driven data
- Build production app in Flutter or React Native
- Add caregiver and admin dashboards

## Repository

GitHub: https://github.com/ShubhamGarje99/poeprojectsy
