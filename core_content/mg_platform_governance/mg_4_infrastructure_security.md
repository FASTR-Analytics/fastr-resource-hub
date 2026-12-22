---
marp: true
theme: fastr
paginate: true
---

## Protection in transit and on the server

- All traffic between users and the platform is **encrypted (HTTPS)**, with certificates renewed automatically
- Passwords, keys and other secrets **stay on the server**; the platform refuses to start if one is missing
- Direct server access is limited to **two authorized engineers**, using cryptographic keys, not passwords
- Analyses run in **throwaway containers** that see only their own working folder and are deleted when they finish

<!--
PRESENTER NOTES:
- TLS is terminated by nginx with certificates managed by certbot; SSH access is key-based only.
- Secrets are passed to the containers at startup and are never sent to the browser.
-->
