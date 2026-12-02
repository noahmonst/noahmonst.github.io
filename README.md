# Portfolio site

Plain HTML/CSS/JS. No build tools, no framework.

- `index.html`: page structure and copy
- `style.css`: look (colors and fonts at the top in `:root`)
- `main.js`: builds the work cards, hover previews, video player
- `works.js`: list of pieces. **Generated**, do not edit by hand
- `media/`: silent compressed videos, posters, and `montage.mp4` (looping supercut in the header). Generated
- `tools/build_media.py`: edit the `WORKS` list here to add/remove/reorder pieces, trims (`end=`) and montage hits, then run it
- `tools/find_dead_space.py`: lists black/white/frozen/silent stretches at the ends of each source
- Brand is **Doghouse Media** (domain doghousemedia.com not bought yet). Keep the legal name off this site. The contact link in `index.html` (search `CONTACT`) still points at a Gmail address with the legal name in it; swap it for a brand address.
- After changing CSS/JS, bump the `?v=` number on the links in `index.html` so browsers load the new files.
- `tools/grab-frames.ps1`: pulls still frames from videos (used to review edits)

## Add or change a piece

1. Open `tools/build_media.py`, edit `WORKS` (title, section, source file, preview start, one-line note).
2. In PowerShell, from this folder:

```powershell
python tools/build_media.py
```

3. Refresh the page.

## Preview locally

```powershell
python -m http.server 8123
```

Then open http://localhost:8123 in a browser. Stop with Ctrl+C.

## Put it online (GitHub Pages, free)

You have not deployed a site before, so step by step:

1. Make a free account at github.com.
2. Click **New repository**. Name it `<your-username>.github.io` (exactly, so the site lives at `https://<your-username>.github.io`). Public. Create.
3. On the new repo page click **uploading an existing file**. Drag in everything in this folder **except** the `tools` folder. Commit.
   - GitHub's web uploader takes up to 100 files at once and 25 MB per file. A few videos here are bigger than 25 MB, so for those use GitHub Desktop (desktop.github.com): clone the repo, copy the files into it, Commit, Push. That allows files up to 100 MB.
4. Repo **Settings > Pages**: Source = "Deploy from a branch", Branch = `main`, folder `/ (root)`. Save.
5. Wait 1-2 minutes, then open `https://<your-username>.github.io`.
6. Put that URL in `freelance-acquisition/config.md` as `video_portfolio_url`.

## Notes

- Many edits use copyrighted music and footage (anime, runway, music videos). That is normal for an editing portfolio, but if a rights holder complains, take that piece down. The footer says sources belong to their owners.
- Before publishing, confirm every piece here is your own edit.
