# Interactive 3D portfolio

Explore a Blender room in Three.js. Select objects to open portfolio sections or use the keyboard links. A text-based menu is available without WebGL.

## Run locally

Use Node.js 24 LTS and npm. From the project root, run

```sh
npm ci
npm run dev
```

Open the address Vite prints, normally [the local portfolio](http://localhost:5173/xyprez-3D-portfolio/). To test the production build, run `npm run build` followed by `npm run preview`. Open [the preview](http://localhost:4173/xyprez-3D-portfolio/).

## Update the portfolio

- Edit `src/content.js` for text, links, image paths, and the page title and description. Keep the first two projects in monitor order. Put images in `public/images/` and replace `public/resume.pdf` when ready.
- The social preview is `public/images/portfolio-preview.jpg` (1200 × 630). The Pages workflow supplies its absolute URL at build time. Local builds use a placeholder domain.
- The optimized model is committed. To rebuild it, put the original Blender export at `source/room_full.glb`, run `npm run optimize:model`, and review `public/models/room.optimized.glb` before committing it. The source export stays local.
- Compare [Auto](http://localhost:5173/xyprez-3D-portfolio/?quality=auto), [High](http://localhost:5173/xyprez-3D-portfolio/?quality=high), [Balanced](http://localhost:5173/xyprez-3D-portfolio/?quality=balanced), and [Low](http://localhost:5173/xyprez-3D-portfolio/?quality=low). Remove the query to restore automatic quality.

## Publish on GitHub Pages

1. Create an empty public GitHub repository named `xyprez-3D-portfolio`. Skip the README, license and .gitignore. Keep this spelling and capitalization in sync with `base` in `vite.config.js`.
2. From this local repository on `master`, replace `YOUR-USERNAME` below and run the following once. Only committed files and their history are pushed.

   ```sh
   git branch -m main
   git remote add origin https://github.com/YOUR-USERNAME/xyprez-3D-portfolio.git
   git push -u origin main
   ```

3. In the repository, open **Settings > Pages > Build and deployment**. Choose **GitHub Actions** as the source.
4. Open **Actions > Deploy portfolio to GitHub Pages**. If the first push ran before Pages was enabled, select **Run workflow** on `main`. Check that both jobs succeed.
5. Visit `https://YOUR-USERNAME.github.io/xyprez-3D-portfolio/`. Each subsequent push to `main` builds and publishes only `dist/` and refreshes the asset version.
