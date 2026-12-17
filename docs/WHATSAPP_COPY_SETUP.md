# Automatic WhatsApp copy of every enquiry

When a customer sends a website form, the admin gets it on WhatsApp by itself: one message for each product, with its photo, quantity, sizes and the customer's details. WhatsApp only allows this through Meta's official service, so it needs a one-time setup.

Until it is set up, the enquiry page has a **Send to admin WhatsApp** button that opens WhatsApp with everything typed in.

## 1. Meta account and sending number

1. Go to developers.facebook.com, sign in with Facebook, then **Create app**. Choose **Connect with customers through WhatsApp** and make a business portfolio if it asks.
2. Open **API Setup**. Meta gives you a free **test number**. It can send to up to 5 numbers that you add, which is enough for the admin.
3. Under **To**, add the admin's WhatsApp number (+91 73389 70698) and type the code WhatsApp sends you.
4. Copy the **Phone number ID**. It is a long number, not the phone number itself.

The sending number must be different from the admin's own number. The test number already is.

## 2. The message

**WhatsApp Manager → Message templates → Create template**, in the account of the test number.

- Category: **Utility**. Name: `new_enquiry`. Language: **English** (code `en`).
- Header: **Media → Image**. Upload any product photo as the sample.
- Body, exactly this:

```
New enquiry for *{{1}}*
Quantity: {{2}}
Sizes: {{3}}

Customer: {{4}}
Phone: {{5}}
Message: {{6}}

Reference {{7}}. Open your admin panel to see everything.
```

- Samples: `Ring Tubular Heaters`, `2`, `Length (mm): 150`, `Ravi, Ravi Plastics`, `98765 43210`, `Need it this week`, `ABC234`.

Submit it and wait for Meta to approve it.

## 3. The access key (secret)

1. **Business Settings → System users → Add**. Give it your app and your WhatsApp account, both with full control.
2. **Generate token** for the app. Expiry: **Never**. Permissions: `whatsapp_business_messaging` and `whatsapp_business_management`.
3. In Supabase: **Integrations → Vault → Secrets → Add new secret**. Name `whatsapp_token`, and paste the key as the value.

Never put this key in the website, in a chat or in an email. The temporary key on the API Setup page stops after some hours, so don't use that one.

## 4. Switch it on in Supabase

1. **SQL Editor → New query** → paste all of `supabase/migrations/20261217000200_whatsapp_copy.sql` → **Run**. Safe to run twice.
2. New query, with your own two values:

```sql
update public.site_settings set value = to_jsonb('PHONE-NUMBER-ID'::text) where key = 'whatsapp_sender_id';
update public.site_settings set value = to_jsonb('https://YOUR-PROJECT.supabase.co'::text) where key = 'project_url';
```

3. Send a test enquiry from the website. The enquiry page in the admin panel says whether the copy was sent, or what WhatsApp answered.

To change who receives the copy, change `whatsapp_alert_number` in the same table (with 91 in front, no + or spaces). With the test number, add that person under **To** first.

## Good to know

- Up to 10 products are sent per enquiry. The admin panel always shows all of them.
- "Sent" means WhatsApp accepted the message.
- If WhatsApp has a problem, the enquiry is still saved in the admin panel.
- Customer names and phone numbers pass through Meta, so the Privacy page must say so.
