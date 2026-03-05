# Fix "expected non-nullable type String, found incompatible value of Draft"

This happens when the database has the Phase 3 enum but Next.js/Turbopack is using a cached Prisma client that still expects `status` as String.

**Do this with the dev server stopped (Ctrl+C).**

1. Stop the dev server (`npm run dev`) if it's running.

2. Delete the Next.js cache:
   ```powershell
   Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
   ```

3. Regenerate the Prisma client:
   ```powershell
   npx prisma generate
   ```

4. Start the app again:
   ```powershell
   npm run dev
   ```

Then open http://localhost:3000/editor again.
