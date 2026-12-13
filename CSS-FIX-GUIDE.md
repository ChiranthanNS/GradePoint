# CSS Not Loading? Quick Fix Guide

## Problem
Sometimes after making changes, the website shows unstyled content (no colors, no layout, plain HTML).

## Why This Happens
- Browser caches old CSS files
- Next.js development server caches compiled files
- Tailwind CSS doesn't regenerate properly

## ✅ PERMANENT FIX (3 Steps)

### Option 1: Use the Fix Script (Easiest)
```powershell
.\fix-css.ps1
```
Then refresh your browser with **Ctrl+Shift+R**

### Option 2: Manual Fix
1. **Stop the dev server** (Ctrl+C in terminal)

2. **Clear Next.js cache:**
   ```powershell
   Remove-Item -Recurse -Force .next
   ```

3. **Restart dev server:**
   ```powershell
   npm run dev
   ```

4. **Hard refresh browser:**
   - Windows: **Ctrl + Shift + R** or **Ctrl + F5**
   - Mac: **Cmd + Shift + R**

### Option 3: Clear Browser Cache
1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

## Prevention Tips

### Always Hard Refresh After Changes
Instead of regular refresh (F5), use:
- **Windows:** Ctrl + Shift + R
- **Mac:** Cmd + Shift + R

### Open in Incognito Mode
Incognito/Private windows don't use cache:
- **Windows:** Ctrl + Shift + N (Chrome)
- **Mac:** Cmd + Shift + N (Chrome)

### Disable Cache in DevTools
1. Open DevTools (F12)
2. Go to Network tab
3. Check "Disable cache"
4. Keep DevTools open while developing

## Still Not Working?

### Nuclear Option (Clears Everything)
```powershell
# Stop server
# Then run:
Remove-Item -Recurse -Force .next
Remove-Item -Recurse -Force node_modules\.cache
npm run build
npm run dev
```

Then **Ctrl+Shift+R** in browser.

## Commands Reference

```powershell
# Start dev server
npm run dev

# Build for production
npm run build

# Clear cache and rebuild
Remove-Item -Recurse -Force .next; npm run build

# Fix CSS issues
.\fix-css.ps1
```

## When to Use Which Fix

| Issue | Solution |
|-------|----------|
| CSS not loading after update | Hard refresh (Ctrl+Shift+R) |
| Still not working | Run `.\fix-css.ps1` |
| Fresh clone/pull | Delete `.next` folder, restart |
| Random styling issues | Open in Incognito mode |
| Production build issue | `npm run build` to test |

## Configuration Changes Made

The following files have been configured to prevent caching issues:

### `next.config.ts`
```typescript
experimental: {
  optimizeCss: false,  // Prevents CSS caching in dev
}
```

### `globals.css`
Contains cache-buster comments that force reload.

## Development Workflow

**Best Practice:**
1. Make code changes
2. Save file
3. Wait for "✓ Compiled" message in terminal
4. **Hard refresh browser** (Ctrl+Shift+R)
5. Check if changes appear

**Don't do:**
- Regular refresh (F5) - uses cached CSS
- Multiple rapid saves - wait for compile
- Ignore "✓ Compiled" message

## Still Seeing Issues?

If CSS still doesn't load after all fixes:

1. Check terminal for errors
2. Make sure `globals.css` exists in `src/app/`
3. Verify `@import "tailwindcss";` is in `globals.css`
4. Check if `postcss.config.mjs` has correct plugins
5. Restart your computer (last resort)

## Quick Checklist

- [ ] Stopped dev server
- [ ] Deleted `.next` folder
- [ ] Restarted dev server
- [ ] Hard refreshed browser (Ctrl+Shift+R)
- [ ] Tried Incognito mode
- [ ] Checked terminal for compile success
- [ ] Disabled browser cache in DevTools

## Support

If none of these work, there might be a code error. Check:
- Terminal for error messages
- Browser console (F12) for errors
- That all imports in `layout.tsx` are correct
