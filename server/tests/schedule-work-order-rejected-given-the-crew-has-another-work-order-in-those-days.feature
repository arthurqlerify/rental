Feature: Schedule Work Order

  Scenario: Given a crew with a work order from 2025-10-05 to 2025-10-10, When the ConstrDept schedules another work order for that crew from 2025-10-08 to 2025-10-12, Then it is refused with a message that names the crew's work order.
    Given a crew with a work order from 2025-10-05 to 2025-10-10
    When the ConstrDept schedules another work order for that crew from 2025-10-08 to 2025-10-12
    Then it is refused with a message that names the crew's work order

  Scenario: Given a crew with a work order ending on 2025-10-10, When the ConstrDept schedules another work order for that crew starting on 2025-10-10, Then it is refused because both work orders have 2025-10-10.
    Given a crew with a work order ending on 2025-10-10
    When the ConstrDept schedules another work order for that crew starting on 2025-10-10
    Then it is refused because both work orders have 2025-10-10

  Scenario: Given a work order for "Crew Delta", When the ConstrDept schedules another work order in those days for " crew DELTA ", Then it is refused because it is the same crew.
    Given a work order for "Crew Delta"
    When the ConstrDept schedules another work order in those days for " crew DELTA "
    Then it is refused because it is the same crew

  Scenario: Given a crew with two work orders, When the ConstrDept schedules a third work order for that crew in the days of both, Then it is refused with a message that names both work orders.
    Given a crew with two work orders
    When the ConstrDept schedules a third work order for that crew in the days of both
    Then it is refused with a message that names both work orders
