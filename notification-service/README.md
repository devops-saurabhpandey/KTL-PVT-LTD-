# Vehicle Enquiry WhatsApp Notification Service

A small Node.js backend for the GitHub Pages vehicle enquiry form. It sends an **internal notification** to the configured business owner number through the official Meta WhatsApp Cloud API. It does not store enquiry records.

## Current status

This is integration code only. It is not live until it is deployed on an HTTPS server and configured with Meta credentials and an approved WhatsApp message template. GitHub Pages cannot run this backend.

The API sender number configured in Meta should be a separate WhatsApp Business Platform sender number. The alert destination defaults to `917392916676`. The service uses a server-side access token; never put the token in HTML, JavaScript, GitHub Pages files, or a public repository.

## Meta setup required

1. Sign in to Meta for Developers and create/select a Meta app with the WhatsApp product.
2. Connect a WhatsApp Business Account and register a sender phone number for Cloud API. Use a sender number distinct from the owner alert destination.
3. Obtain a durable access token with `whatsapp_business_messaging` permission and note the sender's Phone Number ID.
4. In WhatsApp Manager, create and get approval for a **UTILITY** template named `vehicle_enquiry_alert`, language `en_US`, with this body and seven text placeholders:

   ```
   New website vehicle enquiry
   Name: {{1}}
   Customer mobile: {{2}}
   Section: {{3}}
   Model: {{4}}
   City: {{5}}
   Preferred contact: {{6}}
   Requirement: {{7}}
   ```

5. Ensure the alert destination number has opted in to receive the business's WhatsApp notifications and can receive messages from the API sender.

Official starting point: https://developers.facebook.com/documentation/business-messaging/whatsapp/overview

## Environment variables

Set these on the private server/service manager, never in this repository:

- `PORT=8787`
- `WA_PHONE_NUMBER_ID=<Meta sender Phone Number ID>`
- `WA_ACCESS_TOKEN=<durable Meta access token>`
- `WA_ALERT_TO=917392916676`
- `WA_TEMPLATE_NAME=vehicle_enquiry_alert`
- `WA_TEMPLATE_LANGUAGE=en_US`
- `GRAPH_API_VERSION=v27.0`
- `ALLOWED_ORIGIN=https://devops-saurabhpandey.github.io`

## Run behind HTTPS

Use Node.js 20 or later. The service binds to `127.0.0.1` and should be exposed only through a properly secured HTTPS reverse proxy on a server you control. Do not expose the process directly to the public internet. Configure proxy body limits, TLS, firewall rules, monitoring, restart policy, and backups for the host configuration.

```sh
cd notification-service
npm run check
npm start
```

Health check: `GET /healthz`

Lead notification endpoint: `POST /api/enquiries`

The service validates fields, restricts browser Origin, limits request size, applies a basic per-process IP rate limit, and does not log or persist lead details. For production, add durable rate limiting/WAF protection and operational monitoring at the reverse proxy.

## Connect the static form

After the backend is deployed on your HTTPS domain, set `NOTIFICATION_API_URL` in the page's JavaScript to:

```js
const NOTIFICATION_API_URL = "https://YOUR-OWN-SERVER.example/api/enquiries";
```

The website's API URL is public by design; all credentials remain server-side. Do not enable the frontend call until the HTTPS endpoint and approved template have been tested.
