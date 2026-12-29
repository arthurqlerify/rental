Feature: Schedule Work Order

  Scenario: Given a work order without dates, When the ConstrDept schedules it with an end date before the start date, Then it is refused and the work order still has no dates.
    Given a work order without dates
    When the ConstrDept schedules it with an end date before the start date
    Then it is refused and the work order still has no dates
