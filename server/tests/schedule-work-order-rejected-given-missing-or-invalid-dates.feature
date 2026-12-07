Feature: Schedule Work Order

  Scenario: Given a work order without dates, When the ConstrDept schedules it without a start date, an end date or a crew name, Then each request is refused and the work order still has no dates.
    Given a work order without dates
    When the ConstrDept schedules it without a start date, an end date or a crew name
    Then each request is refused and the work order still has no dates

  Scenario: Given a work order without dates, When the ConstrDept schedules it with a date that is not in the calendar or not in the form YYYY-MM-DD, Then each request is refused and the work order still has no dates.
    Given a work order without dates
    When the ConstrDept schedules it with a date that is not in the calendar or not in the form YYYY-MM-DD
    Then each request is refused and the work order still has no dates
