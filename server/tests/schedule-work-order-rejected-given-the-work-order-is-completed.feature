Feature: Schedule Work Order

  Scenario: Given a completed work order, When the ConstrDept schedules it again with other dates, Then it is refused and the work order keeps its dates.
    Given a completed work order
    When the ConstrDept schedules it again with other dates
    Then it is refused and the work order keeps its dates
