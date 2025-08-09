# JustInsure - Static Marketing Website

This repository contains the complete source code for the JustInsure static marketing website. It is built with only HTML, CSS, and vanilla JavaScript, with no build tools or frameworks.

**Live Demo:** [Deploy this to a static host like Netlify, Vercel, or GitHub Pages to see it live.]

## Project Goals
- **Technology:** Pure HTML/CSS/JS (no frameworks, no build tools).
- **Functionality:** Single-page marketing site with anchor navigation, accessible modals for legal text and contact form.
- **Performance:** Optimized for speed, accessibility, and SEO with target Lighthouse scores of 95+.
- **Maintainability:** Clean, commented code that is easy for a non-developer to update.

---

## How to Customize the Website

### Changing Colors, Fonts, and Logo
All core design tokens are located at the top of `/assets/css/styles.css` in the `:root` block.

- **Colors:** To change the primary brand color, update the `--primary-color` variable.
  ```css
  :root {
      --primary-color: #0EA5E9; /* Change this value */
      /* ... other colors */
  }