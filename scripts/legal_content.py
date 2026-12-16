#!/usr/bin/env python3
"""Bespoke domain-specific legal pages for CropMyImage."""

ABOUT_HTML = """
<section class="legal-hero-split">
  <div>
    <h1>About CropMyImage Studio</h1>
    <p>CropMyImage is an independent browser-first image geometry workspace created by <a href="https://akshaypimple8805.github.io/" target="_blank" rel="noopener">Akshay Pimple</a> so photographers, product teams, students, and everyday users can crop pictures, clip transparent circle avatars, blur private screenshots, and bundle batch ZIP exports without surrendering files to remote servers.</p>
    <p>Most online croppers force multi-megabyte uploads across slow connections, insert watermarks, or bury simple 1:1 and 16:9 ratio locks behind paid plans. CropMyImage runs every pixel transformation inside your local browser tab at native hardware speed.</p>
    <p><strong>Creator:</strong> <a href="https://akshaypimple8805.github.io/" target="_blank" rel="noopener">Akshay Pimple</a> | <a href="https://github.com/akshaypimple8805" target="_blank" rel="noopener">GitHub</a> &middot; <strong>Last updated:</strong> December 15, 2026</p>
  </div>
  <div class="legal-panel">
    <h2>Studio Verification Summary</h2>
    <p><strong>Execution Model:</strong> 100% Client-Side HTML5 Canvas 2D</p>
    <p><strong>Max Batch Queue:</strong> 20 files per ZIP or PDF run</p>
    <p><strong>Supported Masks:</strong> Rect, Circle, Oval, Rounded, Star, Heart, Hexagon</p>
    <p><strong>Corrections SLA:</strong> 24 to 48 hours via kpimple234+crop@gmail.com</p>
  </div>
</section>

<section class="bento-grid">
  <div class="bento-card">
    <h2>1. HTML5 2D Canvas Pixel Engine</h2>
    <p>Every drag handle, X/Y/W/H coordinate edit, 90-degree rotation, horizon straightening matrix, and Auto-Trim border scan operates on direct RGBA ImageData arrays inside browser RAM without server round-trips.</p>
  </div>
  <div class="bento-card">
    <h2>2. Anti-Aliased Vector Alpha Clipping</h2>
    <p>Circle, Oval, Rounded Square, Star, Heart, and Hexagon modes apply smooth canvas path clipping over transparent alpha layers, preserving clean anti-aliased edges for PNG and WebP exports.</p>
  </div>
  <div class="bento-card">
    <h2>3. Pure JavaScript ZIP &amp; PDF Builders</h2>
    <p>Multi-file batch exports assemble uncompressed PKZIP containers and RGB PDF 1.4 documents entirely in client memory, removing third-party CDN script bloat and upload wait times.</p>
  </div>
</section>

<section class="legal-panel">
  <h2>Engineering Methodology &amp; Verification Benchmarks</h2>
  <p>Before each release, core geometry functions (<code>parseRatio</code>, <code>clampCropRect</code>, <code>computeFitScale</code>, <code>computeAutoTrimBounds</code>, <code>computeNoCropSquare</code>, and PKZIP/PDF byte headers) are verified via automated Node.js unit tests and visual desktop/mobile viewport checks.</p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Subsystem</th><th>Verification Scope</th><th>Known Accuracy Limits</th></tr>
      </thead>
      <tbody>
        <tr><td>Canvas Transform &amp; Crop</td><td>Clamped source bounds, minimum 8x8 px guard, locked ratio math</td><td>Browser canvas size caps (typically 4096 px max edge on mobile)</td></tr>
        <tr><td>Screenshot Redaction</td><td>Irreversible mosaic pixelation and solid #111827 fill baked into export</td><td>Applies only where brush strokes are drawn by the user</td></tr>
        <tr><td>Preset DPI Ratios</td><td>300 DPI pixel equivalents (US 2x2 = 600x600 px, India 3.5x4.5cm = 413x531 px)</td><td>Official portal compression or photo lighting rules still apply</td></tr>
        <tr><td>Monetization &amp; Editorial</td><td>Non-intrusive Google AdSense placements isolated below interactive canvas</td><td>Corrections and bug reports reviewed within 24 to 48 hours</td></tr>
      </tbody>
    </table>
  </div>
</section>
"""

CONTACT_HTML = """
<section class="legal-panel">
  <h1>Contact CropMyImage Support</h1>
  <p>Have a bug report about circle alpha transparency, Safari clipboard paste, preset dimensions, or a feature request for the crop studio? Reach us worldwide at <strong>kpimple234+crop@gmail.com</strong>. We respond within <strong>24 to 48 hours</strong> globally.</p>
  <p><strong>Last updated:</strong> December 15, 2026</p>
</section>

<div class="checklist-split">
  <section class="legal-panel">
    <h2>Pre-Flight Bug Checklist</h2>
    <p>Sharing a few concrete details helps reproduce canvas or clipboard behavior quickly:</p>
    <ul>
      <li><strong>Studio Tab Used:</strong> Rect &amp; Presets, Circle &amp; Shapes, Screenshot &amp; Redact, or Batch Crop (ZIP).</li>
      <li><strong>Image Format &amp; Resolution:</strong> Example: 4000x3000 JPG, transparent PNG, or clipboard screenshot.</li>
      <li><strong>Device &amp; Browser:</strong> Example: iPhone 16 Safari, Android Chrome, Windows 11 Edge, or macOS Chrome.</li>
      <li><strong>Export Target:</strong> Format selected (PNG, JPG, WebP, AVIF, PDF) and any console or download symptom.</li>
    </ul>
    <p><strong>Direct Email:</strong> <a href="mailto:kpimple234+crop@gmail.com">kpimple234+crop@gmail.com</a></p>
    <button id="btn-copy-email" class="btn-secondary" type="button">Copy Support Email</button>
    <p id="copy-email-status" aria-live="polite" style="margin-top:8px;font-size:0.86rem;color:var(--accent);"></p>
  </section>

  <section class="legal-panel">
    <h2>Send Feedback or Bug Report</h2>
    <form id="contact-form" class="contact-form">
      <div>
        <label class="field-label" for="cf-name">Your Name</label>
        <input id="cf-name" class="studio-input" type="text" required placeholder="Alex Morgan">
      </div>
      <div>
        <label class="field-label" for="cf-topic">Topic</label>
        <select id="cf-topic" class="studio-select">
          <option value="Bug Report">Canvas / Export Bug Report</option>
          <option value="Preset Request">New Aspect Ratio or Passport Preset</option>
          <option value="Translation Fix">Language Translation Correction</option>
          <option value="General Feedback">General Feedback</option>
        </select>
      </div>
      <div>
        <label class="field-label" for="cf-msg">Details (Please do not attach private IDs)</label>
        <textarea id="cf-msg" class="studio-input" required placeholder="Describe your browser, mode tab, and what happened..."></textarea>
      </div>
      <button type="submit" class="btn-primary">Open Email Draft</button>
      <p id="cf-status" aria-live="polite" style="margin:0;font-size:0.86rem;color:var(--muted);"></p>
    </form>
  </section>
</div>
"""

PRIVACY_HTML = """
<section class="legal-panel">
  <h1>Privacy Policy for CropMyImage</h1>
  <p>CropMyImage is engineered around local client-side image processing. Your photographs, profile pictures, ID scans, and clipboard screenshots remain strictly inside your browser's local memory and are never uploaded to our servers. <strong>Last updated:</strong> December 15, 2026.</p>
</section>

<section class="legal-panel">
  <h2>Data Lifecycle &amp; Storage Matrix</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Data Category</th><th>Where Processed</th><th>Retention &amp; Server Transmission</th></tr>
      </thead>
      <tbody>
        <tr><td>Dropped or Browsed Images</td><td>Local HTML5 Canvas RAM on your device</td><td>Zero server upload; cleared immediately when tab closes or Clear is clicked</td></tr>
        <tr><td>Clipboard Screenshots (Ctrl+V)</td><td>Read in browser only on paste event or Paste button click</td><td>Never stored remotely or logged; discarded on page unload</td></tr>
        <tr><td>Theme Preference (Day / Night)</td><td>Browser <code>localStorage</code> key (<code>cmi_theme_v1</code>)</td><td>Stays locally in your browser; removable anytime via site data settings</td></tr>
        <tr><td>Advertising Cookies (Google AdSense)</td><td>Third-party ad partners (where ads are enabled)</td><td>Governed by Google Privacy &amp; Ad personalization settings below</td></tr>
      </tbody>
    </table>
  </div>
</section>

<section class="legal-panel">
  <h2>Google AdSense &amp; Partner Cookie Disclosures</h2>
  <p>We use Google AdSense to keep CropMyImage 100% free with zero watermarks or batch paywalls. Third-party vendors, including Google, use cookies to serve ads based on a visitor's prior visits to this website or other websites on the internet.</p>
  <p>Google's use of advertising cookies enables it and its partners to serve ads to users based on their visits to this site and other sites. You can opt out of personalized advertising anytime by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ad Settings</a>, and you can review how Google uses information from partner sites at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">How Google uses information from sites or apps that use our services</a>.</p>
</section>

<section class="bento-grid">
  <div class="bento-card">
    <h2>GDPR / EEA &amp; UK Rights</h2>
    <p>Visitors in the European Economic Area and the United Kingdom have the right to request access, correction, erasure, or restriction of personal data, and to withdraw ad consent at any time. Because CropMyImage stores zero uploaded images, no server-side image deletion is needed.</p>
  </div>
  <div class="bento-card">
    <h2>CCPA / CPRA (California)</h2>
    <p>California residents have the right to know what categories of data are collected and to opt out of cross-context behavioral advertising. CropMyImage does not sell personal images or user uploads.</p>
  </div>
  <div class="bento-card">
    <h2>COPPA Children's Privacy</h2>
    <p>CropMyImage is not directed to children under age 13 and does not knowingly collect personal information from children under 13. Parents or guardians may contact <a href="mailto:kpimple234+crop@gmail.com">kpimple234+crop@gmail.com</a> for questions.</p>
  </div>
</section>
"""

DISCLAIMER_HTML = """
<section class="legal-panel">
  <h1>Disclaimer</h1>
  <p><strong>Last updated:</strong> December 15, 2026</p>
  <div class="callout-box">
    <p><strong>Utility Scope Notice:</strong> CropMyImage is a client-side pixel cropping, shape masking, and screenshot formatting utility provided on an "as is" basis. Users remain responsible for verifying that exported files satisfy third-party portal, print, or compliance requirements.</p>
  </div>
</section>

<section class="legal-panel">
  <h2>Technical Boundaries &amp; Non-Affiliation Matrix</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Area</th><th>What CropMyImage Handles</th><th>User Verification Responsibility</th></tr>
      </thead>
      <tbody>
        <tr><td>Passport, Visa &amp; ID Presets</td><td>Provides 600x600 px (2x2 in), 413x531 px (3.5x4.5 cm), and 213x213 px canvas presets</td><td>Confirm lighting, plain background, head height, and latest government portal rules before filing</td></tr>
        <tr><td>Screenshot Redaction</td><td>Applies Pixel Blur and Solid Blackout into flattened PNG/JPG/WebP output</td><td>Visually inspect the downloaded file before sharing sensitive credentials or personal records</td></tr>
        <tr><td>Browser Memory Limits</td><td>Handles standard photos and up to 20 batch items locally in browser RAM</td><td>Keep source backups before deleting original camera photos</td></tr>
        <tr><td>Non-Affiliation Clause</td><td>Independent web tool built by Akshay Pimple</td><td>Not affiliated with, endorsed by, or partnered with YouTube, Instagram, Meta, WhatsApp, LinkedIn, X, Google, Adobe, or any passport authority</td></tr>
      </tbody>
    </table>
  </div>
</section>
"""

TERMS_HTML = """
<section class="legal-panel">
  <h1>Terms &amp; Conditions</h1>
  <p>By accessing or using <strong>CropMyImage</strong> (<code>cropmyimage.maharashtraboardsolutions.net</code>), you agree to the terms outlined below. <strong>Last updated:</strong> December 15, 2026.</p>
</section>

<div class="rules-grid">
  <section class="rule-box rule-box--ok">
    <h2>Permitted Use</h2>
    <ul>
      <li>Crop, straighten, rotate, mask, redact, and export your own photos, artwork, and screenshots for personal, educational, or commercial projects.</li>
      <li>Use batch ZIP and PDF outputs cleanly with zero CropMyImage watermarks or attribution requirements.</li>
      <li>Link directly to CropMyImage studio pages from guides, classrooms, or documentation.</li>
    </ul>
  </section>
  <section class="rule-box rule-box--no">
    <h2>Prohibited Use</h2>
    <ul>
      <li>Do not use automated scrapers, abusive bots, or framing wrappers to overload static hosting or mimic the CropMyImage brand.</li>
      <li>Do not use the tool to forge official identity documents, falsify legal records, or distribute unlawful content.</li>
      <li>Do not reverse-engineer or strip copyright notices from published site source files for misleading redistribution.</li>
    </ul>
  </section>
</div>

<section class="legal-panel">
  <h2>Intellectual Property, Liability &amp; Governing Law</h2>
  <p><strong>Your Image Ownership:</strong> You retain 100% ownership and copyright over every photograph, screenshot, and exported image processed inside CropMyImage. Because processing occurs locally in your browser, we assert zero license or claim over your files.</p>
  <p><strong>Limitation of Liability:</strong> To the maximum extent permitted by law, CropMyImage and its creator (<a href="https://akshaypimple8805.github.io/" target="_blank" rel="noopener">Akshay Pimple</a>) shall not be liable for any indirect, incidental, or consequential damages, data loss, or rejected third-party portal submissions resulting from use of the tool.</p>
  <p><strong>Governing Law:</strong> These Terms &amp; Conditions are governed by and construed in accordance with the <strong>laws of India</strong>, without regard to conflict-of-law principles. Questions may be directed to <a href="mailto:kpimple234+crop@gmail.com">kpimple234+crop@gmail.com</a>.</p>
</section>
"""

LEGAL_PAGES = {
    "about": {
        "slug": "about",
        "title": "About CropMyImage: Local Canvas Architecture & Editorial Standards",
        "description": "Learn how CropMyImage crops photos, clips transparent circle PNGs, redacts screenshots, and builds batch ZIP archives locally in your browser with zero uploads.",
        "body": ABOUT_HTML,
    },
    "contact": {
        "slug": "contact",
        "title": "Contact CropMyImage: Worldwide Support & Bug Reports",
        "description": "Contact CropMyImage support at kpimple234+crop@gmail.com for bug reports, aspect ratio preset requests, or translation feedback within 24 to 48 hours.",
        "body": CONTACT_HTML,
    },
    "privacy-policy": {
        "slug": "privacy-policy",
        "title": "Privacy Policy | CropMyImage Zero-Upload Image Studio",
        "description": "Read CropMyImage's privacy policy covering 100% local HTML5 Canvas image processing, Google AdSense cookies, GDPR, CCPA/CPRA, and COPPA compliance.",
        "body": PRIVACY_HTML,
    },
    "disclaimer": {
        "slug": "disclaimer",
        "title": "Disclaimer | CropMyImage Studio Scope & Non-Affiliation",
        "description": "Read the CropMyImage disclaimer covering passport pixel presets, screenshot redaction verification, browser memory limits, and third-party non-affiliation.",
        "body": DISCLAIMER_HTML,
    },
    "terms": {
        "slug": "terms",
        "title": "Terms & Conditions | CropMyImage Online Image Cropper",
        "description": "Review permitted usage, user image ownership, limitation of liability, and governing law for CropMyImage.",
        "body": TERMS_HTML,
    },
}
