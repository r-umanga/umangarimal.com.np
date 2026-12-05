# Umanga portfolio — professional pass

Drop these files over your project, keeping the same paths:

    dist/index.html   dist/style.css   dist/robots.txt   dist/sitemap.xml   vercel.json

Nothing else changed. Theme, fonts, colours, 3D camera, gallery, photobook all untouched.

## What changed
1. SEO / trust: new title + description, robots/keywords/geo meta, JSON-LD Person schema, robots.txt, sitemap.xml
2. Copy: "Still figuring it all out" -> "Front-end developer"; header note -> "PHOTOGRAPHY · FILM · WEB / KATHMANDU, NEPAL"
3. New Services section (#services): Photography, Film & video, Web + 4-step process
4. Nav: Work, About, Projects, Toolkit, Services (Certified link moved to footer)
5. Footer: link row (Work, About, Services, Certifications, Contact, Instagram, GitHub, Email)
6. vercel.json: security headers

## Fix before launch
- WhatsApp number is a placeholder (9779800000000) in dist/content.js (line ~415) and dist/personal.js (line ~142). Replace with your real number.
- Contact form only prepares a message; it does not send.
