import type { DateTicketActivity } from "@/lib/planner/date-ticket-activity";
import type { TicketPalette } from "./date-ticket-palette";

// Self-contained artwork keeps the exported image independent of venue photos and network access.
const art: Record<DateTicketActivity, (colors: TicketPalette) => string> = {
  nightlife: colors => `
    <defs>
      <g id="coupe">
        <path d="M-4 42H4V87Q4 91 23 95V99H-23V95Q-4 91-4 87Z"/>
        <path d="M-43 0H43L5 50Q0 54-5 50Z"/>
        <path fill="${colors.drink}" d="M-33 13H33L5 50Q0 54-5 50Z"/>
        <path d="M-17 19l11 16" stroke="#fff6dd" stroke-width="4"/>
        <path d="M-24-13L4 27"/>
        <circle cx="-5" cy="14" r="9" fill="#ffce57"/>
        <path d="M-9 12l2-2" stroke="#fff6dd"/>
      </g>
    </defs>
    <use href="#coupe" transform="translate(100 30) rotate(21)"/>
    <use href="#coupe" transform="translate(180 30) scale(-1 1) rotate(21)"/>
    <use href="#heart" transform="translate(140 20) scale(1.15)" fill="${colors.heart}"/>
    <path d="M120 20l-7-6m47 6 7-6" stroke="${colors.rays}"/>
    <use href="#star" transform="translate(140 105) scale(1.1)"/>`,
  coffee: colors => `
    <g transform="rotate(-9 140 80)">
      <path d="M183 55C249 32 239 121 177 106L182 92C219 101 225 56 188 72Z" fill="${colors.blush}"/>
      <path d="M64 119Q73 140 139 140T219 119Z" fill="#ffce57"/>
      <path d="M75 48L81 89C88 139 179 139 189 89L195 48Z"/>
      <path d="M84 91Q93 109 114 110M88 81l-1-4" fill="none" stroke="#ff97ac" stroke-width="5"/>
      <ellipse cx="135" cy="48" rx="60" ry="21" fill="${colors.blush}"/>
      <ellipse cx="135" cy="49" rx="48" ry="14" fill="#5a1a2a"/>
      <use href="#heart" transform="translate(135 49) scale(1.3 .56)" stroke="none"/>
      <use href="#heart" transform="translate(140 94) scale(1.1)" fill="#ec2444"/>
    </g>
    <path d="M110 20Q101 15 110 5M135 18Q125 14 134 4M159 16Q150 11 157 4" fill="none" stroke="${colors.highlight}" stroke-width="4"/>`,
  dining: colors => `
    <g transform="rotate(-7 140 82)">
      <path d="M68 99C67 17 209 5 213 99Z"/>
      <path d="M205 96H76Q165 85 170 47Q200 61 205 96" stroke="none" fill="${colors.blush}"/>
      <path d="M91 78q2-8 15-17m9-6 5-2" fill="none" stroke="#ff956f" stroke-width="6"/>
      <use href="#heart" transform="translate(140 25) scale(1.23)" fill="#ff8eaa"/>
      <path d="M48 99H232L213 117H67Z" fill="#ffce57"/>
      <path d="M59 106H204" stroke="#fff6dd"/>
      <rect x="82" y="117" width="115" height="10" rx="5"/>
    </g>
    <path d="M96 32l-12-9m21 1-4-13m73 7 7-10m3 22 14-5" stroke="${colors.rays}" stroke-width="4"/>`,
  cinema: colors => `
    <g transform="rotate(-10 140 75)">
      <path d="M83 68Q60 53 81 41Q77 21 97 24Q102 5 121 17Q137-7 152 16Q172 2 182 25Q203 24 198 42Q216 50 197 67Z" fill="#ffcf5e"/>
      <path d="M91 45Q92 34 105 35Q112 23 124 36Q139 11 152 34Q171 20 182 44M115 51q12-14 23-3m21-4q11-10 20 0" fill="none"/>
      <path d="M82 58H198L180 137H100Z"/>
      <path d="M93 59l15 76h15l-9-76zm38 0 2 76h14l2-76zm35 0-9 76h15l15-76z" fill="#ee3453" stroke="none"/>
      <rect x="76" y="51" width="127" height="14" rx="5" fill="${colors.blush}"/>
      <ellipse cx="140" cy="99" rx="33" ry="23" fill="#ffce57"/>
      <use href="#heart" transform="translate(140 100)" fill="#ef3651"/>
    </g>
    <path d="M46 82q-13-7-5-14-1-11 10-9 11-6 13 8 8 9-6 11-4 11-12 4zm176-44q-12-5-5-13 2-10 11-4 12-4 10 9 5 11-8 10-5 7-8-2z" fill="#ffce57"/>`,
  music: () => `
    <circle cx="129" cy="74" r="65" fill="#331328"/>
    <g stroke="#ff94ad" stroke-width="2" fill="none">
      <path d="M75 60a57 57 0 0 1 55-42M82 65a49 49 0 0 1 47-39M91 64a40 40 0 0 1 34-30M183 81a55 55 0 0 1-50 47M174 85a46 46 0 0 1-42 35"/>
    </g>
    <circle cx="129" cy="74" r="29" fill="#ff97af"/>
    <use href="#heart" transform="translate(129 75) rotate(-12) scale(1.1)"/>
    <path d="M171 86V47L229 27V87C229 108 190 109 197 90Q201 78 218 79V54L182 66V94C182 116 145 115 150 98Q153 86 171 86Z" fill="#ffd156"/>
    <path d="M55 37V12l19 8v11l-10-5v14c0 14-26 14-20 2q3-5 11-5z"/>`,
  games: colors => `
    <path d="M142 59Q128-2 178 16T209 5" stroke-width="6" fill="none"/>
    <g transform="rotate(-10 140 75)">
      <path d="M59 105Q64 16 110 37H170Q220 16 221 105Q229 169 178 115L165 105H115L102 115Q51 169 59 105Z" fill="#ff8fa9"/>
      <path d="M59 94Q64 5 110 26H170Q220 5 221 94Q229 158 178 104L165 94H115L102 104Q51 158 59 94Z"/>
      <path d="M90 42h14v14h14v14h-14v14H90V70H76V56h14Z" fill="${colors.blush}"/>
      <circle cx="173" cy="67" r="10" fill="#ffce57"/><circle cx="196" cy="51" r="10" fill="#ff8faa"/>
      <use href="#heart" transform="translate(141 55) scale(.75)" fill="#ef3051"/>
      <path d="M128 78h7m10 0h7" stroke-width="5"/>
    </g>`,
  pottery: colors => `
    <g transform="rotate(-8 120 78)">
      <path d="M96 19Q108 44 84 58C50 78 62 129 96 133H144C179 127 186 80 155 58Q132 44 144 19Z" fill="${colors.blush}"/>
      <ellipse cx="120" cy="19" rx="24" ry="7"/>
      <path d="M71 77Q121 93 169 77M68 92Q120 108 171 92M75 110Q120 126 165 110" fill="none"/>
      <path d="M82 72l14-11 13 14 12-10 12 11 11-14 12 9" fill="none" stroke="#fff6dd" stroke-width="6"/>
    </g>
    <g transform="rotate(10 184 96)">
      <path d="M196 69Q236 58 231 96Q229 121 196 117" fill="none" stroke-width="11"/>
      <path d="M196 69Q236 58 231 96Q229 121 196 117" fill="none" stroke="#ffce57" stroke-width="4"/>
      <path d="M147 63H209L204 129Q179 141 153 129Z" fill="#ffce57"/>
      <ellipse cx="178" cy="63" rx="31" ry="7"/>
      <use href="#heart" transform="translate(178 101)" fill="#ef3651"/>
    </g>`,
  creative: colors => `
    <g transform="rotate(-14 140 74)">
      <path d="M148 129C63 143 27 40 117 14C187-5 238 66 197 83C172 95 153 60 143 83C135 100 183 105 148 129Z"/>
      <circle cx="110" cy="95" r="11" fill="${colors.paper}"/>
      <circle cx="89" cy="60" r="12" fill="#ffce57"/>
      <circle cx="119" cy="38" r="12" fill="#f6485e"/>
      <circle cx="154" cy="37" r="12" fill="#ff95ae"/>
      <circle cx="182" cy="57" r="12" fill="#4a1528"/>
    </g>
    <path d="M168 105Q230 4 243 13Q252 21 186 119Z" fill="#ffce57"/>
    <path d="M180 85L199 99L183 118L163 104Z" fill="${colors.blush}"/>
    <path d="M183 118Q178 146 126 137C156 121 145 93 168 103Z" fill="#ff8fa9"/>
    <path d="M135 136q18-9 26-19" fill="none"/>`,
  outdoors: colors => `
    <circle cx="153" cy="66" r="53" fill="#ffce57"/>
    <path d="M53 100L115 35L177 102Z" fill="#ff94af"/>
    <path d="M90 62L115 35L144 66L124 60L113 70L106 59Z"/>
    <path d="M122 103L171 58L220 104Z" fill="${colors.blush}"/>
    <path d="M39 103Q89 73 142 99T237 101Q202 144 138 139T39 103Z"/>
    <path d="M83 114q15-6 30 0t30 0m10 11q16-6 30 0m-62 1h10" fill="none"/>
    <path d="M48 102V65m-17 24 17-34 16 34zm164 18V75m-14 18 14-32 16 32z" fill="#ffce57"/>
    <path d="M139 39q7-2 14 6 4-12 14-12" fill="none"/>`,
  active: colors => `
    <defs><pattern id="net" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M0 11V0H11" fill="none" stroke-width="2"/></pattern></defs>
    <g transform="translate(0 3) rotate(41 142 65)">
      <path d="M120 88L137 119V156H147V119L164 88Z" fill="#ffce57"/>
      <rect x="132" y="120" width="20" height="46" rx="5" fill="${colors.blush}"/>
      <path d="M133 134l18-8m-18 18 18-8m-18 18 18-8m-17 18 17-8" stroke-width="2"/>
      <ellipse cx="142" cy="48" rx="44" ry="54" fill="${colors.blush}"/>
      <ellipse cx="142" cy="48" rx="35" ry="45"/>
      <ellipse cx="142" cy="48" rx="35" ry="45" fill="url(#net)"/>
    </g>
    <circle cx="191" cy="108" r="27" fill="#ffce57"/>
    <path d="M169 93q30 0 22 42M188 82q-6 28 27 36" stroke="#fff6dd" stroke-width="4" fill="none"/>
    <path d="M64 65l31-31m-16 40 17-17" stroke="#ffce57" stroke-width="4"/>`,
  together: colors => `
    <g transform="translate(0 -5) rotate(-10 140 78)">
      <path d="M65 54L132 9Q140 4 148 9L215 54V129H65Z" fill="#ffce57"/>
      <rect x="82" y="25" width="116" height="91" rx="6"/>
      <use href="#heart" transform="translate(140 64) scale(1.9)" fill="#f14760"/>
      <path d="M65 54L140 99L215 54V132H65Z" fill="${colors.blush}"/>
      <path d="M65 132L132 90Q140 85 148 90L215 132Z" fill="#ff8fab"/>
    </g>`,
};

export function ticketArt(activity: DateTicketActivity, colors: TicketPalette) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="444" viewBox="0 0 280 148"
      stroke="${colors.outline}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="${colors.fill}">
    <defs>
      <path id="star" stroke="none" fill="${colors.star}" d="M0-17Q2-2 13 0Q2 2 0 17Q-2 2-13 0Q-2-2 0-17"/>
      <path id="heart" d="M0 13C-30-6-10-20 0-9C10-20 30-6 0 13Z"/>
    </defs>
    <use href="#star" transform="translate(25 49) rotate(10)"/>
    <use href="#star" transform="translate(255 110) rotate(10) scale(.85)"/>
    <use href="#heart" transform="translate(24 119) rotate(-22) scale(.62)" fill="#ffb5c8" stroke="none"/>
    <use href="#heart" transform="translate(259 56) rotate(20) scale(.64)" fill="${colors.smallHeart}" stroke="none"/>
    <path stroke="${colors.highlight}" stroke-width="3" d="M21 84l-9 3m11 5-5 5m239-18 7-3m-5 11 10 1"/>
    <path fill="#ffcf5e" stroke="none" d="M50 18h5v5h-5zm175 108h5v5h-5zm-160 5h4v4h-4z"/>
    <g transform="translate(10 5) scale(.93)">${art[activity](colors)}</g>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
