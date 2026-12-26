# ClaimEase — Mobile App (Expo SDK 58 / React Native)

The **ClaimEase Mobile App** brings on-the-go motor insurance claims operations to **Policyholders**, **Field Officers**, and **Approved Garages** in Sri Lanka — connected live to the Azure Spring Boot backend (`Claim-Ease-backend`).

- **Live Web Portal:** [https://claim.dsrzone.com](https://claim.dsrzone.com)
- **Backend Repository:** [`Claim-Ease-backend`](https://github.com/damith-sandunika/Claim-Ease-backend)
- **Web Portal Repository:** [`Claim-Ease-frontend`](https://github.com/damith-sandunika/Claim-Ease-frontend)

---

## Channel-Based Role Architecture

- **Mobile-First Roles:**
  - **Policyholder:** View policies, report roadside accidents with GPS & camera photos, track claim status in real time, receive native push notifications, and update profile avatar.
  - **Field Officer:** Overview dashboard with priority inspection spotlight, Pending & Completed case lists with vehicle photo banners, **Vehicle Identity Hero Card** (full-width car photo + Policy baseline angle strip + 1-tap Call Customer & Google Maps navigation), and the **4-Step On-Site Inspection Wizard** with **Inspect with AI** (Before-vs-After exact pixel-aligned damage markers + 1-tap Auto-Fill + itemized AI/manual damaged parts editor).
  - **Approved Garage:** View incoming quote requests, inspect vehicle damage, and submit itemized estimates & final bills.
- **Back-Office Roles (`Claims Officer`, `Claims Manager`, `Admin`):** Automatically routed to `WebPortalOnlyScreen` with a 1-tap launch to `https://claim.dsrzone.com`.

---

## Key Mobile Features

- **Unified Authentication:** Email/Password Login, **Google Sign-In**, Customer Registration, and **Forgot Password via 6-Digit SMS/Email OTP**.
- **Native Push Notifications:** Powered by `expo-notifications` + backend Expo Push API, plus smart `/unread-count` background polling and vehicle thumbnails inside every notification card.
- **PDPA-2022 Safe AI Visual Inspection (`AiAssistantCard.js`):** Captures 4-angle damaged photos (`FRONT`, `REAR`, `LEFT`, `RIGHT`), runs high-detail Before-vs-After AI Vision comparison, draws clickable numbered damage bounding boxes aligned to the photo's natural aspect ratio, and auto-fills Step 4 itemized parts & Sri Lanka 2026 LKR estimates.
- **Crash-Proof Mobile UX:** Wrapped in `MobileErrorBoundary` with 45s AI request timeouts and secure JWT storage via `expo-secure-store`.

---

## Running Locally & Building APK

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server
npx expo start

# 3. Verify Android production bundle
npx expo export --platform android

# 4. Build standalone Android APK (EAS)
eas build --platform android --profile preview
```

### Environment Variables (`.env`)
```env
EXPO_PUBLIC_API_BASE_URL=https://claimease-rg-ggb0c8fwapfhf3bs.centralindia-01.azurewebsites.net/api/v1
EXPO_PUBLIC_WEB_URL=https://claim.dsrzone.com
```
