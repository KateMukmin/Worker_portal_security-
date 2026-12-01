# Security Improvements for Worker Portal: Prototype

A clickable prototype with three parts, one per tab:

1. Admin Login Before Verify Account
2. Launch Worker Portal
3. Project Switcher and Today's PIN

Prototype admin login inside the prototype: a.reyes@fca.com / Admin#2026

## Files

- `index.html`: the prototype
- `assets/`: logo, illustration and flag images
- `proxy.js`, `vercel.json`, `package.json`: password protection on Vercel

## Deploy

1. In GitHub, create a new private repository and upload everything in this folder, keeping the `assets` folder as is.
2. In Vercel, choose Add New > Project and import that repository.
3. Set Framework Preset to **Other**. Leave Build Command and Output Directory empty.
4. Under Environment Variables, add:
   - Key: `PROTOTYPE_PASSWORD`
   - Value: the password
5. Click Deploy.

## Password

Visitors see a page that asks only for the password. Once entered, the browser remembers it for 30 days. To change the password, edit `PROTOTYPE_PASSWORD` in Vercel (Settings > Environment Variables) and redeploy.

Each part has its own link: add `#part-1`, `#part-2` or `#part-3` to the end of the Vercel URL.
