# Contact and iOS waitlist

Astro still generates static HTML. `SubmissionForm.astro` posts JSON to
`https://vocakeep.com/api/forms.php`; `PUBLIC_FORMS_ENDPOINT` overrides this at
build time. The form carries the page locale, not a separately detected browser
locale, so manual language selection also controls the confirmation email.

The contact form sends a transactional message to `contact@vocakeep.com` with
the validated submitter as Reply-To. It never creates a marketing subscription.
The iOS waitlist uses Brevo's double opt-in API. Only the confirmation click
adds a contact to list 3. Six separate active templates avoid relying on
unconfirmed contact attributes to determine the confirmation email language.
Sender: `updates@vocakeep.com`; Reply-To: `contact@vocakeep.com`.

Deploy `server/forms.php` as `/public_html/api/forms.php`. Deploy
`server/FormService.php` and a populated copy of `server/config.example.php` as
`/vocakeep-private/FormService.php` and `/vocakeep-private/config.php`, outside
the web root. The private directory also holds rate-limit/idempotency state.
No API key belongs in Astro environment variables, public assets or Git.

Provisioned template IDs: en=5, pl=6, de=7, es=8, fr=9, uk=10. Templates use
`{{ params.DOIurl }}` for the API-generated confirmation link. The contact
attributes WAITLIST_LANGUAGE, WAITLIST_CONSENT and WAITLIST_REQUESTED_AT record
the requested locale, consent text version (`ios-launch-v1`) and request time.
Never add contacts straight to the waitlist to work around an API failure.

`scripts/provision-brevo.mjs` maintains the six named templates from
`server/mail-copy.json` and creates missing attributes. Pass the key using
`BREVO_API_KEY` in the process environment. Its output contains only template
IDs, which must be copied into the private server configuration.

The API accepts only configured browser origins and JSON POSTs, validates all
fields, uses a honeypot and limits each source IP to 10 attempts/hour and all
requests to 180/day. REMOTE_ADDR is used directly; forwarded headers are not
trusted. The daily cap leaves room in Brevo Free's email allowance. This is
basic abuse protection, not a CAPTCHA; review limits as traffic grows.
Waitlist confirmations also have a 60-second cooldown and a limit of three
attempts per recipient per hour, shared across source IPs and email casing.
Request state is atomically replaced under a separate, stable file lock.

An identical request ID and payload cannot send a second message. Unknown
provider outcomes are retained as uncertain, and the UI offers direct email
instead of claiming success. Definitive provider errors can be retried.
Request IDs, content fingerprints and IPs are stored as keyed hashes, not raw
values. Expired entries are removed on the next request (24-hour request
window, one-hour IP and hashed recipient window). Website and mail-provider logs have their own
retention settings. The UI leaves text in place after an error and does not
persist message drafts in browser storage.

Already listed contacts do not receive another confirmation. Blocklisted
contacts remain blocked, even if they submit this form again. The form provides
a contact address for help; resolve renewed consent with the owner before any
resubscription and still require email confirmation. Never automatically clear
Brevo blocklisting or change the language of an already confirmed contact
based only on an unauthenticated form submission.

Run `npm test` and `npm run test:server` (PHP 8.1+ with mbstring). The server
tests inject a fake provider and do not send mail or require an API key.

The restricted key named `VocaKeep website forms` has Transactional email and
Contacts permissions. Brevo groups create/edit/delete permissions together.
It expires December 18, 2027, or after 90 days unused. Renew before expiration
and replace the private configuration; avoid printing keys in logs.

The generated confirmation redirect is the localized `/ios-waitlist/` URL
with `?confirmed=1`. That query changes the displayed confirmation message;
it never changes contact membership or grants access. All membership changes
are handled by Brevo's confirmation link.

For development, explicitly allowed localhost origins have a server-configured
`confirmation_bases` override back to localhost. The GitHub Pages test origin
uses its deployment prefix. Arbitrary return URLs from submitted data are never
accepted. Remove development origins when the public site is launched.

Legal operator details in the existing policy remain marked as drafts and
must be completed before public launch. Form notices describe the iOS launch
only, not a general newsletter. `privacy@vocakeep.com` handles data enquiries.
