#!/usr/bin/env python3
"""Tailored EAVE content, comparison tables, and 8 unique FAQs for CropMyImage's 4 split tools."""

SPLIT_PAGES = {
    "circle-crop-image": {
        "slug": "circle-crop-image",
        "nav_key": "nav_circle",
        "initial_mode": "circle",
        "title": "Circle Crop Image Online: Round & Oval PFP Cropper Free",
        "description": "Circle crop image online free with transparent PNG edges. Create round, oval, rounded square, star, heart, and hexagon profile pictures in your browser with zero uploads.",
        "h1": "Circle Crop Image Online: Round, Oval & Custom Shape Cropper",
        "subtitle": "Clip crisp round avatars, oval portraits, and rounded-corner PNGs with true alpha transparency, Crop vs Fit scaling, and custom ring borders in local browser memory.",
        "howto_h2": "How to Circle Crop Any Photo With a Transparent Background",
        "step1_t": "1. Load Your Portrait or Logo",
        "step1_p": "Drop a photo, browse your device gallery, or paste a clipboard capture directly into the zero-upload circle studio.",
        "step2_t": "2. Choose Circle, Oval, or Shape",
        "step2_p": "Pick Circle, Oval, Rounded, Star, Heart, or Hexagon, switch between Crop Fill and Fit Inside, and optionally add a ring border.",
        "step3_t": "3. Export Transparent PNG or WebP",
        "step3_p": "Pick 320, 400, 512x512, or 1080 px output dimensions and download a crisp transparent PNG ready for any profile slot.",
        "intro_p": "Profile frames on LinkedIn, Discord, Slack, WhatsApp, GitHub, and YouTube display round avatars, yet most basic photo editors leave stubborn white squares around your circular subject. CropMyImage's Circle & Shapes Studio uses anti-aliased vector clipping inside HTML5 Canvas so outer pixels turn 100% transparent without blurring faces or sending personal photos to external servers.",
        "sections": [
            {
                "h2": "Transparent PNG Circle Cropping Without Jagged Edges or Watermarks",
                "paragraphs": [
                    "When you crop an image into a circle using a low-grade converter, two flaws show up immediately: rough stair-stepped pixels along the curved edge and opaque white corners caused by saving as JPEG instead of an alpha-channel PNG. CropMyImage renders your circular mask on a true RGBA canvas backed by a live transparency checkerboard grid so you can verify every curved pixel before saving.",
                    "Because JPEG files do not support an alpha transparency channel, exporting a round avatar as JPG automatically fills the four outer corners with solid white or black. Keeping PNG or WebP selected preserves full 8-bit alpha transparency around the perimeter, letting your round badge, team headshot, or storefront sticker blend cleanly over dark-mode websites, presentation decks, and mobile apps.",
                    "You also keep full geometric control before clipping. Use Zoom and Straighten sliders to level tilted shoulders, drag the selection center directly onto a subject's eyes, or toggle the Rule of Thirds overlay inside the canvas to frame balanced headshots without cutting off hair or collars."
                ]
            },
            {
                "h2": "Crop Fill vs Fit Inside Mode for Non-Square Photos & Logos",
                "paragraphs": [
                    "A wide 16:9 group photo or tall 4:5 portrait rarely fits neatly inside a tight 1:1 circle mask without slicing off someone's ear or clipping a brand wordmark. Switching Subject Fit from Crop Fill to Fit Inside shrinks your complete rectangular image proportionally until its longest side touches the inner circle boundary, keeping 100% of the subject visible inside the round frame.",
                    "To illustrate the pixel math, take a rectangular 1200x800 px landscape banner cropped into a 512x512 px circular badge. In Crop Fill mode, the engine samples the central 800x800 px square and clips a 400 px radius circle, discarding 200 px from both left and right edges. In Fit Inside mode, the entire 1200 px width scales down to 512 px (with height scaling proportionally to 341 px), centering the full banner vertically inside the 512x512 circle over a transparent, solid color, studio gradient, or soft blurred photo backdrop.",
                    "Adding a 4 px to 16 px Ring Border in your brand accent color helps separate light-colored logos or white-shirt portraits from pale webpage backgrounds without opening Photoshop or Figma."
                ]
            },
            {
                "h2": "Oval, Rounded Square, Star, Heart & Hexagon Mask Geometry",
                "paragraphs": [
                    "Different platforms and print layouts call for shapes beyond a standard circle. Oval mode stretches the elliptical boundary smoothly to frame tall portraits for email signatures, wedding invitations, and vertical contact cards without squeezing horizontal pixels around the neck and shoulders.",
                    "Rounded Square mode applies an adjustable corner radius slider from subtle 8 px app-icon bevels up to deep 80 px squircle badges, which suits SaaS product screenshots, Notion thumbnails, and iOS shortcut icons. Star, Heart, and Hexagon masks generate symmetric vector polygons for holiday greeting stickers, team directory badges, and gaming clan emblems while exporting crisp transparent PNGs."
                ]
            },
            {
                "h2": "Social Profile Avatar Pixel Dimensions & Format Reference",
                "paragraphs": [
                    "Uploading a 100x100 px thumbnail to a modern Retina display forces platforms to upscale your circle avatar, creating soft fuzzy edges around eyeglasses and text. Exporting at the platform's native circle diameter or higher keeps details crisp across mobile and desktop feeds.",
                    "When exporting transparent PNG badges for dark websites, test your round crop against both light and dark UI cards by tapping the Day/Night toggle in the header. If thin light hair strands or white logo outlines lose contrast on dark backgrounds, adding a subtle 2 px or 4 px Emerald or Slate ring border keeps the silhouette crisp in both modes."
                ],
                "table": {
                    "headers": ["Platform / Use Case", "Recommended Size (px)", "Shape & Backdrop", "Best Export Format"],
                    "rows": [
                        ["Discord & Slack PFP", "512 x 512 px", "Circle with Transparent Alpha", "PNG or WebP"],
                        ["LinkedIn Headshot", "400 x 400 px", "Circle Crop Fill with subtle margin", "PNG (Lossless)"],
                        ["WhatsApp DP", "500 x 500 px", "Circle or Fit Inside with Blur Backdrop", "PNG or JPG 100%"],
                        ["YouTube Channel Icon", "800 x 800 px", "Circle centered around logo mark", "PNG (Transparent)"],
                        ["Instagram & Threads", "320 x 320 px", "Circle preview, 1080 px master", "PNG or JPG"],
                        ["Email Signature Badge", "320 x 320 px", "Circle or Oval with 4 px Ring Border", "PNG (Transparent)"]
                    ]
                }
            }
        ],
        "faqs": [
            ("How do I crop a photo into a circle with a transparent background?", "Select the Circle mask in Circle & Shapes mode, verify Outer Backdrop is set to Transparent Alpha so the checkerboard appears around corners, and download as PNG or WebP."),
            ("Why do corners turn white when I save a circle crop as JPG?", "The JPG format has no alpha transparency channel, so any empty space outside the circle must be filled with a solid color. Switch Export Format to PNG or WebP to keep transparent corners."),
            ("How do I fit an entire rectangular photo inside a circle without cutting edges?", "Click Fit Inside under Subject Fit. CropMyImage scales the longest dimension of your photo to sit cleanly inside the circle diameter over your chosen transparent, solid, gradient, or blurred backdrop."),
            ("Can I crop an image into an oval or rounded square instead of a circle?", "Yes. Choose Oval for tall or wide elliptical portraits, or pick Rounded and drag the Corner Radius slider to create custom rounded-corner icons and thumbnails."),
            ("How do I add a colored ring border around my circular profile picture?", "Increase the Ring Border slider above 0 px and select any hex shade using the border color swatch to outline your circle, oval, or hexagon frame cleanly."),
            ("What avatar output pixel size should I pick for LinkedIn, Discord, or WhatsApp?", "Use 400 px for LinkedIn, 512 px for Discord and WhatsApp DP, or 1080 px when you want an archival master copy that stays sharp on high-DPI screens."),
            ("Can I crop a logo into a star, heart, or hexagon sticker?", "Yes. Pick Star, Heart, or Hexagon from the Mask Shape pills, position your artwork inside the vector outline, and export as transparent PNG."),
            ("Are my headshots or personal portraits uploaded during circle cropping?", "No. Vector path clipping, Fit scaling, border strokes, and PNG encoding all execute strictly in your browser's local memory with zero server uploads.")
        ]
    },
    "crop-screenshot": {
        "slug": "crop-screenshot",
        "nav_key": "nav_screenshot",
        "initial_mode": "screenshot",
        "title": "Crop Screenshot Online Free: Paste, Redact & Trim Instantly",
        "description": "Crop screenshot online free with Ctrl+V clipboard paste. Blur emails and API keys, auto-trim window margins, add clean shadows, and copy cropped PNG straight back to clipboard.",
        "h1": "Crop My Screenshot Online: Paste, Redact & Export Clean PNG",
        "subtitle": "Paste screenshots directly with Ctrl+V, blur or blackout private emails and tokens, auto-trim solid borders, and copy crisp PNG captures back to clipboard locally.",
        "howto_h2": "How to Paste, Redact & Crop a Screenshot in 3 Steps",
        "step1_t": "1. Paste With Ctrl+V or Drop Capture",
        "step1_p": "Copy any screen area on Windows, Mac, iPhone, or Android and press Ctrl+V right on the page without saving temporary files first.",
        "step2_t": "2. Blur Private Data & Auto-Trim",
        "step2_p": "Paint over emails, passwords, or faces with Pixel Blur or Solid Blackout, then snap crop edges or click Auto-Trim Solid Margins.",
        "step3_t": "3. Copy Back to Clipboard or Save PNG",
        "step3_p": "Enable an optional rounded shadow frame for docs, then tap Copy PNG to paste directly into Slack, Jira, or Gmail.",
        "intro_p": "Full-screen captures almost always include browser bookmarks, private Slack sidebars, personal email addresses, or wide empty margins that distract readers. CropMyImage's Screenshot & Redact workspace turns clipboard paste, irreversible pixel redaction, automatic margin trimming, and one-click PNG copying into a fast local browser flow.",
        "sections": [
            {
                "h2": "Instant Ctrl+V Clipboard Workflow Without Temporary Desktop Clutter",
                "paragraphs": [
                    "Traditional screenshot editing forces an annoying file shuffle: capture the screen, save a PNG onto your desktop, browse for that file in an online tool, upload it across your network, crop it, download a second file, and delete both copies later. CropMyImage listens directly for native browser paste events and reads the Clipboard API on button click so your screenshot appears on the canvas in milliseconds.",
                    "Once your capture is loaded, drag any edge handle or zoom in to inspect fine UI typography at 100% pixel scale. Because crisp UI text and thin 1 px table borders degrade rapidly under JPEG chroma subsampling, Screenshot mode defaults cleanly to lossless PNG output so crisp fonts, dark-mode terminal text, and spreadsheet cells stay razor sharp."
                ]
            },
            {
                "h2": "Irreversible Pixel Blur & Solid Blackout Redaction Before Export",
                "paragraphs": [
                    "Sharing bug reports, billing invoices, or analytics dashboards often requires hiding API tokens, customer phone numbers, account IDs, or internal URLs. Drawing thin semitransparent highlighter strokes in phone markups can sometimes be reversed by boosting image brightness or contrast in another editor.",
                    "CropMyImage applies Pixel Blur and Solid Blackout strokes directly onto the canvas pixel buffer during rendering. Solid Blackout overwrites every pixel inside your brush path with opaque #111827 ink, while Pixel Blur averages blocks into coarse mosaic tiles before flattening the exported PNG, ensuring underlying characters cannot be recovered from the downloaded image.",
                    "You can adjust Brush Width between small 12 px strokes for single-line email addresses and wide 72 px strokes for entire sidebar columns, and click Clear Redactions anytime before saving if you slip."
                ]
            },
            {
                "h2": "Auto-Trim Solid Margins & Polished Rounded Shadow Frames",
                "paragraphs": [
                    "Document captures and phone screenshots frequently carry wide uniform white, gray, or black letterbox bands around the actual dialog box. Clicking Auto-Trim Solid Margins samples the outer edge color and scans inward across pixels until real UI content begins, tightening the crop rectangle automatically in under 40 milliseconds.",
                    "When preparing screenshots for blog posts, Notion playbooks, or release notes, toggling Rounded Frame & Clean Drop Shadow adds smooth 14 px corners and a subtle studio shadow over transparent alpha padding. After framing, click Copy PNG to push the finished image directly onto your system clipboard for instant pasting into docs or chat threads."
                ]
            },
            {
                "h2": "Capture & Crop Shortcuts Across Windows, macOS, iPhone & Android",
                "paragraphs": [
                    "Combining your operating system's built-in capture shortcut with Ctrl+V clipboard pasting inside CropMyImage removes every extra app from your daily workflow.",
                    "Before publishing technical tutorials or customer support screenshots, inspect zoomed regions at 150% or 200% to verify no stray browser tab titles, internal Slack channel names, or partial email previews remain near the top edge. Using CropMyImage locally means confidential staging dashboards and private billing tables never touch third-party image servers."
                ],
                "table": {
                    "headers": ["Device / OS", "Copy Screen Region Shortcut", "Paste Into Studio", "Best Redaction & Export Setting"],
                    "rows": [
                        ["Windows 11 / 10", "Win + Shift + S (copies to clipboard)", "Ctrl + V or Paste Button", "Solid Blackout + Lossless PNG"],
                        ["macOS (MacBook / iMac)", "Cmd + Ctrl + Shift + 4", "Cmd + V or Paste Button", "Pixel Blur + Auto-Trim + Copy PNG"],
                        ["iPhone / iPad (iOS)", "Side + Vol Up, tap Copy & Delete", "Tap Paste Clipboard", "Auto-Trim + Rounded Shadow PNG"],
                        ["Android Phone / Tablet", "Power + Vol Down, Share or Pick", "Choose Images or Paste", "Pixel Blur + Copy PNG or WebP"],
                        ["Chromebook / Linux", "Ctrl + Shift + Show Windows", "Ctrl + V on Canvas", "Crop Only + Lossless PNG"]
                    ]
                }
            },
            {
                "h2": "Handling High-DPI Retina Screenshots & Multi-Monitor Scaling",
                "paragraphs": [
                    "MacBook Retina screens and Windows 150% or 200% display scaling capture double-density pixels, meaning a 700 px wide dialog window actually lands on your clipboard at 1400 px width. Keeping Export Format set to PNG without downscaling preserves razor-sharp subpixel text when readers zoom in on mobile devices.",
                    "If you want a screenshot to occupy less bandwidth on a documentation portal without turning text fuzzy, switch Export Format to WebP at 92% to 100% quality. WebP compresses flat UI backgrounds and syntax-highlighted code panels far more cleanly than JPG while supporting rounded shadow transparency."
                ]
            }
        ],
        "faqs": [
            ("How do I crop a screenshot online without saving it as a file first?", "Capture your screen to the clipboard using Win+Shift+S on Windows or Cmd+Ctrl+Shift+4 on Mac, then press Ctrl+V directly on this page to load and crop it instantly."),
            ("Is the Pixel Blur or Solid Blackout redaction permanent on exported PNGs?", "Yes. Redaction brush strokes flatten directly into the exported canvas pixel grid rather than saving editable layers, so hidden emails, keys, and numbers cannot be unmasked later."),
            ("Why do cropped screenshots look blurry in JPG compared to PNG?", "JPG compression smears high-contrast edges around thin fonts and icons. Keeping Export Format set to PNG preserves exact pixel edges for crisp UI screenshots and code blocks."),
            ("What does Auto-Trim Solid Margins do on a screenshot?", "Auto-Trim reads the border pixel color around your capture and automatically shrinks the crop rectangle inward to remove uniform white, gray, or black empty padding."),
            ("Can I copy my cropped screenshot back to the clipboard instead of downloading?", "Yes. Click Copy PNG in the export panel to place the cropped, redacted screenshot directly into your clipboard for immediate pasting into Slack, Gmail, or Notion."),
            ("How do I add rounded corners and a drop shadow to a screenshot?", "Turn on the Rounded Frame & Clean Drop Shadow checkbox inside Screenshot & Redact mode and export as PNG so the outer shadow sits cleanly over transparent pixels."),
            ("Why can't my Mac or Windows paste work when I click Paste Clipboard?", "Browsers require explicit clipboard permission on button click. If your browser blocks programmatic read access, press Ctrl+V (or Cmd+V on Mac) anywhere on the page instead."),
            ("Are confidential work screenshots ever sent to an external server?", "No. Clipboard reading, pixel redaction, Auto-Trim edge scanning, and PNG/PDF encoding execute completely inside your local browser memory.")
        ]
    },
    "aspect-ratio-cropper": {
        "slug": "aspect-ratio-cropper",
        "nav_key": "nav_aspect",
        "initial_mode": "rect",
        "title": "Aspect Ratio Cropper: 1:1, 16:9, 4:3, YouTube & Passport Sizes",
        "description": "Crop image to exact aspect ratio online free: 1:1, 16:9, 4:3, 3:2, 4:5, 9:16, YouTube thumbnail 1280x720, WhatsApp DP, and 2x2 passport sizes with No-Crop square padding.",
        "h1": "Crop Image by Aspect Ratio: 16:9, 4:3, 1:1, Social & 2x2 Passport",
        "subtitle": "Lock exact width-to-height proportions, enter pixel coordinates, pad tall photos to 1:1 without cutting subjects, and export YouTube, Instagram, or 300 DPI passport pixels.",
        "howto_h2": "How to Crop Images to an Exact Aspect Ratio or Preset Size",
        "step1_t": "1. Upload or Drop Your Image",
        "step1_p": "Open any JPG, PNG, WebP, or camera portrait inside the local Rect & Presets workspace.",
        "step2_t": "2. Lock Ratio or Pick a Preset",
        "step2_p": "Tap 1:1, 16:9, 4:3, 3:2, 4:5, or 9:16 pills, select a YouTube or Passport preset, or enable No-Crop Pad to Square.",
        "step3_t": "3. Fine-Tune Pixels & Export",
        "step3_p": "Nudge X, Y, Width, and Height coordinates, straighten tilted horizons, and download lossless PNG, crisp JPG, or WebP.",
        "intro_p": "Stretching a 4:3 camera photo into a 16:9 thumbnail or squeezing a landscape shot into a 1:1 avatar distorts faces and triggers portal rejections. CropMyImage's Aspect Ratio Cropper locks proportional frame geometry, provides one-click social and ID pixel presets, and offers No-Crop Square Padding whenever you cannot afford to slice off edges.",
        "sections": [
            {
                "h2": "Proportional Aspect Ratio Math Without Stretching or Distortion",
                "paragraphs": [
                    "An aspect ratio expresses width divided by height rather than fixed pixel size. Cropping maintains natural geometry by trimming excess pixels along one axis while keeping pixel density 1:1 square, whereas forced resizing stretches pixels unevenly. For example, converting a 4000x3000 px (4:3) camera photo to 16:9 keeps the full 4000 px width and trims height to 2250 px (4000 * 9 / 16 = 2250), retaining 9.0 million crisp original pixels.",
                    "Similarly, framing a 4000x3000 px landscape photo for an Instagram 4:5 vertical post keeps the 3000 px height intact and sets width to 2400 px (3000 * 4 / 5 = 2400), leaving generous room to slide the crop box horizontally over the primary subject. Whenever Lock Ratio is active, dragging any corner handle preserves that exact mathematical proportion automatically."
                ]
            },
            {
                "h2": "No-Crop Pad to Square & Exact X, Y, Width, Height Controls",
                "paragraphs": [
                    "Sometimes neither horizontal nor vertical trimming works because important details sit near both edges of a rectangular shot. Enabling No-Crop Pad to Square centers your complete unclipped photograph inside a 1:1 square canvas and fills the remaining top-bottom or left-right bands with a soft blurred mirror of your photo, pure white, studio black, or transparent alpha.",
                    "For web developers, graphic designers, and strict online form portals, dragging by eye is not always precise enough. Enter exact integer pixels into X, Y, Width, and Height fields, switch between Rule of Thirds, 4x4, and Golden Ratio alignment grids, and level slanted horizons with the minus 45 to plus 45 degree Straighten slider."
                ]
            },
            {
                "h2": "YouTube, Instagram, WhatsApp & 300 DPI Passport Pixel Presets",
                "paragraphs": [
                    "Different networks and government document portals enforce strict pixel ratios and minimum pixel thresholds. Selecting a preset inside Dimension & Social Presets locks the exact ratio and scales output export dimensions cleanly without manual math."
                ],
                "table": {
                    "headers": ["Preset Name", "Exact Ratio", "Output Pixels (W x H)", "Recommended Format & Notes"],
                    "rows": [
                        ["YouTube Thumbnail", "16:9", "1280 x 720 px", "JPG or PNG under 2 MB"],
                        ["YouTube Channel Banner", "16:9", "2560 x 1440 px", "PNG or JPG (center safe area)"],
                        ["Instagram Portrait Post", "4:5", "1080 x 1350 px", "JPG 95% or PNG (max feed height)"],
                        ["Instagram Story / Reel", "9:16", "1080 x 1920 px", "PNG or JPG vertical full screen"],
                        ["WhatsApp DP Square", "1:1", "500 x 500 px", "PNG or JPG centered face"],
                        ["US Passport / Visa 2x2 in", "1:1", "600 x 600 px (300 DPI)", "JPG with plain white background"],
                        ["India Passport 3.5x4.5 cm", "7:9", "413 x 531 px (300 DPI)", "JPG sharp studio portrait"],
                        ["India PAN Card Photo", "1:1", "213 x 213 px (300 DPI)", "JPG 2.5 x 2.5 cm square crop"]
                    ]
                }
            },
            {
                "h2": "Straighten Horizons, Rotate 90 Degrees & Mirror Selfies",
                "paragraphs": [
                    "Architectural photos and handheld horizon shots frequently lean by 1 to 4 degrees. When you drag the Straighten slider, CropMyImage rotates the source image smoothly around its center and automatically computes the largest inscribed crop box or keeps your selected ratio upright without leaving dark triangular wedges at the corners.",
                    "Use -90 and +90 degree buttons to correct sideways portrait scans in one tap, or click Flip H to un-mirror front-facing phone selfies so shirt text and signs read naturally left to right.",
                    "Finally, remember that cropping never invents missing detail when your source image is smaller than a target preset. For example, if an online portal requires 600 x 600 px for a 2x2 passport upload, start from an original camera portrait above 1000 px wide so your cropped square stays crisp without blocky upscaling."
                ]
            },
            {
                "h2": "Composition Grids: Rule of Thirds, 4x4 & Golden Ratio Framing",
                "paragraphs": [
                    "Picking the right aspect ratio only solves half of visual composition; subject placement inside that frame matters just as much. Toggle Rule of Thirds inside the studio toolbar to align eyes along the upper horizontal intersection line, or switch to the 4x4 grid when straightening architectural horizons and product flat-lays.",
                    "For panoramic landscapes or editorial portraits, the Golden Ratio (1.618) overlay helps balance foreground subjects against negative space before locking your crop coordinates."
                ]
            }
        ],
        "faqs": [
            ("How do I crop an image to 16:9 or 4:3 without stretching people?", "Tap the 16:9 or 4:3 pill under Aspect Ratio. CropMyImage locks the drag handles to that exact width-to-height ratio so edges are trimmed cleanly rather than squeezing or stretching pixels."),
            ("How do I make a rectangular photo 1:1 square without cropping anything out?", "Check No-Crop Pad to Square inside Rect & Presets mode. Your full image sits untouched inside a square frame with a blurred photo, pure white, black, or transparent border."),
            ("What exact pixel size should I crop for a US 2x2 inch passport photo?", "Digital 2x2 inch passport and US visa portals specify 300 DPI, which equals 600 x 600 pixels (2 inches x 300 pixels per inch). Pick US Passport / Visa 2x2 in the preset dropdown."),
            ("What is the best aspect ratio for Instagram posts in 2026?", "Portrait 4:5 (1080 x 1350 px) occupies the tallest vertical space in the feed, while 1:1 (1080 x 1080 px) works for balanced square grids and 9:16 (1080 x 1920 px) fills Stories and Reels."),
            ("Can I type exact X, Y, width, and height pixels instead of dragging handles?", "Yes. Enter any integer coordinates directly into the X, Y, Width, and Height inputs and the live canvas selection snaps immediately to those exact source pixels."),
            ("What is the difference between 3:2 and 4:3 photo ratios?", "DSLR and mirrorless cameras shoot native 3:2 frames (such as 6000x4000 px), while smartphones and Micro Four Thirds sensors shoot 4:3 frames (such as 4000x3000 px). Both presets are one tap away."),
            ("Does straightening a tilted image by 2 degrees reduce picture quality?", "Keeping your output near native pixel dimensions preserves crisp detail while bilinear canvas interpolation levels the horizon cleanly without black corner gaps."),
            ("Are passport photos and personal ID scans kept private?", "Yes. Every aspect ratio crop, pixel preset, rotation, and JPG or PNG export runs 100% locally in browser memory with zero remote uploads.")
        ]
    },
    "bulk-crop-images": {
        "slug": "bulk-crop-images",
        "nav_key": "nav_batch",
        "initial_mode": "batch",
        "title": "Bulk Crop Images Online Free: Batch Crop Multiple Photos to ZIP",
        "description": "Bulk crop up to 20 images online free in one click. Apply shared 1:1, 16:9, 4:5, Auto-Trim, or circle shape masks across multiple photos and download a single ZIP or PDF locally.",
        "h1": "Batch Crop Multiple Images & Screenshots Online Free",
        "subtitle": "Drop up to 20 photos at once, apply one shared aspect ratio, Auto-Trim rule, or circle mask, set a custom width and filename prefix, and download a single local ZIP or PDF.",
        "howto_h2": "How to Bulk Crop Multiple Photos Into One ZIP File",
        "step1_t": "1. Drop Up to 20 Images Together",
        "step1_p": "Drag a folder selection of JPG, PNG, WebP, or screenshots onto the drop zone to populate the live batch queue.",
        "step2_t": "2. Choose Shared Ratio, Shape, or Auto-Trim",
        "step2_p": "Apply 1:1, 16:9, 4:5, or Auto-Trim across every queued file, pick Rect or Circle mask, and set max output width and prefix.",
        "step3_t": "3. Export All as .ZIP or Combined PDF",
        "step3_p": "Generate a standard PKZIP archive or multi-page PDF locally in browser memory with zero upload queues or file limits.",
        "intro_p": "Cropping twenty ecommerce product shots, slide captures, or team portraits one image at a time wastes hours on repetitive clicks. CropMyImage's Batch Crop (ZIP) studio processes up to 20 files simultaneously inside your local browser tab, applying consistent geometry, optional circle masks, and clean filename prefixes before packing everything into one ZIP or PDF.",
        "sections": [
            {
                "h2": "Uniform Center Cropping & Auto-Trim Across 20 Files at Once",
                "paragraphs": [
                    "Online stores, course creators, and newsletter teams often inherit mixed sets of landscape, portrait, and screenshot captures that must align into uniform grid cards. When you drop up to 20 files into Batch Crop (ZIP), CropMyImage reads each image's native dimensions and applies your chosen Shared Aspect Ratio cleanly around each file's center.",
                    "If your batch consists of UI screenshots or scanned receipts carrying uneven white or dark borders, select Auto-Trim inside Shared Aspect Ratio instead of a fixed ratio. Each image in the queue runs its own independent border scan so tight captures keep every detail while wide-margin screenshots trim cleanly down to their active content."
                ]
            },
            {
                "h2": "Batch Width Normalization, Shape Masks & Custom Filename Prefixes",
                "paragraphs": [
                    "Mixed camera batches often combine 4000 px phone photos alongside 1280 px screenshots. Setting Max Output Width (for example, 1080 px for storefronts or 800 px for blog thumbnails) scales oversized cropped images down proportionally while leaving smaller files unstretched so your grid loads quickly and consistently.",
                    "You can also apply a Shared Shape Mask across the entire batch, turning twenty team headshots into uniform transparent Circle or Rounded Square PNG badges in one run. Enter a Filename Prefix such as 'team-avatar-' or 'product-sq-' so downloaded files arrive cleanly numbered inside your ZIP folder instead of carrying random camera timestamps."
                ]
            },
            {
                "h2": "Pure JavaScript PKZIP vs Multi-Page PDF Batch Output",
                "paragraphs": [
                    "Depending on whether your workflow feeds a CMS upload folder or an email handout, CropMyImage builds both ZIP archives and multi-page PDF documents completely offline inside browser memory without external server queues."
                ],
                "table": {
                    "headers": ["Batch Output Mode", "File Structure", "Transparency Support", "Ideal Workflow"],
                    "rows": [
                        ["Download All (.ZIP)", "Uncompressed/stored PKZIP folder of PNG, JPG, or WebP", "Yes (with PNG or WebP selected)", "Shopify/WooCommerce products, team avatars, CMS galleries"],
                        ["Export Combined PDF", "Single multi-page RGB PDF document (1 image per page)", "Page canvas (white backdrop)", "Scanned receipts, lecture slides, client proof sheets"],
                        ["Individual Thumb Click", "Select any thumbnail to tweak manual crop and download single", "Yes", "Fixing one off-center portrait inside a batch"]
                    ]
                }
            },
            {
                "h2": "Why Local Browser Batch Cropping Beats Server Queue Tools",
                "paragraphs": [
                    "Upload-based batch websites force your browser to transmit 20 raw 4 MB camera files (80 MB upstream) before processing starts, stall on slow mobile connections, and commonly lock bulk ZIP downloads above 3 or 5 files behind paid subscriptions.",
                    "Because CropMyImage executes every canvas crop sequentially inside client RAM and frees intermediate bitmap buffers immediately after writing each ZIP entry, cropping 20 high-resolution photos finishes in seconds with zero upstream bandwidth, zero account signups, and complete privacy for client assets.",
                    "Before running Download All (.ZIP), scan the thumbnail strip above the canvas to verify no vertical portrait in a mostly landscape batch gets cropped awkwardly by a shared 16:9 rule. Clicking any single thumbnail lets you adjust that photo individually or remove outliers before packaging the complete ZIP or multi-page PDF."
                ]
            },
            {
                "h2": "Organizing Ecommerce, Course Slide & Social Media Batches",
                "paragraphs": [
                    "When preparing product listings for Etsy, Shopify, or Amazon, uniform 1:1 or 4:5 aspect ratios stop storefront grid cards from jumping vertically on mobile screens. Drop up to 20 SKU photos, set Max Output Width to 1200 px, type your SKU prefix, and export a clean ZIP ready for bulk upload.",
                    "For webinar decks or lecture slides saved as mixed PNG screenshots, pairing Auto-Trim with Export Combined PDF removes gray player bars around every slide and bundles the cleaned deck into one sharable handout in seconds.",
                    "If you also need transparent PNG badges across multiple folders, switch Export Format to PNG before running Download All (.ZIP) so circle, oval, or rounded square masks preserve clean alpha corners in every file. Because all encoding happens in local browser memory with zero remote server upload queues, even 20 large camera photos finish predictably and stay 100% private. Each file inside your exported ZIP automatically receives your custom prefix and sequential numbering such as cropped-01.png and cropped-02.png for clean CMS sorting, saving manual renaming time after download."
                ]
            }
        ],
        "faqs": [
            ("How many images can I bulk crop at the same time?", "You can drop up to 20 images or screenshots into a single batch queue, inspect thumbnails, adjust individual files if needed, and export everything together in one ZIP or PDF."),
            ("Can I batch crop multiple images into circles with transparent backgrounds?", "Yes. Set Shared Shape Mask to Circle, choose PNG or WebP under Export Format, and click Download All (.ZIP) to pack every transparent round PNG into one folder."),
            ("How do I fix one photo inside a batch if its subject is off-center?", "Click that image's thumbnail strip above the canvas to adjust its individual crop box in Rect or Circle mode, or remove single items from the batch list anytime."),
            ("What does Max Output Width do during batch cropping?", "It caps the widest pixel edge of each cropped output (such as 1080 px or 1200 px) without upscaling smaller images, ensuring uniform web-ready file dimensions across mixed sources."),
            ("Can I combine multiple cropped screenshots into a single PDF file?", "Yes. Click Export Combined PDF inside Batch Crop (ZIP) to wrap every cropped item in order into a clean multi-page PDF locally."),
            ("Why use Auto-Trim in batch mode instead of a fixed 1:1 ratio?", "Auto-Trim inspects each image's outer borders independently, making it ideal when cropping mixed-size screenshots or white-bordered product scans that shouldn't share one rigid aspect ratio."),
            ("Does Download All (.ZIP) work on iPhone Safari and Android Chrome?", "Yes. The pure JavaScript PKZIP builder generates a standard .zip Blob inside mobile browser memory that saves directly to iOS Files or Android Downloads."),
            ("Are batch photos uploaded to any cloud server to build the ZIP?", "No. Every crop calculation, image encoding pass, and ZIP/PDF packaging step runs 100% locally on your device.")
        ]
    }
}
