---
title: A new Linux server: first hour checklist
desc: Firewall, SSH keys, a proper systemd service and logs you can search. What to do on a new Ubuntu or Debian server before it does any real work.
tool: linux
tag: SUDO UFW
date: 2026-09-24
answer: Allow SSH through the firewall before you enable it, switch SSH to keys only, run your app as its own user under systemd, and read its logs with journalctl.
updated: 2027-01-01
order: 12
---
A public server gets login attempts within minutes of going online. This is the short list for Ubuntu and Debian.

## Firewall, in this order

```sh
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80,443/tcp
sudo ufw enable
```

The order matters. Enable the firewall before allowing SSH and you lock yourself out.

## SSH with keys only

First check that you can log in with a key, and keep that session open. Then make `/etc/ssh/sshd_config.d/10-hardening.conf`:

```txt
PermitRootLogin no
PasswordAuthentication no
```

Test it, then reload:

```sh
sudo sshd -t && sudo systemctl reload ssh
```

On Fedora and similar systems the service is called `sshd`. Open a second connection to check before you close the first.

## Run your app as a service

Do not leave it running in a terminal session. Create `/etc/systemd/system/api.service`:

```txt
[Unit]
Description=API
After=network-online.target
Wants=network-online.target

[Service]
User=api
WorkingDirectory=/srv/api
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure
RestartSec=5
Environment=NODE_ENV=production
NoNewPrivileges=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now api
```

Give it its own user. If someone breaks into the app, they get that user and not your account. `systemd-analyze verify` checks the file for mistakes.

## Read the logs

```sh
journalctl -u api -f
journalctl -u api --since "1 hour ago" -p err
```

## See what is listening

```sh
sudo ss -tulpn
```

Anything bound to `0.0.0.0` can be reached from outside, unless the firewall stops it. Databases should say `127.0.0.1`.

When it runs slowly later, try the [Linux health check job](/job#start=linux-health).
