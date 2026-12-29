# North Star Bakery — Touchstone 4

Sophia Learning Introduction to Web Development

This is the same four-page North Star Bakery website developed in Touchstones 2 and 3, with an original JavaScript favorite/preorder experience added to the Products and Contact pages.

## Run the website
Open `index.html` on a static web host (such as GitHub Pages). Keep all four HTML files, both source files, and the `media` directory together. Use an HTTP(S) preview so that browser storage is shared reliably between pages.

- `index.html`: bakery homepage and original media
- `products.html`: product categories, filters, and persistent favorites list
- `about.html`: bakery story, ingredients, and staff
- `contact.html`: remembered favorites, validated request form, and demo saved requests
- `style.css`: shared mobile-first visual design and accessible feedback
- `script.js`: product and validation arrays, small functions, browser storage and DOM updates

## Test
1. On Products, save a favorite, remove it, and save two categories. Refresh; the saved names and prices reappear.
2. Select a product filter. Favorites remain intact.
3. Choose Use favorites in preorder. The contact page remembers the categories and includes them in item details. Add your own quantities or comments.
4. Try Save request without a name, with an invalid email, a missing pickup date for a preorder, or fewer than 10 characters in the item details. Inline messages should appear and submission should be blocked.
5. Correct the entries and submit. A local classroom demo request appears in the saved requests list. No orders or emails are sent, and customer names and email addresses are not stored with the demo request.
6. Use Clear favorites and refresh. Saved favorites remain cleared.

The original client-supplied bakery media and Touchstone 3 four-color/two-font design are preserved.

The published preview uses a version query on page, CSS, and JS links to prevent cached Touchstone 3 files from being reused. Start at `index.html?v=4.1` on the hosted website.
