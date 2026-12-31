# JayTech Digitals — Customer Feedback

A responsive customer feedback survey with 15 required 1–5 ratings. Submissions are sent to your inbox through Resend using a Netlify Function; the Resend API key stays server-side.

## Netlify environment variables

Add these in **Netlify → Site configuration → Environment variables**:

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | Your secret API key from Resend |
| `FEEDBACK_TO` | The inbox where feedback should arrive |
| `RESEND_FROM` | A verified sender, e.g. `JayTech Feedback <feedback@jaytech.online>` |

Do not put the Resend API key in HTML, JavaScript, or any variable prefixed with `VITE_` / `NEXT_PUBLIC_`. Keep it private.

## Resend setup

1. Sign in at https://resend.com and create an API key.
2. Add and verify the domain you will send from (for example, `jaytech.online`) in Resend.
3. Add the DNS records Resend provides to your domain's DNS manager.
4. Set `RESEND_FROM` to an email address on that verified domain, for example `JayTech Feedback <feedback@jaytech.online>`.
5. Set `FEEDBACK_TO` to the inbox where you want to receive survey submissions.

The sender domain must be verified by Resend before production sending. Do not use a made-up sender address unless that domain has been verified.

## Deploy

1. In Netlify, choose **Add new site → Import an existing project**.
2. Connect GitHub and select `codewiz2025/feedback`.
3. Keep the build command empty; the included `netlify.toml` sets the publish directory and function folder.
4. Add the three environment variables above.
5. Deploy the site. If you add or change environment variables after deploying, trigger a new deploy so the function receives them.
6. Test a submission and check the inbox set in `FEEDBACK_TO`.

## Local development

Install the Netlify CLI, then run `netlify dev` from the project folder. Netlify Functions need the three environment variables to send a real email.

## Survey rating guide

1 = Very poor · 2 = Poor · 3 = Fair · 4 = Good · 5 = Excellent.

The form asks about product quality, structure, design, usability, mobile experience, functionality, performance, understanding requirements, communication, response time, progress updates, professionalism, respect, delivery time and value.
