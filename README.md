# Rana Farrid | AI & Robotics

A responsive portfolio for a Computer Science undergraduate at UET Taxila. Explore detailed project case studies, academic and independent practice, technical skills, education, societies, credentials and contact links.

## Run locally

Serve this directory over HTTP with `python -m http.server 8000`, then open http://localhost:8000. JavaScript modules require an HTTP server. GitHub activity uses the public GitHub API and has an offline fallback.

## Engineering lab

- RouteGrid: A* path planning on an editable grid.
- SignalWatch: rolling sensor anomaly detection and CSV export.
- VisionInspect: thresholding and connected-component image inspection.
- ControlLab: bounded PID simulation and response export.
- RetrieveLab: TF-IDF document retrieval.

The lab projects are interactive reference implementations. They are not validated production robotics systems. ReVora is hosted separately at https://revora-rana-farrid.vercel.app.

## Content

Portfolio information reflects the supplied education, skills, societies and independent practice. Private coursework is described without publishing source or assessment material. No unverified credentials or employment are listed.

## Deployment

Deploy the project root to Vercel with Node.js functions enabled. The included CV is available as a Word document.

## Feedback

The feedback form saves ratings and comments in a private Vercel Blob store connected to the project. It then opens a prefilled WhatsApp chat for the visitor to send. Ratings are aggregated publicly. Comments are private unless the visitor opts in and the owner approves them.

The owner moderation page is `/feedback-admin.html`. Use the production `FEEDBACK_ADMIN_KEY` environment variable from the Vercel project settings to access it. Keep this key private. The Blob store uses Vercel project authentication. The API requires the connected store and the moderation key.
