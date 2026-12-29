Feature: Schedule Work Order

  Scenario: Given a crew with a work order ending on 2025-10-10, When the ConstrDept schedules a one-day work order for that crew on 2025-10-11, Then Work Order Scheduled is recorded with that day as both start and end date.
    Given a crew with a work order ending on 2025-10-10
    When the ConstrDept schedules a one-day work order for that crew on 2025-10-11
    Then Work Order Scheduled is recorded with that day as both start and end date

  Scenario: Given a crew whose work order in those days is completed, When the ConstrDept schedules another work order for that crew in those days, Then Work Order Scheduled is recorded.
    Given a crew whose work order in those days is completed
    When the ConstrDept schedules another work order for that crew in those days
    Then Work Order Scheduled is recorded

  Scenario: Given another crew with a work order in those days, When the ConstrDept schedules a work order for this crew in those days, Then Work Order Scheduled is recorded.
    Given another crew with a work order in those days
    When the ConstrDept schedules a work order for this crew in those days
    Then Work Order Scheduled is recorded
