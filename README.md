# Duffs on the Bluffs Invitational

The 2027 trip charter for [duffs.apperly.dev](https://duffs.apperly.dev). The
site is plain HTML, CSS, and JavaScript.

## Updating the charter

- Edit [site/index.html](site/index.html) for itinerary, copy, fees, tee times,
  and links. When changing a first tee time, update both the itinerary and its
  round. Times are local to Red Wing.
- Update the Live Scoring and Leaderboard section when Jeff creates the 2027
  Squabbit event. Add the event link Jeff approves for the intended audience.
- Update Lodging when the booking is confirmed. Add a poll link inside SWAG if
  the group decides to vote.
- Put web-sized images in [site/images](site/images). The current images come
  from the original charter.
- Keep the site's published copy close to Jeff's charter. Share cabin access
  details, private roster details, and individual payments outside this repo.

Run `python3 -m http.server 8080 --directory site` and open
`http://localhost:8080`. Check the page on a narrow screen and try the packing
checklist. It stores selections in that browser.

Push updates to a branch and open a pull request. A push to `main` deploys
automatically once the server and Actions secrets are configured.

## Apperly deployment

GitHub Actions uploads `site/` to a versioned release on the Apperly server.
Caddy serves the current release directly. The deploy script compares the page
served over HTTPS with the uploaded release and restores the previous release
if the check fails.

One-time server setup:

1. Create `/srv/duffs-on-the-bluffs` and its `releases` directory, owned by
   `deploy:deploy` with mode `0755` so Caddy can read the site.
2. Add the host block from [deploy/duffs.caddy](deploy/duffs.caddy) to the
   existing Caddy configuration. Verify DNS, validate the combined
   configuration, and reload Caddy.
3. Install `deploy/receive-release.py` and `deploy/release.sh` in
   `/home/deploy/.local/lib/duffs-deploy/` with mode `0700`. In `deploy`'s
   `~/.ssh/authorized_keys`, prefix the dedicated Duffs public key with
   `restrict,command="/usr/bin/python3 /home/deploy/.local/lib/duffs-deploy/receive-release.py"`
   and a space. This key accepts a site archive and can activate only a Duffs
   release. If these server scripts change, update the installed copies over
   your normal SSH login.
4. Set the repository Actions secrets `DUFFS_SSH_HOST` (the Apperly host),
   `DUFFS_SSH_KEY` (the dedicated deployment key), and
   `DUFFS_SSH_KNOWN_HOSTS` (the verified SSH host key line). Run **Deploy Duffs
   to Apperly** from the Actions tab for the initial release.

Use **Settings → Collaborators** to invite Jeff's GitHub account. His agent can
then use his GitHub access to push branches without server credentials.
