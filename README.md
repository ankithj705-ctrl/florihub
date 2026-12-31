# FloriHub — Coastal Karnataka Flower Collective

Built by **Team Spark** (Sahyadri College of Engineering & Management) as our SIP project prototype to cut post-harvest flower loss from **~40% to under 10%** across Udupi and Mangalore — grounded in our **December 4, 2026** field visit to Car Street Flower Market, Udupi.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## What’s Included (5 Connected Portals, No Login Wall)

Use the top navigation bar or the **Demo Role Switcher** strip to switch instantly between:

1. **Home** — Loss-reduction goal (`40% → <10%`), Growers → Auto-Rickshaw Drivers → Buyers flow, field-visit insights, live rate snapshot, and launch cards.
2. **Grower Portal (Mobile-First, English / ಕನ್ನಡ)** — Fixed rate vs. katte comparison, live morning perishability countdown timer to 6:00 AM, working **Pledge Morning Harvest** form (Udupi Mallige, Marigold/Chendu Hoovu, Festival Garlands; `4 Chendu = 1 Atte`; Shankarapura/Shirva/Innanje/Katapady), and **Log on Behalf of Grower** volunteer toggle.
3. **Buyer & Stall Seller Portal** —
   - **Bulk / Event Buyers:** Assured Buyback Pre-Orders with fixed price, simulated 20% locked deposit badge, and live supply fulfillment progress bars.
   - **Car Street Stall Sellers:** Exact Confirmed Morning Arrivals with `₹0 Hidden Fee` guarantee and verification toggle.
4. **Auto-Dispatch & Association Board** — Dynamic micro-lot pooling summary, Auto-Rickshaw Pickup Board with simulated bilingual WhatsApp alert modal, Recharts 7-day katte vs. FloriHub price trend chart, and Surplus-Glut Rescue routing to essential-oil extraction / composting.
5. **Settlements & GI Export Slip** — Weekly transparent grower settlement ledger (`₹0` hidden commission), printable **GI No. 70 Udupi Mallige** export batch slip card, and one-tap WhatsApp summary copy button.

## Architecture & Next Step (Supabase)

All state persistence and calculations live in a single clean service layer:

- [`src/services/dataService.ts`](src/services/dataService.ts)

Currently backed by `localStorage` (`florihub_state_v1`). Use the subtle **Reset Demo Data** button in the footer anytime to restore the original Coastal Karnataka sample dataset.

To migrate to **Supabase**, swap `loadState()` / `saveState()` and the mutation helpers in `src/services/dataService.ts` with Supabase queries against tables:
`harvest_pledges`, `buyback_preorders`, `stall_arrivals`, `auto_dispatches`, `surplus_rescues`, `weekly_settlements`, and `daily_rate_history`.
