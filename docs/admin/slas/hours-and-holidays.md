---
title: "Working hours and holidays"
description: "Set when business-hours clocks run."
---

::: info
**Who:** Admins  
**Where:** Settings → SLAs
:::

## Working hours

<Screenshot id="admin-working-hours" alt="Working hours, Monday to Friday 9:00 AM to 5:00 PM, with the time zone" />

Business-hours targets count only this time.

| Setting | What it does | Default |
| --- | --- | --- |
| Hours | The hours for each day of the week. | Monday to Friday, 9:00 AM to 5:00 PM |
| Time zone | The time zone for all hours and holidays. | Your browser’s time zone |

## Holidays

<Screenshot id="admin-holidays" alt="The Holidays step, adding a holiday that repeats by weekday rule" />

Business-hours clocks skip these days. Holidays are optional.

| Repeats | Use for |
| --- | --- |
| Once | A single date. |
| Same date yearly | A fixed date, such as July 4. |
| Weekday rule | A day such as the fourth Thursday of November. |

For **Same date yearly**, turn on **On a weekend, observe on the nearest weekday** to move weekend holidays.

## Related

<CardGroup :cols="2">

<Card title="Targets" icon="target" href="/admin/slas/targets">

Set targets for each priority.

</Card>

</CardGroup>
