Feature: Schedule Work Order

  Scenario: Given a work order scheduled from 2025-10-05 to 2025-10-10, When the ConstrDept schedules it again from 2025-10-08 to 2025-10-14, Then the work order has the new dates and does not clash with itself.
    Given a work order scheduled from 2025-10-05 to 2025-10-10
    When the ConstrDept schedules it again from 2025-10-08 to 2025-10-14
    Then the work order has the new dates and does not clash with itself

  Scenario: Given a scheduled work order and a later work order of the same crew, When the ConstrDept schedules the first one again in the days of the later one, Then it is refused and the work order keeps its old dates.
    Given a scheduled work order and a later work order of the same crew
    When the ConstrDept schedules the first one again in the days of the later one
    Then it is refused and the work order keeps its old dates
