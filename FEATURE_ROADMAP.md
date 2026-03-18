# ParkNow Enterprise Feature Roadmap (15 Features)

Status legend:

- DONE: implemented in code
- IN_PROGRESS: partially implemented or backend-only
- TODO: planned next

1. Live Slot Hold Timer - TODO
2. QR Ticket and Gate Scanner - TODO
3. Smart Waitlist - TODO
4. Dynamic Pricing - TODO
5. Auto Expiry Scheduler - DONE
6. Vehicle Profiles - DONE
7. Notifications Center - DONE
8. Advanced Search and Filters - TODO
9. Public API and API Keys - TODO
10. Admin Audit Logs - DONE
11. Role Expansion (operator, attendant, super-admin) - TODO
12. Analytics V2 (heatmaps, revenue, exports) - IN_PROGRESS
13. Fraud and Abuse Controls - TODO
14. PWA Mobile Experience - TODO
15. Reservation Dispute Workflow - TODO

## Newly Added APIs in this phase

- Vehicles:
  - GET /api/vehicles
  - POST /api/vehicles
  - DELETE /api/vehicles/:id

- Notifications:
  - GET /api/notifications
  - PATCH /api/notifications/:id/read
  - PATCH /api/notifications/mark-all-read

- Audit Logs:
  - GET /api/audit-logs (admin only)

## Scheduler

- Reservation auto-expiry job runs every minute and:
  - marks expired active reservations as completed
  - frees parking slot availability
  - writes notification
  - writes audit log
  - emits real-time updates over socket

## Next Recommended Build Order

1. QR ticket generation and scanner page
2. Waitlist auto-assignment
3. Slot hold timer
4. Dynamic pricing rules
5. API keys and partner integrations
