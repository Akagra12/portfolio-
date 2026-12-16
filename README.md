# Akagra Gangwar

[View the public portfolio](https://portfolio-sable-five-eto92wklxf.vercel.app/) · [Download the résumé](https://portfolio-sable-five-eto92wklxf.vercel.app/resume.pdf)

I’m a machine learning intern at Yoga Flow Private Limited and a computer science student at Bennett University. This portfolio covers my work on yoga pose recognition, computer vision, speech processing and full-stack applications.

## Run locally

The site uses static HTML, CSS and JavaScript. There is no build step. Open `index.html` directly or run a local server from the repository root.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost](http://127.0.0.1:8000/).

## Update the site

- `index.html` contains the introduction, experience, selected projects and contact information.
- `projects.html` contains eight projects and their case studies. A project has a shareable URL such as [ScreenGuard AI](https://portfolio-sable-five-eto92wklxf.vercel.app/projects#screenguard).
- `skills.html`, `credentials.html` and `about.html` cover technologies, certifications, coding events, education and profiles.
- `style.css` and `pages.css` control the layout and light and dark themes.
- `script.js` provides navigation, theme selection, filtering, project dialogs and email copying.
- `sculpture.js` draws an interactive 3D trefoil with WebGL and a Canvas fallback. Drag or use arrow keys to rotate it. The animation pauses offscreen and starts paused with reduced motion enabled.
- `assets/` contains the project illustrations, monogram and locally hosted Geist font with its license.
- `resume.pdf` is the file linked from every page. Replace it with the latest public copy when updating the résumé.

Vercel serves the static files from the repository root. The clean routes and response headers are configured in `vercel.json`.

## Contact

[Email](mailto:akagraace@gmail.com) · [LinkedIn](https://www.linkedin.com/in/akagra-gangwar-0a6770281) · [GitHub](https://github.com/Akagra12) · [LeetCode](https://leetcode.com/u/Akagra1/)
