# Pixel to PPI Clone Architecture Map

## 1) MVA / Layering (practical adaptation)

- **Model**: Structured page data for PPI (nav, hero copy, course cards, FAQs, contact details) sourced from `professionalphotographyinstitute-homepage-content.txt`.
- **View**: Section-based page composition with reusable blocks (`hero`, `feature-grid`, `courses-grid`, `faq-list`, `footer`).
- **Adapter / Controller**: Minimal client logic in `script.js` for mobile menu and simple interaction state.

This target clone keeps the same broad hierarchy style as pixelphotography.info but with PPI branding and content.

## 2) Component Hierarchy

- `Header`
  - `Brand` (logo + name)
  - `DesktopNav`
  - `MobileMenuToggle`
  - `MobileNavPanel`
- `HeroSection`
  - `HeroCopy`
  - `CTAGroup`
  - `HeroImagePlaceholder`
- `TrainingHighlightsSection`
  - `FeatureCard[]`
- `CoursesSection`
  - `CourseCard[]` (8 cards currently)
- `WhyPPISection`
  - `ImagePlaceholder`
  - `BenefitsList`
- `FAQSection`
  - `FaqItem[]` (`details/summary`)
- `FooterSection`
  - `ContactBlock`
  - `TimingsBlock`
  - `MapPlaceholder`

## 3) Routing Pattern

- **Current clone**: single-page route with hash navigation.
  - `#home`
  - `#courses`
  - `#why-ppi`
  - `#contact`
- **Scale path**: split into multi-page architecture later:
  - `/courses`
  - `/course/:slug`
  - `/about`
  - `/contact`

## 4) State Model

Current client state is intentionally minimal:

- `menuOpen: boolean` (mobile navigation)
- FAQ item open/closed state is native HTML `details` state

Future state (if converted to React/Vue):

- `activeCourseFilter`
- `selectedCourse`
- `enquiryModalOpen`
- `mediaGalleryIndex`

## 5) Styling System

- File: `styles.css`
- Approach:
  - CSS custom properties for theme tokens (colors, border, accent)
  - Responsive layout via CSS Grid
  - Utility-like reusable block styles (`card`, `course-card`, `image-placeholder`)
  - Mobile-first collapse pattern for nav

Brand implementation:

- Uses `assets/ppi-logo-copy-2.png` for top-left identity.
- Placeholder blocks intentionally marked for future image replacement.

## 6) Interaction Patterns

- Mobile nav open/close (`script.js`)
- Smooth anchor navigation (`scroll-behavior: smooth`)
- FAQ expand/collapse via native semantic controls
- CTA actions:
  - `tel:+919818874375`
  - WhatsApp deep-link

## 7) Content Replacement Coverage

All core visible branding/copy in the clone is PPI-focused:

- Institute name: Professional Photography Institute (PPI)
- Contact numbers and location: mapped to PPI details
- Course lineup: replaced with PPI offerings
- “Why choose” and training claims: mapped from PPI notes

No Pixel branding is used in the generated clone files.

## 8) Files Created

- `index.html`
- `styles.css`
- `script.js`
- `assets/ppi-logo-copy-2.png`
- `pixel-clone-architecture-map.md`

