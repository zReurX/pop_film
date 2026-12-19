// TV build (LG webOS, Chromium 79): set NEXT_PUBLIC_TV=1. Inlined at build time,
// so TV-only branches vanish from the PC/phone bundle.
export const isTV = process.env.NEXT_PUBLIC_TV === "1";
