# Finance Tracker Requirements

- Users can record money available on a selected date.
- Users can record money used/spent on a selected date.
- The dashboard automatically calculates remaining balance as money added minus money used.
- Entries are persisted in the managed database and scoped to the signed-in user.
- Users can review entries chronologically with dates, amounts, and types.
- Users can edit or delete incorrect entries.
- Positive and negative entries use clear visual styling.
- The interface is responsive for desktop and mobile.
- The product uses straightforward financial language and does not show AI branding or AI-related language.

## Data rules

- Money is stored as integer cents to avoid floating-point rounding errors.
- Dates are stored as ISO calendar dates (`YYYY-MM-DD`) and displayed in the user's locale.
- Balance is calculated from all persisted entries: additions increase the balance and spending decreases it.
