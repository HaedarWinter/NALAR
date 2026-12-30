# Password Management Without Transactional SMTP

NALAR enforces a strict \$0 operating budget and private invite-only access alongside optional Google OAuth, so we expose in-session password updates (revoking other sessions) in the Saya settings screen plus an owner CLI reset helper instead of integrating an email delivery vendor for forgot-password links. Adding an external email provider (such as Resend) later remains straightforward because user credentials live in standard Better Auth tables, while keeping current deployments free of domain DNS verification and vendor secrets.
