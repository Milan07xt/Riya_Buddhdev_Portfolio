# Supabase portfolio sync

The portfolio uses Supabase for shared data when its project URL and publishable
anon key are configured. The anon key is intended for browser use; never put a
service-role key in this file.

1. In Supabase, run the SQL in `supabase-setup.sql`.
2. Disable public sign-ups in Authentication settings and create an admin user
   from the Supabase dashboard.
3. Set the project URL and publishable anon key in `js/supabase-config.js`.
4. Deploy the changed site files. Use the same Supabase project URL/key for the
   local and deployed copy.
5. Sign in at `admin-login.html` using the admin user's email and password.

The portfolio reads the shared row when it loads. Admin saves, resets, and
deletes are written to Supabase first, then cached in the current browser.
Without configuration, the existing demo login and browser-only storage remain
available for local development; they do not sync to the deployed site.
