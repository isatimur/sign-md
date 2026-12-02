# Sign JSON

One JSON object per sign. The full schema is `schema.json` in this folder. Unknown fields are errors.

## Common fields

| Field | Type | Notes |
| --- | --- | --- |
| `kind` | required | `hours`, `closed`, `wayfinding`, `room`, `notice`, `prices`, `wifi`, `aframe`, `access` |
| `title` | required, 60 chars | The big words. May be in capitals. |
| `business` | 50 chars | Small line above the title. |
| `subtitle` | 90 chars | Line under the title. |
| `body` | 360 chars | Main text. A blank line starts a paragraph; lines that start with `- ` form a list. No sentences in capitals. |
| `footer` | 140 chars | Small print at the foot. |
| `icon` | icon | A pictogram next to the title. |
| `badges` | up to 4 | `[{ "icon": "card", "text": "Cards welcome" }]` at the foot. |
| `qr` | object | `{ "data": "https://example.com/menu", "label": "Full menu" }`. 213 bytes at most. |
| `lang` | tag | `en`, `en-US`, `pt-PT`, `ar`… Sets day names, dates, times, currency format and direction. |
| `labels` | object | Override engine words: `closed`, `holidays`, `backAt`, `network`, `password`, `open`, `scan`. |
| `theme` | | `municipal`, `chalk`, `boutique`, `clinic`, `punk` |
| `size` | | `a4` (default), `a3`, `a2`, `letter`, `tabloid` |
| `orientation` | | `portrait` (default) or `landscape` (default for wayfinding) |
| `distance` | metres | 0.5 to 30. How far away people read the sign. |
| `rule` | | `acuity` (default) or `ada` |
| `mirror` | boolean | Print mirrored, for clear film inside a window. |
| `clock` | | `12h` or `24h`; default follows `lang`. |

Icons: `toilets`, `accessible`, `stairs`, `lift`, `exit`, `no-smoking`, `wifi`, `card`, `info`.

## Kind fields

**hours**: `hours` with `mon` … `sun`. Each day is a list of ranges on the 24-hour clock, or `"closed"`. A missing day is closed. Up to 4 ranges a day (split shifts); ranges must not overlap; `"22:00-02:00"` runs past midnight. Also `weekStart` (`"sat"` for a Saturday-first week), `dayStyle` (`long` or `short`), `note`, and `holidays`: `[{ "date": "2026-12-24", "to": "2026-12-26", "name": "Christmas", "hours": "closed" }]`.

**closed**: `back: { "time": "14:30", "date": "2026-12-03" }` (date optional), and usually a `body`.

**wayfinding**: `directions`, 1 to 6: `[{ "arrow": "left", "label": "Toilets", "icon": "toilets", "note": "Baby change inside" }]`. Arrows: `left`, `right`, `up`, `down`, `up-left`, `up-right`, `down-left`, `down-right`. Right-pointing arrows sit at the right end of their row.

**room**: `code` (room number, 10 chars) and `items` for the people: `[{ "name": "Maya Okonkwo-Hart", "note": "Dental hygienist" }]`.

**notice**, **aframe**: `body` and/or `items`.

**prices**: `items` with `price`, a number or short text such as `"from 12"`. Numbers need `currency` (`EUR`, `GBP`, `USD`…).

**wifi**: `wifi: { "network": "Guest", "password": "…", "security": "WPA" }`. `security` is `WPA`, `WEP` or `nopass`. The engine adds a QR code that joins the network.

**access**: `items` with icons: `[{ "icon": "lift", "name": "Lift to every floor" }]`.

## Letter height

The engine sets every capital letter at least as tall as the distance needs:

- `acuity` (default): 5.8 mm of capital height per metre. A Snellen letter is 5 arcminutes for 20/20 vision; double it for 20/40 vision; double again for reading at a glance (Whittaker and Lovie-Kitchin, 1993). 20 arcminutes is 5.8 mm per metre.
- `ada`: US 2010 ADA Standards 703.5.5: 15.9 mm up to 1.83 m, plus 3.2 mm per 305 mm beyond.
- Small print (business, notes, footer) follows the acuity rule at 1 m, or at the distance when that is shorter.
