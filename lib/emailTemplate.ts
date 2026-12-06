export interface AtelierEmailOptions {
  badge?: string;
  title?: string;
  otpCode?: string;
  message?: string;
  bodyHtml?: string;
  bannerImageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footnote?: string;
  logoSrc?: string;
}

const DEFAULT_LOGO_URL =
  process.env.EMAIL_LOGO_URL ||
  "https://www.harishadesigners.com/harisha_logo.jpg";

/**
 * Returns the hosted public HTTPS logo URL with NO attachments
 * so Gmail never displays an attachment chip in the inbox list.
 */
export function getHarishaLogoAsset() {
  return {
    logoSrc: DEFAULT_LOGO_URL,
    attachments: [] as any[],
  };
}

/**
 * Master Harisha Designers Atelier HTML Email Template.
 * Reuse across OTP, Welcome, Coupons, Broadcasts, and Order Notifications.
 */
export function buildAtelierEmail({
  badge = "Atelier Notification",
  title = "",
  otpCode = "",
  message = "",
  bodyHtml = "",
  bannerImageUrl = "",
  ctaLabel = "",
  ctaUrl = "",
  footnote = "If you did not initiate this request, you may safely ignore this message.",
  logoSrc = DEFAULT_LOGO_URL,
}: AtelierEmailOptions): string {
  const spacedDigits = otpCode
    ? otpCode
        .split("")
        .map(
          (digit) => `
            <td align="center" style="padding: 0 5px;">
              <div class="otp-digit" style="width: 48px; height: 58px; line-height: 58px; background-color: #FFFFFF; border: 1px solid #E5DFD5; border-bottom: 2px solid #0A3622; border-radius: 4px; font-size: 28px; font-weight: 500; color: #0A0A0A; text-align: center; font-family: 'Georgia', 'Times New Roman', serif;">
                ${digit}
              </div>
            </td>`
        )
        .join("")
    : "";

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>Harisha Designers</title>
  <style type="text/css">
    @keyframes atelierRise {
      0% { opacity: 0; transform: translateY(16px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes atelierShimmer {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
    @keyframes atelierGlow {
      0%, 100% { box-shadow: 0 18px 45px rgba(10, 54, 34, 0.06); }
      50% { box-shadow: 0 22px 55px rgba(10, 54, 34, 0.12); }
    }
    @keyframes digitPop {
      0% { opacity: 0; transform: scale(0.92); }
      100% { opacity: 1; transform: scale(1); }
    }
    .atelier-card {
      animation: atelierRise 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards, atelierGlow 5s ease-in-out infinite;
    }
    .atelier-bar {
      background: linear-gradient(90deg, #0A3622, #C5A059, #0A3622, #185A3B);
      background-size: 250% 100%;
      animation: atelierShimmer 6s ease infinite;
    }
    .otp-digit {
      animation: digitPop 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .atelier-btn:hover {
      background-color: #062115 !important;
      letter-spacing: 0.28em !important;
    }
    @media only screen and (max-width: 520px) {
      .email-shell { padding: 24px 12px !important; }
      .email-pad { padding-left: 22px !important; padding-right: 22px !important; }
      .brand-logo { height: 56px !important; }
      .brand-name { font-size: 14px !important; letter-spacing: 0.2em !important; }
      .otp-digit { width: 42px !important; height: 52px !important; line-height: 52px !important; font-size: 24px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F4F1EC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #0A0A0A;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="email-shell" style="background-color: #F4F1EC; padding: 48px 20px;">
    <tr>
      <td align="center">
        <!-- MAIN ATELIER CARD -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="atelier-card" style="max-width: 520px; background-color: #FFFFFF; border-radius: 6px; border: 1px solid #E8E3DA; box-shadow: 0 20px 50px rgba(10, 54, 34, 0.06); overflow: hidden;">

          <!-- ANIMATED EMERALD & GOLD TOP ACCENT BAR -->
          <tr>
            <td class="atelier-bar" height="4" style="height: 4px; background-color: #0A3622; background: linear-gradient(90deg, #0A3622 0%, #C5A059 50%, #0A3622 100%); font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- HEADER: LARGER OFFICIAL LOGO + NAME SIDE BY SIDE -->
          <tr>
            <td align="center" class="email-pad" style="padding: 36px 40px 26px; background-color: #FFFFFF;">
              <a href="https://www.harishadesigners.com" target="_blank" style="text-decoration: none; display: inline-block;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                  <tr>
                    <td valign="middle" style="padding-right: 16px;">
                      <img
                        src="${logoSrc}"
                        alt="Harisha Designers Logo"
                        height="76"
                        class="brand-logo"
                        style="display: block; height: 76px; width: auto; max-width: 150px; border: 0; outline: none; object-fit: contain;"
                      />
                    </td>
                    <td valign="middle" style="text-align: left; border-left: 1px solid #EAE4D9; padding-left: 16px;">
                      <span class="brand-name" style="display: block; font-size: 16px; font-weight: 700; letter-spacing: 0.26em; color: #0A0A0A; text-transform: uppercase; line-height: 1.25; white-space: nowrap;">
                        Harisha Designers
                      </span>
                      <span style="display: block; font-size: 9px; font-weight: 600; letter-spacing: 0.28em; color: #8A8175; text-transform: uppercase; margin-top: 4px; white-space: nowrap;">
                        Bespoke Luxury Atelier
                      </span>
                    </td>
                  </tr>
                </table>
              </a>
              <div style="width: 48px; height: 1px; background-color: #C5A059; margin: 22px auto 0 auto;"></div>
            </td>
          </tr>

          <!-- OPTIONAL BANNER IMAGE (For Broadcasts / Launches) -->
          ${
            bannerImageUrl
              ? `<tr>
                  <td align="center" class="email-pad" style="padding: 0 40px 24px;">
                    <img src="${bannerImageUrl}" alt="Harisha Designers" style="display: block; width: 100%; max-width: 440px; height: auto; border-radius: 4px; border: 1px solid #EFECE6;" />
                  </td>
                </tr>`
              : ""
          }

          <!-- MAIN CONTENT AREA -->
          <tr>
            <td align="center" class="email-pad" style="padding: 6px 40px 42px;">

              <!-- STATUS PILL BADGE -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto 22px auto;">
                <tr>
                  <td style="background-color: #FAF8F5; border: 1px solid #E5DFD5; border-radius: 999px; padding: 6px 16px;">
                    <span style="font-size: 9px; font-weight: 700; letter-spacing: 0.28em; color: #0A3622; text-transform: uppercase;">
                      ${badge}
                    </span>
                  </td>
                </tr>
              </table>

              ${
                title
                  ? `<h1 style="font-size: 20px; font-weight: 400; letter-spacing: 0.14em; color: #0A0A0A; text-transform: uppercase; margin: 0 0 18px 0; line-height: 1.4;">
                      ${title}
                    </h1>`
                  : ""
              }

              <!-- OTP DIGITS BLOCK -->
              ${
                otpCode
                  ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAF8F5; border: 1px solid #EAE4D9; border-radius: 6px; margin: 4px 0 28px 0;">
                      <tr>
                        <td align="center" style="padding: 26px 16px;">
                          <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                            <tr>
                              ${spacedDigits}
                            </tr>
                          </table>
                          <p style="font-size: 9px; font-weight: 700; letter-spacing: 0.22em; color: #8A8175; text-transform: uppercase; margin: 16px 0 0 0;">
                            One-Time Private Access Code
                          </p>
                        </td>
                      </tr>
                    </table>`
                  : ""
              }

              <!-- BODY MESSAGE / CUSTOM HTML -->
              ${
                message
                  ? `<p style="font-size: 13px; line-height: 1.85; color: #4A4A4A; margin: 0 0 24px 0; max-width: 390px;">
                      ${message}
                    </p>`
                  : ""
              }

              ${bodyHtml ? `<div style="margin: 0 0 24px 0; text-align: left;">${bodyHtml}</div>` : ""}

              <!-- OPTIONAL CTA BUTTON -->
              ${
                ctaLabel && ctaUrl
                  ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 8px auto 24px auto;">
                      <tr>
                        <td align="center" bgcolor="#0A3622" style="border-radius: 4px;">
                          <a href="${ctaUrl}" target="_blank" class="atelier-btn" style="display: inline-block; padding: 14px 32px; font-size: 10px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: #FAF8F5; text-decoration: none; border-radius: 4px; background-color: #0A3622;">
                            ${ctaLabel}
                          </a>
                        </td>
                      </tr>
                    </table>`
                  : ""
              }

              ${
                footnote
                  ? `<p style="font-size: 11px; line-height: 1.7; color: #8C867E; margin: 0; max-width: 380px;">
                      ${footnote}
                    </p>`
                  : ""
              }
            </td>
          </tr>

          <!-- SIGNATURE ATELIER FOOTER -->
          <tr>
            <td align="center" class="email-pad" style="padding: 30px 40px 34px; background-color: #FAF8F5; border-top: 1px solid #EDE8DF;">
              <p style="font-size: 9px; color: #9C968D; letter-spacing: 0.18em; line-height: 1.8; margin: 0 0 18px 0; text-transform: uppercase;">
                &copy; ${new Date().getFullYear()} Harisha Designers.<br />
                Bespoke Luxury Atelier &bull; All Rights Reserved.
              </p>

              <div style="width: 28px; height: 1px; background-color: #DDD6CA; margin: 0 auto 18px auto;"></div>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center">
                    <span style="display: block; font-size: 8px; color: #9C968D; letter-spacing: 0.25em; text-transform: uppercase; margin-bottom: 6px;">
                      Designed &amp; Crafted By
                    </span>
                    <a href="https://www.mylavaramsai.me/" target="_blank" style="display: inline-block; font-size: 11px; font-weight: 800; color: #0A0A0A; letter-spacing: 0.24em; text-transform: uppercase; text-decoration: none; border-bottom: 1px solid #C5A059; padding-bottom: 3px;">
                      Mylavaram Naga Sai
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}