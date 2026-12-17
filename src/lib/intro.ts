/**
 * The brand intro plays on the first public page of a browser session. This runs in <head> before the first paint:
 * a returning page in the same session, or a portal, dashboard or sign-in page, gets data-intro="seen", which hides the
 * intro in CSS, so it never flashes. Storage errors count as seen. Community Day pages skip it too: people arrive there
 * from the event's flyers, so they meet the event's identity first, and the intro stays for the group's own pages.
 */
export const INTRO_KEY = 'sbg-intro';

export const INTRO_SCRIPT = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem('${INTRO_KEY}')||/^\\/(builder|admin|sign-in|styleguide|scd)(\\/|$)/.test(location.pathname)){d.setAttribute('data-intro','seen')}else{sessionStorage.setItem('${INTRO_KEY}','1')}}catch(e){d.setAttribute('data-intro','seen')}})();`;
