import Script from "next/script";
import { GA_ID } from "@/lib/analytics";

/* GA4 on every page (EN and ES), mounted once in the root layout. Same measurement ID as the previous WordPress
   site. It only runs on aspenview.com, so local and Vercel preview visits don't reach the property.
   Client-side navigations are counted by the property's own "browser history events" setting: don't send
   page_view by hand or visits are counted twice. */
export default function Analytics() {
  return (
    <Script id="ga4" strategy="afterInteractive">
      {`(function(){
if(!/(^|\\.)aspenview\\.com$/.test(location.hostname))return;
window.dataLayer=window.dataLayer||[];
window.gtag=function(){window.dataLayer.push(arguments);};
window.gtag('js',new Date());
window.gtag('config','${GA_ID}');
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
document.head.appendChild(s);
})();`}
    </Script>
  );
}
