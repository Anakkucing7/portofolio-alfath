# Refitz Al Fathul Akbar

## Development

Install with `pnpm install --frozen-lockfile`, then run `pnpm dev`. Use `pnpm typecheck` and `pnpm build` before previewing the built site with `pnpm preview`. The static files to publish are in `dist/`. The root HTML is a Vite entry point.

## Oceanic Blue

The palette lives in `src/index.css`. Use Ocean Blue (`#0B61AD`) for REFITZ and CTAs, Deep Ocean for the surname and contact, and Abyss for projects. Azure accents sit on dark surfaces. Use Glacier for the book backdrop and Snow for the hero. Preserve the original colors of product screenshots.

[Clevision’s Elias Author Hero](https://21st.dev/@clevision/components/elias-author-hero) is integrated from the supplied TSX. The component and scoped styles live in `src/components/ui`, the shadcn UI alias configured in `components.json`. Vite and TypeScript resolve `@/` to `src/`. The local fonts and their OFL licenses are in `assets/fonts/`.

The first name rises and the second line drops around the centred portrait. The pointer spotlight swaps the print layers inside the hero. A separate fixed cursor uses viewport coordinates throughout the site. It adds two fading echoes to the original dot, link ring and book disc. Fine pointers, touch and reduced motion should be checked separately.

## Updating content

- Edit `projects` and `contacts` in `src/Sections.tsx`. Keep all seven project IDs stable for bookmarks and captions.
- The book covers and excerpts are in `editions` in `src/Portfolio.tsx`. The book advances automatically while in view. Only an explicit selection changes the project details. Use the arrow keys to browse covers, Enter to open a book and Escape to close it.
- The WebP files in `assets/previews/` capture six live demos. BusinessOS shows its local checkout sequence. Check the [BusinessOS README](https://github.com/Anakkucing7/businessos#current-local-demo) before adding a live demo.
- Use `?capture=1` to review the settled layout with motion paused. Check the regular URL to test the full entrance and animated letter.

## Portrait

The active cutout, `assets/refitz-editorial.webp`, is an AI-generated editorial portrait based on `assets/profile.jpeg`, the supplied Elias pose and a separate jawline guide. The original photos remain unchanged. Use the original source images for a new generation to avoid compounding texture artifacts.

### ImageGen prompt

> Create one completely new high-resolution, photorealistic professional editorial photograph with transparent background directly from the two original reference photographs. IMAGE 1 is the sole source of the subject's face and identity. IMAGE 2 provides only the EXACT pose, camera angle, composition and wardrobe. Recreate image 2 with the young Indonesian man of image 1. Shoot him from a low camera angle with his chin lifted, head turned 3/4 toward the viewer's RIGHT, both eyes looking up and to the right into the distance just like image 2. Keep the angle of the shoulders, torso and head in image 2. He has NO glasses, absolutely no eyewear, no beard, no facial hair.
>
> Preserve as precisely as possible the real face from image 1: same young age, distinctive eye and eyelid shape and dark brows, nose and lips, hairline, parted dark black natural hair with a few individual wavy locks. Use IMAGE 3 solely to guide the contour of the jawline below his ear. The jawline should match the slim gently angled jaw in image 3: higher corner below the ear, graceful gradual taper downward and forward to a softly rounded narrow chin. Natural youthful proportions. No other feature of image 3 is to be used. Keep all other features one hundred percent those of image 1. Avoid a square bulky jaw. Natural Indonesian skin tone, normal soft skin detail with realistic fine pores, lifelike and clean, high-quality professional camera photo. Sharp eyes, natural skin microcontrast, no sharpening artifacts, no patterns or strange texture on skin, no digital painting, no grain filter, no beauty retouching, no plastic skin.
>
> Wardrobe: black ribbed turtleneck under the same open broad-lapel midnight-black textured wool overcoat, relaxed shoulders, arms down. Light for a Midnight Editorial Navy website: cool soft silver and dusty steel-blue rim light on the left edge of the dark hair, neck and coat, rich deep navy shadows in the wool and a soft neutral photographic key light preserving natural warmth of skin. Dramatic sophisticated contrast of the second reference with cool moonlit highlights instead of golden or orange sunlight. No neon. Single person centered, tight vertical 4:5 crop from a small clear margin above the full head of hair to waist, both shoulders inside frame and hands out of view. Coat continues to the bottom edge. True clean transparent alpha all around the subject, no scenery, no objects, no text or graphics.
